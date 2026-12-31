import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

const create = vi.hoisted(() => vi.fn());
vi.mock("@google/genai", () => ({
  GoogleGenAI: class {
    interactions = { create };
  },
}));

import { askGemini, parseReply, speakWithGemini, toErrorCode } from "../lib/server/gemini";

const schema = z.object({ found: z.boolean() });
const prompt = { system: "rules", user: "task" };

beforeEach(() => {
  create.mockReset();
  vi.stubEnv("GEMINI_API_KEY", "test-value");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("parseReply", () => {
  it("accepts JSON that matches the schema", () => {
    expect(parseReply('{"found":true}', schema)).toEqual({ found: true });
  });
  it("rejects wrong types, broken JSON and empty replies", () => {
    expect(parseReply('{"found":"yes"}', schema)).toBeNull();
    expect(parseReply("not json", schema)).toBeNull();
    expect(parseReply(undefined, schema)).toBeNull();
  });
});

describe("toErrorCode", () => {
  it("recognises each kind of failure", () => {
    expect(toErrorCode({ status: 429 })).toBe("quota");
    expect(toErrorCode({ status: 503 })).toBe("busy");
    expect(toErrorCode({ name: "APIConnectionTimeoutError" })).toBe("timeout");
    expect(toErrorCode({ status: 400 })).toBe("server");
  });
});

describe("askGemini", () => {
  it("returns a valid reply and never asks Google to store it", async () => {
    create.mockResolvedValueOnce({ output_text: '{"found":true}' });
    expect((await askGemini(prompt, schema)).reply).toEqual({ found: true });
    expect(create).toHaveBeenCalledTimes(1);
    expect(create.mock.calls[0][0].store).toBe(false);
  });

  it("tries again once after an invalid reply", async () => {
    create.mockResolvedValueOnce({ output_text: "oops" });
    create.mockResolvedValueOnce({ output_text: '{"found":false}' });
    expect((await askGemini(prompt, schema)).reply).toEqual({ found: false });
    expect(create).toHaveBeenCalledTimes(2);
  });

  it("gives a clear error after two invalid replies", async () => {
    create.mockResolvedValue({ output_text: "oops" });
    await expect(askGemini(prompt, schema)).rejects.toMatchObject({ code: "invalid_reply" });
    expect(create).toHaveBeenCalledTimes(2);
  });

  it.each([429, 503])("uses the backup model after status %i", async (status) => {
    create.mockRejectedValueOnce({ status });
    create.mockResolvedValueOnce({ output_text: '{"found":true}' });
    const { model } = await askGemini(prompt, schema);
    expect(create.mock.calls[0][0].model).not.toBe(model);
    expect(create.mock.calls[1][0].model).toBe(model);
  });

  it("reports the free limit when both models have reached it", async () => {
    create.mockRejectedValue({ status: 429 });
    await expect(askGemini(prompt, schema)).rejects.toMatchObject({ code: "quota" });
    expect(create).toHaveBeenCalledTimes(2);
  });

  it("does not try again after a mistake in our own request", async () => {
    create.mockRejectedValue({ status: 400 });
    await expect(askGemini(prompt, schema)).rejects.toMatchObject({ code: "server" });
    expect(create).toHaveBeenCalledTimes(1);
  });

  it("stops without calling Google when the key is missing", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    await expect(askGemini(prompt, schema)).rejects.toMatchObject({ code: "server" });
    expect(create).not.toHaveBeenCalled();
  });
});

describe("speakWithGemini", () => {
  const audio = { output_audio: { data: Buffer.from("sound").toString("base64") } };

  it("uses the second speech model when the first has reached its limit", async () => {
    create.mockRejectedValueOnce({ status: 429 });
    create.mockResolvedValueOnce(audio);
    expect((await speakWithGemini("سلام")).toString()).toBe("sound");
    expect(create.mock.calls[0][0].model).not.toBe(create.mock.calls[1][0].model);
  });

  it("reports the problem when both models fail", async () => {
    create.mockRejectedValue({ status: 429 });
    await expect(speakWithGemini("سلام")).rejects.toMatchObject({ code: "quota" });
    expect(create).toHaveBeenCalledTimes(2);
  });
});

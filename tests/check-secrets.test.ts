import { describe, expect, it } from "vitest";
import { looksLikeKey, pathProblem } from "../scripts/check-secrets.mjs";

describe("pathProblem", () => {
  it("blocks environment files, but allows the empty example", () => {
    expect(pathProblem(".env.local")).toBe("environment file");
    expect(pathProblem(".env")).toBe("environment file");
    expect(pathProblem("some/folder/.env.production")).toBe("environment file");
    expect(pathProblem(".env.example")).toBeNull();
  });

  it("blocks photos outside the public folders", () => {
    expect(pathProblem("test-images/table.jpg")).toContain("photo");
    expect(pathProblem("IMG_1234.HEIC")).toContain("photo");
    expect(pathProblem("public/samples/find.jpg")).toBeNull();
    expect(pathProblem("public/icons/icon-192.png")).toBeNull();
  });

  it("allows normal code files", () => {
    expect(pathProblem("app/page.tsx")).toBeNull();
  });
});

describe("looksLikeKey", () => {
  // Fake keys are built here in pieces, so this file does not trigger the check itself.
  it("recognises both Google key formats", () => {
    expect(looksLikeKey("AIza" + "x".repeat(35))).toBe(true);
    expect(looksLikeKey("AQ." + "x".repeat(40))).toBe(true);
  });

  it("ignores ordinary text and empty values", () => {
    expect(looksLikeKey("GEMINI_API_KEY=")).toBe(false);
    expect(looksLikeKey("AIza is how a key starts")).toBe(false);
  });
});

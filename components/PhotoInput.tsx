"use client";
// Gets one photo from the live camera, a chosen file, or a sample photo.
import { useEffect, useRef, useState } from "react";
import { AppError } from "@/lib/errors";
import { photoFromFile, photoFromVideo } from "@/lib/photo";
import { useApp } from "./AppProvider";
import { Button } from "./Button";

type Props = {
  onPhoto: (photo: Blob) => void;
  onError: (error: AppError) => void;
  /** Address of the sample photo, if one has been added to public/samples. */
  sample?: string;
};

export function PhotoInput({ onPhoto, onError, sample }: Props) {
  const { t, say } = useApp();
  const video = useRef<HTMLVideoElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [camera, setCamera] = useState<"starting" | "ready" | "denied">("starting");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let stream: MediaStream | undefined;
    let closed = false;

    async function start() {
      try {
        // "environment" is the back camera. A laptop uses the camera it has.
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 } },
        });
        if (closed || !video.current) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        video.current.srcObject = stream;
        await video.current.play();
        if (!closed) setCamera("ready");
      } catch {
        if (!closed) setCamera("denied");
      }
    }
    void start();

    // Turn the camera off as soon as the user leaves this step.
    return () => {
      closed = true;
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const denied = camera === "denied";
  useEffect(() => {
    if (denied) say(t.photo.denied);
  }, [denied, say, t]);

  async function send(getPhoto: () => Promise<Blob>) {
    setBusy(true);
    try {
      onPhoto(await getPhoto());
    } catch (error) {
      onError(error instanceof AppError ? error : new AppError("bad_photo"));
    }
  }

  async function loadSample() {
    const response = await fetch(sample!).catch(() => null);
    if (!response?.ok) throw new AppError("offline");
    return photoFromFile(await response.blob());
  }

  return (
    <div className="flex flex-col gap-3">
      {denied ? (
        <p className="rounded-xl border-3 border-ink bg-white p-4 text-xl">{t.photo.denied}</p>
      ) : (
        <>
          <video
            ref={video}
            playsInline
            muted
            aria-label={t.photo.preview}
            className="h-[42dvh] w-full rounded-xl border-3 border-ink bg-ink object-contain"
          />
          <Button
            look="main"
            className="min-h-28 text-3xl"
            disabled={camera !== "ready" || busy}
            onClick={() => send(() => photoFromVideo(video.current!))}
          >
            {camera === "ready" ? t.photo.take : t.photo.starting}
          </Button>
        </>
      )}

      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = ""; // so the same file can be chosen again
          if (file) void send(() => photoFromFile(file));
        }}
      />
      <Button
        look={denied ? "main" : "plain"}
        disabled={busy}
        onClick={() => fileInput.current?.click()}
      >
        {t.photo.upload}
      </Button>
      {sample && (
        <Button disabled={busy} onClick={() => send(loadSample)}>
          {t.photo.sample}
        </Button>
      )}
    </div>
  );
}

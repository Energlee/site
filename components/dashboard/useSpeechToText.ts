"use client";

import { useCallback, useRef, useState } from "react";

type UseSpeechToTextProps = {
  onTranscript: (text: string) => void;
};

export default function useSpeechToText({ onTranscript }: UseSpeechToTextProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const cleanupStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  const startRecording = useCallback(async () => {
    if (isRecording || isTranscribing) return;
    setError(null);

    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setError("Audio recording is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };
      recorder.onstop = async () => {
        setIsRecording(false);
        cleanupStream();
        if (chunksRef.current.length === 0) {
          setError("No audio captured. Please try again.");
          return;
        }

        setIsTranscribing(true);
        try {
          const blob = new Blob(chunksRef.current, { type: "audio/webm" });
          const formData = new FormData();
          formData.set(
            "file",
            new File([blob], "recording.webm", { type: blob.type || "audio/webm" })
          );
          formData.set("model_id", "scribe_v1");

          const res = await fetch("/api/speech-to-text", {
            method: "POST",
            body: formData,
          });

          if (!res.ok) {
            const data = (await res.json()) as { error?: string };
            setError(data.error ?? "Unable to transcribe audio.");
            return;
          }

          const data = (await res.json()) as { text?: string };
          const text = typeof data.text === "string" ? data.text.trim() : "";
          if (!text) {
            setError("No transcript returned. Please try again.");
            return;
          }

          onTranscript(text);
        } catch {
          setError("Unable to transcribe audio.");
        } finally {
          setIsTranscribing(false);
        }
      };

      recorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setError("Microphone access was denied.");
      cleanupStream();
    }
  }, [cleanupStream, isRecording, isTranscribing, onTranscript]);

  const stopRecording = useCallback(() => {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state !== "recording") return;
    recorder.stop();
  }, []);

  return {
    isRecording,
    isTranscribing,
    error,
    startRecording,
    stopRecording,
  };
}

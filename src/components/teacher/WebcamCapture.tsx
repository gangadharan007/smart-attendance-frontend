import { useRef, useEffect } from "react";
import { Camera } from "lucide-react";
import { cn } from "@/lib/utils";

interface WebcamCaptureProps {
  isActive: boolean;
  onCapture?: (imageData: string) => void;
  captureInterval?: number;
  overlayText?: string;
  className?: string;
}

export function WebcamCapture({
  isActive,
  onCapture,
  captureInterval = 2000,
  overlayText = "Next Student Please",
  className,
}: WebcamCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const intervalRef = useRef<number | null>(null);

  /* =========================
     START CAMERA
  ========================= */
  const startCamera = async () => {
    if (streamRef.current) return; // already running

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true;
        videoRef.current.playsInline = true;
        await videoRef.current.play();
      }
    } catch (err) {
      console.error("Camera error:", err);
    }
  };

  /* =========================
     STOP CAMERA
  ========================= */
  const stopCamera = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  /* =========================
     CAMERA CONTROL (KEY FIX)
  ========================= */
  useEffect(() => {
    if (!isActive) {
      stopCamera();
      return;
    }

    startCamera();

    intervalRef.current = window.setInterval(() => {
      if (!onCapture || !videoRef.current || !canvasRef.current) return;
      if (videoRef.current.videoWidth === 0) return;

      const ctx = canvasRef.current.getContext("2d");
      if (!ctx) return;

      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;

      ctx.drawImage(videoRef.current, 0, 0);
      onCapture(canvasRef.current.toDataURL("image/jpeg", 0.8));
    }, captureInterval);

    return stopCamera;
  }, [isActive, onCapture, captureInterval]);

  /* =========================
     UI (UNCHANGED)
  ========================= */
  return (
    <div
      className={cn(
        "relative h-[380px] rounded-xl overflow-hidden bg-muted",
        className
      )}
    >
      <video
        ref={videoRef}
        className={cn(
          "w-full h-full object-cover transition-opacity duration-300",
          isActive ? "opacity-100" : "opacity-0"
        )}
      />

      <canvas ref={canvasRef} className="hidden" />

      {!isActive && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground">
          <Camera className="h-12 w-12 mb-2" />
          <p className="text-sm">Start session to enable camera</p>
        </div>
      )}

      {isActive && (
        <>
          <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/70 text-white text-sm">
            {overlayText}
          </div>
          <div className="absolute top-3 right-3 bg-red-600 text-white px-2 py-1 rounded text-xs flex gap-1 items-center">
            <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
            REC
          </div>
        </>
      )}
    </div>
  );
}

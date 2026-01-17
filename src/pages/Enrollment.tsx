import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Camera,
  CheckCircle2,
  ArrowLeft,
  User,
  Building2,
  BookOpen,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

type Step = "form" | "capture" | "complete";

export default function Enrollment() {
  const navigate = useNavigate();

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [step, setStep] = useState<Step>("form");
  const [formData, setFormData] = useState({
    rollNo: "",
    name: "",
    class: "",
    department: "",
  });

  const [photos, setPhotos] = useState<string[]>([]);
  const [isCapturing, setIsCapturing] = useState(false);

  const TOTAL_PHOTOS = 10;

  /* =========================
     CAMERA CONTROL
  ========================= */
  const startCamera = useCallback(async () => {
    if (streamRef.current) return;

    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: false,
    });

    streamRef.current = stream;

    if (videoRef.current) {
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (step === "capture") startCamera();
    else stopCamera();

    return stopCamera;
  }, [step, startCamera, stopCamera]);

  /* =========================
     CAPTURE PHOTO
  ========================= */
  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    ctx.drawImage(video, 0, 0);
    const img = canvas.toDataURL("image/jpeg", 0.8);

    setPhotos((prev) => [...prev, img]);
  };

  /* =========================
     AUTO CAPTURE
  ========================= */
  const startAutoCapture = () => {
    setIsCapturing(true);

    const interval = setInterval(() => {
      setPhotos((prev) => {
        if (prev.length >= TOTAL_PHOTOS) {
          clearInterval(interval);
          setIsCapturing(false);
          return prev;
        }
        return prev;
      });

      capturePhoto();
    }, 800);
  };

  /* =========================
     SUBMIT TO BACKEND
  ========================= */
  const submitEnrollment = async () => {
    await fetch("http://localhost:5000/student/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rollNo: formData.rollNo,
        name: formData.name,
        class: formData.class,
        department: formData.department,
        images: photos,
      }),
    });

    setStep("complete");
  };

  /* =========================
     UI
  ========================= */
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container px-4 py-6 max-w-2xl mx-auto">
        <Button variant="ghost" onClick={() => navigate("/")} className="mb-4">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>

        {/* STEP 1 – FORM */}
        {step === "form" && (
          <Card>
            <CardHeader>
              <CardTitle>Student Registration</CardTitle>
              <CardDescription>Enter student details</CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setStep("capture");
                }}
                className="space-y-4"
              >
                <Label>Roll Number</Label>
                <Input
                  value={formData.rollNo}
                  onChange={(e) =>
                    setFormData({ ...formData, rollNo: e.target.value })
                  }
                  required
                />

                <Label>Name</Label>
                <Input
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />

                <Label>Class</Label>
                <Input
                  value={formData.class}
                  onChange={(e) =>
                    setFormData({ ...formData, class: e.target.value })
                  }
                  required
                />

                <Label>Department</Label>
                <Input
                  value={formData.department}
                  onChange={(e) =>
                    setFormData({ ...formData, department: e.target.value })
                  }
                  required
                />

                <Button type="submit" className="w-full">
                  Continue to Camera
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* STEP 2 – CAPTURE */}
        {step === "capture" && (
          <Card>
            <CardHeader>
              <CardTitle>Capture Face Images</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Progress value={(photos.length / TOTAL_PHOTOS) * 100} />

              <div className="relative rounded-lg overflow-hidden bg-black">
                <video
                  ref={videoRef}
                  className="w-full h-72 object-cover"
                  muted
                  playsInline
                />
                <canvas ref={canvasRef} className="hidden" />
              </div>

              <Button
                onClick={startAutoCapture}
                disabled={isCapturing || photos.length >= TOTAL_PHOTOS}
                className="w-full"
              >
                <Camera className="h-4 w-4" />
                Capture Photos ({photos.length}/{TOTAL_PHOTOS})
              </Button>

              {photos.length >= TOTAL_PHOTOS && (
                <Button
                  variant="success"
                  className="w-full"
                  onClick={submitEnrollment}
                >
                  Submit Registration
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* STEP 3 – COMPLETE */}
        {step === "complete" && (
          <Card className="text-center">
            <CardContent className="py-10">
              <CheckCircle2 className="h-16 w-16 mx-auto text-success" />
              <h2 className="text-xl font-bold mt-4">Enrollment Complete</h2>
              <Button className="mt-6" onClick={() => navigate("/")}>
                Go to Login
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}

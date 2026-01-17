import { useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { WebcamCapture } from "@/components/teacher/WebcamCapture";
import { SessionControls } from "@/components/teacher/SessionControls";
import { StudentBuffer } from "@/components/teacher/StudentBuffer";
import { useAttendance } from "@/contexts/AttendanceContext";

export default function TeacherDashboard() {
  const {
    currentUser,
    isTeacher,
    currentSession,
    addAttendanceRecord,
  } = useAttendance();

  const navigate = useNavigate();

  /* ============================
     AUTH GUARD
  ============================ */
  useEffect(() => {
    if (!currentUser || !isTeacher) {
      navigate("/");
    }
  }, [currentUser, isTeacher, navigate]);

  /* ============================
     FACE CAPTURE HANDLER
  ============================ */
  const handleCapture = useCallback(
    async (imageData: string) => {
      if (!currentSession?.isActive) return;

      try {
        const token = localStorage.getItem("teacherToken");

        if (!token) {
          console.error("❌ Teacher token missing");
          navigate("/");
          return;
        }

        const res = await fetch("http://localhost:5000/recognize", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            image: imageData,
            classCode: currentSession.classCode,
            subject: currentSession.subject,
          }),
        });

        if (!res.ok) return;

        const data = await res.json();
        console.log("🎯 RECOGNIZE RESPONSE:", data);

        // 🔁 Duplicate entry from backend
        if (data?.duplicate) return;

        // 🚫 No face matched
        if (!data?.rollNo) return;

        // 🚫 Prevent duplicate UI entries
        const exists = currentSession.attendanceRecords.some(
          (r) => r.rollNo === data.rollNo
        );
        if (exists) return;

        // ✅ Add attendance to Live Buffer
        addAttendanceRecord({
          studentId: data.rollNo,
          studentName: data.rollNo, // replace later with DB name if needed
          rollNo: data.rollNo,
          confidence: data.confidence ?? 0,
          status: "confirmed",
        });
      } catch (error) {
        console.error("Face recognition failed:", error);
      }
    },
    [currentSession, addAttendanceRecord, navigate]
  );

  /* ============================
     UI
  ============================ */
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container px-4 py-6 md:px-8 md:py-8">
        <div className="mb-6 animate-fade-in">
          <h1 className="text-2xl md:text-3xl font-bold">
            Teacher Dashboard
          </h1>
          <p className="text-muted-foreground">
            Manage attendance sessions and monitor student recognition
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* LEFT */}
          <div className="lg:col-span-2 space-y-6">
            <WebcamCapture
              isActive={currentSession?.isActive || false}
              onCapture={handleCapture}
              overlayText="Position student in front of camera"
            />

            <SessionControls />
          </div>

          {/* RIGHT */}
          <div className="lg:col-span-1">
            <StudentBuffer className="lg:sticky lg:top-24" />
          </div>
        </div>
      </main>
    </div>
  );
}

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Download, TrendingUp, Calendar, Award } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LiveStatus } from "@/components/student/LiveStatus";
import { AttendanceCards } from "@/components/student/AttendanceCards";
import { useAttendance } from "@/contexts/AttendanceContext";
import { cn } from "@/lib/utils";

/* ===========================
   BACKEND API TYPE
=========================== */
interface AttendanceApiRecord {
  id: number;
  roll_no: string;
  class_code: string;
  subject: string;
  date: string;
  time: string;
  confidence: number;
}

/* ===========================
   UI SESSION TYPE
=========================== */
interface AttendanceSession {
  id: string;
  subject: string;
  date: string;
  time: string;
  confidence: number;
  status: "pending" | "confirmed" | "disputed";
}

/* ===========================
   CSV DOWNLOAD HELPER
=========================== */
function downloadAttendanceCSV(
  sessions: AttendanceSession[],
  rollNo: string,
  studentName: string
) {
  if (!sessions.length) {
    alert("No attendance records available");
    return;
  }

  const headers = [
    "Roll No",
    "Student Name",
    "Subject",
    "Date",
    "Time",
    "Confidence (%)",
    "Status",
  ];

  const rows = sessions.map((s) => [
    rollNo,
    studentName,
    s.subject,
    s.date,
    s.time,
    s.confidence,
    s.status,
  ]);

  const csvContent =
    [headers, ...rows].map((row) => row.join(",")).join("\n");

  const blob = new Blob([csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `attendance_${rollNo}.csv`;
  document.body.appendChild(link);
  link.click();

  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function StudentDashboard() {
  const { rollNo } = useParams<{ rollNo: string }>();
  const navigate = useNavigate();

  const { currentUser, setCurrentUser, currentSession } = useAttendance();

  const [liveStatus, setLiveStatus] = useState<
    "waiting" | "active" | "recorded"
  >("waiting");

  const [sessions, setSessions] = useState<AttendanceSession[]>([]);

  /* ===========================
     FETCH STUDENT PROFILE
  =========================== */
  useEffect(() => {
    if (!currentUser && rollNo) {
      fetch("http://localhost:5000/student/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rollNo }),
      })
        .then((res) => res.json())
        .then((student) => {
          if (student?.id) {
            setCurrentUser({
              id: student.id,
              rollNo: student.roll_no,
              name: student.name,
              class: student.class,
              department: student.department,
            });
          } else {
            navigate("/");
          }
        })
        .catch(() => navigate("/"));
    }
  }, [currentUser, rollNo, navigate, setCurrentUser]);

  /* ===========================
     REAL-TIME ATTENDANCE FETCH
  =========================== */
  useEffect(() => {
    if (!currentUser) return;

    let mounted = true;

    const fetchAttendance = async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/student/attendance/${currentUser.rollNo}`
        );

        const data: AttendanceApiRecord[] = await res.json();
        if (!mounted) return;

        const mapped: AttendanceSession[] = data.map((a) => ({
          id: a.id.toString(),
          subject: a.subject,
          date: a.date,
          time: a.time,
          confidence: a.confidence,
          status: "confirmed",
        }));

        setSessions(mapped);
      } catch (err) {
        console.error("Attendance fetch failed", err);
      }
    };

    fetchAttendance();
    const interval = setInterval(fetchAttendance, 5000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [currentUser]);

  /* ===========================
     LIVE STATUS LOGIC
  =========================== */
  useEffect(() => {
    if (currentSession?.isActive) {
      setLiveStatus(sessions.length > 0 ? "recorded" : "active");
    } else {
      setLiveStatus("waiting");
    }
  }, [currentSession, sessions]);

  if (!currentUser) return null;

  /* ===========================
     STATS
  =========================== */
  const totalClasses = 32;
  const attendedClasses = sessions.length;
  const attendancePercentage = Math.round(
    (attendedClasses / totalClasses) * 100
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container px-4 py-6 max-w-2xl mx-auto">
        {/* Welcome Card */}
        <Card variant="gradient" className="mb-6 overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20">
                <span className="text-2xl font-bold text-primary-foreground">
                  {currentUser.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </span>
              </div>
              <div className="text-primary-foreground">
                <p className="text-sm opacity-80">Welcome back,</p>
                <h1 className="text-2xl font-bold">
                  {currentUser.name}
                </h1>
                <Badge className="mt-1 bg-white/20 border-0">
                  {currentUser.rollNo} • {currentUser.class}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Live Status */}
        <LiveStatus status={liveStatus} className="mb-6" />

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <TrendingUp className="h-6 w-6 mx-auto mb-2 text-success" />
              <p
                className={cn(
                  "text-2xl font-bold",
                  attendancePercentage >= 75
                    ? "text-success"
                    : "text-destructive"
                )}
              >
                {attendancePercentage}%
              </p>
              <p className="text-xs text-muted-foreground">
                Attendance
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <Calendar className="h-6 w-6 mx-auto mb-2 text-primary" />
              <p className="text-2xl font-bold">
                {attendedClasses}/{totalClasses}
              </p>
              <p className="text-xs text-muted-foreground">
                Classes
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <Award className="h-6 w-6 mx-auto mb-2 text-warning" />
              <p className="text-2xl font-bold">A</p>
              <p className="text-xs text-muted-foreground">
                Grade
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Attendance Cards */}
        <AttendanceCards
          sessions={sessions}
          onConfirm={() => {}}
          onDispute={() => {}}
          className="mb-6"
        />

        {/* Download Button */}
        <Button
          variant="outline"
          className="w-full"
          onClick={() =>
            downloadAttendanceCSV(
              sessions,
              currentUser.rollNo,
              currentUser.name
            )
          }
        >
          <Download className="h-4 w-4 mr-2" />
          Download Personal Report
        </Button>
      </main>
    </div>
  );
}

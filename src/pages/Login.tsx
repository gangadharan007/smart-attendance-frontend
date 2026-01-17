import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, GraduationCap, ArrowRight, Fingerprint } from "lucide-react";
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
import { useAttendance } from "@/contexts/AttendanceContext";

export default function Login() {
  const navigate = useNavigate();
  const { setCurrentUser, setIsTeacher } = useAttendance();

  const [isTeacherMode, setIsTeacherMode] = useState(false);
  const [rollNo, setRollNo] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    /* =====================
       STUDENT LOGIN
    ===================== */
    if (!isTeacherMode) {
      if (!rollNo.trim()) {
        setError("Please enter roll number");
        return;
      }

      setIsLoading(true);
      try {
        const res = await fetch("http://localhost:5000/student/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rollNo }),
        });

        const student = await res.json();

        if (!res.ok) {
          setError(student.message || "Student not found");
          return;
        }

        setIsTeacher(false);
        setCurrentUser({
          id: student.id,
          rollNo: student.roll_no,
          name: student.name,
          class: student.class,
          department: student.department,
        });

        navigate(`/student/${rollNo}`);
      } catch (err) {
        console.error(err);
        setError("Server not reachable");
      } finally {
        setIsLoading(false);
      }
      return;
    }

    /* =====================
       TEACHER LOGIN (SECURE)
    ===================== */
    if (!email.trim() || !password.trim()) {
      setError("Please enter email and password");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("http://localhost:5000/teacher/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Invalid credentials");
        return;
      }

      // ✅ Store JWT token
      localStorage.setItem("teacherToken", data.token);

      setIsTeacher(true);
      setCurrentUser({
        id: data.teacher.id,
        rollNo: "TEACHER",
        name: data.teacher.name,
        class: "Faculty",
        department: data.teacher.department,
      });

      navigate("/teacher");
    } catch (err) {
      console.error(err);
      setError("Server not reachable");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background via-background to-primary/5">
      <div className="w-full max-w-md relative">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl gradient-primary shadow-glow mb-4">
            <Fingerprint className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold">Smart Attendance</h1>
          <p className="text-muted-foreground mt-1">
            Face Recognition System
          </p>
        </div>

        {/* Mode Switch */}
        <div className="flex gap-2 mb-6 p-1 bg-muted rounded-xl">
          <button
            type="button"
            onClick={() => setIsTeacherMode(false)}
            className={`flex-1 py-3 rounded-lg ${
              !isTeacherMode
                ? "bg-card shadow-soft"
                : "text-muted-foreground"
            }`}
          >
            <User className="inline h-4 w-4 mr-1" />
            Student
          </button>
          <button
            type="button"
            onClick={() => setIsTeacherMode(true)}
            className={`flex-1 py-3 rounded-lg ${
              isTeacherMode
                ? "bg-card shadow-soft"
                : "text-muted-foreground"
            }`}
          >
            <GraduationCap className="inline h-4 w-4 mr-1" />
            Teacher
          </button>
        </div>

        {/* Login Card */}
        <Card variant="elevated">
          <CardHeader className="text-center">
            <CardTitle>
              {isTeacherMode ? "Teacher Login" : "Student Login"}
            </CardTitle>
            <CardDescription>
              {isTeacherMode
                ? "Enter your registered credentials"
                : "Enter your roll number"}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {!isTeacherMode && (
                <div className="space-y-2">
                  <Label>Roll Number</Label>
                  <Input
                    value={rollNo}
                    onChange={(e) => setRollNo(e.target.value)}
                    className="h-12 text-lg"
                  />
                </div>
              )}

              {isTeacherMode && (
                <>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-12 text-lg"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Password</Label>
                    <Input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="h-12 text-lg"
                    />
                  </div>
                </>
              )}

              {error && (
                <p className="text-sm text-destructive">{error}</p>
              )}

              <Button
                type="submit"
                variant="hero"
                size="xl"
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="h-5 w-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                ) : (
                  <>
                    Continue <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t text-center">
              <Button
                variant="outline"
                onClick={() => navigate("/enrollment")}
                className="w-full"
              >
                Enroll for Face Recognition
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

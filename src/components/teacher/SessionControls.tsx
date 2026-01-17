import { useState, useEffect } from "react";
import { Play, Square, Clock, Users, BookOpen, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAttendance } from "@/contexts/AttendanceContext";
import { cn } from "@/lib/utils";

interface SessionControlsProps {
  className?: string;
}

export function SessionControls({ className }: SessionControlsProps) {
  const { currentSession, startSession, endSession, extendSession } =
    useAttendance();

  const [classCode, setClassCode] = useState("");
  const [subject, setSubject] = useState("");
  const [elapsedTime, setElapsedTime] = useState<number>(0);

  /* ============================
     SESSION TIMER
  ============================ */
  useEffect(() => {
    if (!currentSession?.isActive || !currentSession.startTime) {
      setElapsedTime(0);
      return;
    }

    const interval = setInterval(() => {
      const seconds = Math.floor(
        (Date.now() - new Date(currentSession.startTime).getTime()) / 1000
      );
      setElapsedTime(seconds);
    }, 1000);

    return () => clearInterval(interval);
  }, [currentSession?.isActive, currentSession?.startTime]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const handleStartSession = () => {
    if (!classCode.trim() || !subject.trim()) return;

    startSession(classCode.trim(), subject.trim());

    // reset fields after start
    setClassCode("");
    setSubject("");
  };

  /* ============================
     START SESSION UI
  ============================ */
  if (!currentSession?.isActive) {
    return (
      <Card variant="elevated" className={cn("animate-fade-in", className)}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            Start New Session
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Class</Label>
              <Input
                value={classCode}
                onChange={(e) => setClassCode(e.target.value)}
                placeholder="e.g., CS-A"
              />
            </div>

            <div className="space-y-2">
              <Label>Subject</Label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Database Management"
              />
            </div>
          </div>

          <Button
            variant="hero"
            size="xl"
            className="w-full"
            onClick={handleStartSession}
            disabled={!classCode.trim() || !subject.trim()}
          >
            <Play className="h-5 w-5" />
            START SESSION
          </Button>
        </CardContent>
      </Card>
    );
  }

  /* ============================
     ACTIVE SESSION UI
  ============================ */
  return (
    <Card variant="success" className={cn("animate-scale-in", className)}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-success">
            <div className="h-3 w-3 rounded-full bg-success animate-pulse" />
            Session Active
          </CardTitle>
          <Badge variant="success">
            {currentSession.classCode} • {currentSession.subject}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 rounded-lg bg-background/50">
            <Clock className="h-5 w-5 mx-auto mb-1 text-primary" />
            <p className="text-2xl font-bold">
              {formatTime(elapsedTime)}
            </p>
            <p className="text-xs text-muted-foreground">Duration</p>
          </div>

          <div className="text-center p-3 rounded-lg bg-background/50">
            <Users className="h-5 w-5 mx-auto mb-1 text-success" />
            <p className="text-2xl font-bold">
              {currentSession.attendanceRecords.length}
            </p>
            <p className="text-xs text-muted-foreground">Recorded</p>
          </div>

          <div className="text-center p-3 rounded-lg bg-background/50">
            <p className="text-2xl font-bold">
              {
                currentSession.attendanceRecords.filter(
                  (r) => r.status === "confirmed"
                ).length
              }
            </p>
            <p className="text-xs text-muted-foreground">Confirmed</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => extendSession(5)}
          >
            <Plus className="h-4 w-4" />
            Extend 5 min
          </Button>

          <Button
            variant="destructive"
            className="flex-1"
            onClick={endSession}
          >
            <Square className="h-4 w-4" />
            End Session
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

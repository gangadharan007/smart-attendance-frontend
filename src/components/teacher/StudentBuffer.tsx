import {
  CheckCircle2,
  AlertCircle,
  Clock,
  User
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAttendance } from "@/contexts/AttendanceContext";
import { cn } from "@/lib/utils";

interface StudentBufferProps {
  className?: string;
}

export function StudentBuffer({ className }: StudentBufferProps) {
  const { currentSession } = useAttendance();

  /* ============================
     NO ACTIVE SESSION
  ============================ */
  if (!currentSession?.isActive) {
    return (
      <Card className={cn("animate-fade-in", className)}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Student Buffer
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <User className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>Start a session to see attendance</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  /* ============================
     REMOVE DUPLICATES (ROLL NO)
  ============================ */
  const uniqueRecords = Array.from(
    new Map(
      currentSession.attendanceRecords.map((r) => [r.rollNo, r])
    ).values()
  );

  /* ============================
     SORT BY STATUS
  ============================ */
  const statusOrder: Record<
    "confirmed" | "pending" | "disputed",
    number
  > = {
    confirmed: 0,
    pending: 1,
    disputed: 2,
  };

  const sortedRecords = [...uniqueRecords].sort(
    (a, b) => statusOrder[a.status] - statusOrder[b.status]
  );

  const getStatusIcon = (status: string) => {
    if (status === "confirmed")
      return <CheckCircle2 className="h-5 w-5 text-success" />;
    if (status === "disputed")
      return <AlertCircle className="h-5 w-5 text-destructive" />;
    return <Clock className="h-5 w-5 text-warning" />;
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 95) return "text-success";
    if (confidence >= 85) return "text-primary";
    return "text-warning";
  };

  /* ============================
     UI
  ============================ */
  return (
    <Card className={cn("animate-fade-in", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Live Buffer
          </CardTitle>
          <Badge variant="secondary">
            {sortedRecords.length} recorded
          </Badge>
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
          {sortedRecords.length === 0 && (
            <div className="text-center py-6 text-muted-foreground">
              <Clock className="h-8 w-8 mx-auto mb-2" />
              <p className="text-sm">Waiting for students...</p>
            </div>
          )}

          {sortedRecords.map((record, index) => {
            const displayName =
              record.studentName?.trim() || record.rollNo;

            const initials = displayName
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();

            return (
              <div
                key={record.id}
                className={cn(
                  "flex items-center gap-4 p-3 rounded-lg border bg-card transition-all",
                  "animate-slide-up hover:shadow-soft",
                  record.status === "confirmed" &&
                    "border-success/30 bg-success/5"
                )}
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <span className="text-sm font-semibold text-primary">
                    {initials}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{displayName}</p>
                  <p className="text-xs text-muted-foreground">
                    Roll No: {record.rollNo}
                  </p>
                </div>

                <div className="text-right">
                  <p
                    className={cn(
                      "text-lg font-bold",
                      getConfidenceColor(record.confidence)
                    )}
                  >
                    {record.confidence}%
                  </p>
                </div>

                {getStatusIcon(record.status)}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

import { useState } from "react";
import { Check, AlertTriangle, Clock, Calendar, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface AttendanceSession {
  id: string;
  subject: string;
  time: string;
  date: string;
  confidence: number;
  status: "pending" | "confirmed" | "disputed";
}

interface AttendanceCardsProps {
  sessions: AttendanceSession[];
  onConfirm?: (id: string) => void;   // ✅ OPTIONAL
  onDispute?: (id: string) => void;   // ✅ OPTIONAL
  className?: string;
}

export function AttendanceCards({
  sessions,
  onConfirm,
  onDispute,
  className,
}: AttendanceCardsProps) {
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  const handleConfirm = async (id: string) => {
    if (!onConfirm) return;

    setConfirmingId(id);
    await new Promise((res) => setTimeout(res, 500));
    onConfirm(id);
    setConfirmingId(null);
  };

  return (
    <div className={cn("space-y-4", className)}>
      <h3 className="text-lg font-semibold flex items-center gap-2">
        <Calendar className="h-5 w-5 text-primary" />
        Today’s Sessions
      </h3>

      {sessions.length === 0 && (
        <Card className="p-6 text-center">
          <Clock className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
          <p className="text-muted-foreground">No sessions today</p>
        </Card>
      )}

      {sessions.map((session) => (
        <Card
          key={session.id}
          variant={session.status === "confirmed" ? "success" : "elevated"}
          className={cn(
            "transition-all",
            session.status === "confirmed" && "ring-2 ring-success/30"
          )}
        >
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-4">
              {/* LEFT */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <h4 className="font-semibold">{session.subject}</h4>
                </div>
                <div className="text-sm text-muted-foreground flex gap-3">
                  <span>{session.time}</span>
                  <span
                    className={cn(
                      session.confidence >= 95
                        ? "text-success"
                        : session.confidence >= 85
                        ? "text-primary"
                        : "text-warning"
                    )}
                  >
                    {session.confidence}% match
                  </span>
                </div>
              </div>

              {/* RIGHT */}
              {session.status === "pending" && onConfirm && onDispute && (
                <div className="flex gap-2">
                  <Button
                    variant="hero-success"
                    size="sm"
                    onClick={() => handleConfirm(session.id)}
                    disabled={confirmingId === session.id}
                  >
                    {confirmingId === session.id ? (
                      <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Check className="h-4 w-4" /> Confirm
                      </>
                    )}
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDispute(session.id)}
                    className="text-destructive"
                  >
                    <AlertTriangle className="h-4 w-4" />
                  </Button>
                </div>
              )}

              {session.status === "confirmed" && (
                <Badge variant="confirmed">
                  <Check className="h-3 w-3" /> Confirmed
                </Badge>
              )}

              {session.status === "disputed" && (
                <Badge variant="destructive">
                  <AlertTriangle className="h-3 w-3" /> Disputed
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

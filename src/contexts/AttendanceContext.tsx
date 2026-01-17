import {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from "react";

/* ========================
   TYPES
======================== */
export interface Student {
  id: string;
  rollNo: string;
  name: string;
  class: string;
  department: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  rollNo: string;
  confidence: number;
  timestamp: Date;
  status: "pending" | "confirmed" | "disputed";
}

export interface Session {
  id: string;
  classCode: string;
  subject: string;
  startTime: Date;
  endTime?: Date;
  isActive: boolean;
  attendanceRecords: AttendanceRecord[];
}

interface AttendanceContextType {
  currentUser: Student | null;
  currentSession: Session | null;
  isTeacher: boolean;

  setCurrentUser: (u: Student | null) => void;
  setIsTeacher: (v: boolean) => void;

  startSession: (classCode: string, subject: string) => void;
  endSession: () => void;
  extendSession: (minutes: number) => void;

  addAttendanceRecord: (
    record: Omit<AttendanceRecord, "id" | "timestamp">
  ) => void;
}

/* ========================
   CONTEXT
======================== */
const AttendanceContext = createContext<AttendanceContextType | undefined>(
  undefined
);

/* ========================
   PROVIDER
======================== */
export function AttendanceProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<Student | null>(null);
  const [currentSession, setCurrentSession] = useState<Session | null>(null);
  const [isTeacher, setIsTeacher] = useState(false);

  /* ========================
     SESSION CONTROL
  ======================== */
  const startSession = useCallback((classCode: string, subject: string) => {
    setCurrentSession({
      id: Date.now().toString(),
      classCode,
      subject,
      startTime: new Date(),
      isActive: true,
      attendanceRecords: [],
    });
  }, []);

  const endSession = useCallback(() => {
    setCurrentSession((prev) =>
      prev ? { ...prev, isActive: false, endTime: new Date() } : null
    );
  }, []);

  const extendSession = useCallback(
    (minutes: number) => {
      if (!currentSession) return;

      console.log(`Session extended by ${minutes} minutes`);
      // 🔜 Later: update backend / DB end_time
    },
    [currentSession]
  );

  /* ========================
     ATTENDANCE LOGIC (FIXED)
  ======================== */
  const addAttendanceRecord = useCallback(
    (record: Omit<AttendanceRecord, "id" | "timestamp">) => {
      if (!currentSession) return;

      const exists = currentSession.attendanceRecords.some(
        (r) => r.rollNo === record.rollNo
      );
      if (exists) return;

      setCurrentSession({
        ...currentSession,
        attendanceRecords: [
          ...currentSession.attendanceRecords,
          {
            ...record,
            id: Date.now().toString(),
            timestamp: new Date(),
          },
        ],
      });
    },
    [currentSession]
  );

  return (
    <AttendanceContext.Provider
      value={{
        currentUser,
        currentSession,
        isTeacher,
        setCurrentUser,
        setIsTeacher,
        startSession,
        endSession,
        extendSession,
        addAttendanceRecord,
      }}
    >
      {children}
    </AttendanceContext.Provider>
  );
}

/* ========================
   HOOK
======================== */
export function useAttendance() {
  const ctx = useContext(AttendanceContext);
  if (!ctx) {
    throw new Error("useAttendance must be inside AttendanceProvider");
  }
  return ctx;
}

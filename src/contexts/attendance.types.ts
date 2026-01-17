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

export interface AttendanceRecord {
  attendanceId: number;
  employeeId: number;
  attendanceDate: Date;
  inTime?: string;
  outTime?: string;
  status: string;
  totalHours?: number;
  employeeName?: string;
}

export interface AttendanceMarkRequest {
  employeeId: number;
  attendanceDate: Date;
  inTime?: string;
  outTime?: string;
  status: string;
}

export interface AttendanceBulkInsert {
  records: AttendanceMarkRequest[];
}

export interface AttendanceSummary {
  month: number;
  year: number;
  employeeId: string;
  employeeName: string;
  totalWorkingDays: number;
  totalPresent: number;
  totalAbsent: number;
  totalLate: number;
  totalHours: number;
  attendancePercentage: number;
}

export enum AttendanceStatus {
  Present = 'Present',
  Absent = 'Absent',
  Late = 'Late',
  HalfDay = 'HalfDay',
  Leave = 'Leave'
}

export interface AttendanceFilter {
  startDate?: Date;
  endDate?: Date;
  employeeId?: string;
  status?: AttendanceStatus;
}

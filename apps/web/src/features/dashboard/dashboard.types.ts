export interface DashboardAttendance {
  rate: number;
  totalRecords: number;
  sessions: number;
  present: number;
  late: number;
  absent: number;
  excused: number;
}

export interface DashboardOverview {
  students: number;
  teachers: number;
  parents: number;
  classes: number;
  subjects: number;
  attendance: DashboardAttendance;
}

export interface DashboardResponse {
  success: boolean;
  message: string;
  data: DashboardOverview;
}
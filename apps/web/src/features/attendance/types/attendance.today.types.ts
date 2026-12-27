export type TodayAttendanceStatus = "NOT_TAKEN" | "OPEN" | "CLOSED";

export interface ClassTodayAttendanceOverview
  extends TodayAttendanceOverview {
  class: {
    id: string;
    name: string;
    code: string;
  };
}

export interface TodayAttendanceCounts {
  total: number;
  unmarked: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  marked: number;
  completionPercentage: number;
}

// export interface TodayAttendanceSection {
//   class: { id: string; name: string; code: string };
//   section: { id: string; name: string; code: string };
//   subjects: string[];
//   attendance: {
//     status: TodayAttendanceStatus;
//     sessionId: string | null;
//     counts: TodayAttendanceCounts;
//   };
// }
export interface TodayAttendanceSection {
  class: {
    id: string;
    name: string;
    code: string;
  };

  section: {
    id: string;
    name: string;
    code: string;
  } | null;

  subjects: string[];

  attendance: {
    status: TodayAttendanceStatus;
    sessionId: string | null;
    counts: TodayAttendanceCounts;
  };
}
export interface TodayAttendanceOverview {
  attendanceDate: string;
  timezone: string;
  academicSession: {
    id: string;
    name: string;
    startDate: string | null;
    endDate: string | null;
  };
  term: {
    id: string;
    name: string;
    startDate: string | null;
    endDate: string | null;
  } | null;
  sections: TodayAttendanceSection[];
}

// export interface OpenTodayAttendanceResult {
//   created: boolean;
//   attendanceDate: string;
//   timezone: string;
//   session: {
//     id: string;
//     status: "OPEN" | "CLOSED";
//     class: { id: string; name: string; code: string };
//     section: { id: string; name: string; code: string };
//     academicSession: { id: string; name: string };
//     term: { id: string; name: string } | null;
//     _count: { records: number };
//   };
// }

export interface OpenTodayAttendanceResult {
  created: boolean;
  attendanceDate: string;
  timezone: string;

  session: {
    id: string;
    status: "OPEN" | "CLOSED";

    class: {
      id: string;
      name: string;
      code: string;
    };

    section: {
      id: string;
      name: string;
      code: string;
    } | null;

    academicSession: {
      id: string;
      name: string;
    };

    term: {
      id: string;
      name: string;
    } | null;

    _count: {
      records: number;
    };
  };
}


export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

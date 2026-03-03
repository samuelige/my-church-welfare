// Pattern: Domain Model
export type MemberClass = "Elementary" | "Junior" | "Adult";
export type AttendanceStatus = "Present" | "Absent";

export type Member = {
  memberId: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  address: string;
  age: number;
  memberClass: MemberClass;
  createdAt: string;
};

export type AttendanceRecord = {
  attendanceId: string;
  serviceDate: string;
  serviceName: string;
  memberId: string;
  firstName: string;
  lastName: string;
  memberClass: MemberClass;
  phoneNumber: string;
  status: AttendanceStatus;
  notificationStatus: "SENT" | "FAILED" | "SKIPPED";
  updatedAt: string;
};

export type ServiceSummary = {
  serviceDate: string;
  serviceName: string;
  totalMembers: number;
  presentCount: number;
  absentCount: number;
};

export type PaginatedResult<T> = {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

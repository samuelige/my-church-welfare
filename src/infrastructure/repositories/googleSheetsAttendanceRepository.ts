import { AttendanceRepository } from "@/core/contracts";
import { AttendanceRecord, MemberClass } from "@/core/types";
import {
  googleSheetsMetadata,
  GoogleSheetsDataSource,
} from "@/infrastructure/googleSheets/googleSheetsDataSource";

function rowToAttendance(row: string[]): AttendanceRecord {
  return {
    attendanceId: row[0],
    serviceDate: row[1],
    serviceName: row[2],
    memberId: row[3],
    firstName: row[4],
    lastName: row[5],
    memberClass: row[6] as MemberClass,
    phoneNumber: row[7],
    status: row[8] as "Present" | "Absent",
    notificationStatus: (row[9] as "SENT" | "FAILED" | "SKIPPED") ?? "SKIPPED",
    updatedAt: row[10],
  };
}

// Pattern: Repository (Concrete)
export function createGoogleSheetsAttendanceRepository(
  dataSource: GoogleSheetsDataSource
): AttendanceRepository {
  const ensureInitialized = async (): Promise<void> => {
    await dataSource.ensureStructure();
  };

  const upsertPresent = async (record: AttendanceRecord): Promise<void> => {
    const rows = await dataSource.readSheet(googleSheetsMetadata.sheets.attendance);
    const dataRows = rows.slice(1).filter((r) => r.length > 0);
    const foundIndex = dataRows.findIndex(
      (row) => row[1] === record.serviceDate && row[3] === record.memberId
    );

    const payload = [
      record.attendanceId,
      record.serviceDate,
      record.serviceName,
      record.memberId,
      record.firstName,
      record.lastName,
      record.memberClass,
      record.phoneNumber,
      record.status,
      record.notificationStatus,
      record.updatedAt,
    ];

    if (foundIndex >= 0) {
      await dataSource.updateRow(
        googleSheetsMetadata.sheets.attendance,
        foundIndex + 2,
        payload
      );
      return;
    }

    await dataSource.appendRow(googleSheetsMetadata.sheets.attendance, payload);
  };

  const appendAbsent = async (record: AttendanceRecord): Promise<void> => {
    await dataSource.appendRow(googleSheetsMetadata.sheets.attendance, [
      record.attendanceId,
      record.serviceDate,
      record.serviceName,
      record.memberId,
      record.firstName,
      record.lastName,
      record.memberClass,
      record.phoneNumber,
      record.status,
      record.notificationStatus,
      record.updatedAt,
    ]);
  };

  const listByServiceDate = async (
    serviceDate: string,
    filterClass?: MemberClass
  ): Promise<AttendanceRecord[]> => {
    const rows = await dataSource.readSheet(googleSheetsMetadata.sheets.attendance);
    const records = rows
      .slice(1)
      .filter((row) => row.length > 0)
      .map(rowToAttendance)
      .filter((record) => record.serviceDate === serviceDate);

    return filterClass ? records.filter((record) => record.memberClass === filterClass) : records;
  };

  return {
    ensureInitialized,
    upsertPresent,
    appendAbsent,
    listByServiceDate,
  };
}

import { AttendanceRepository, MemberRepository } from "@/core/contracts";
import { googleSheetsMetadata } from "@/infrastructure/googleSheets/googleSheetsDataSource";

// Pattern: Query Use Case
export function createGetHealthUseCase(deps: {
  memberRepository: MemberRepository;
  attendanceRepository: AttendanceRepository;
}) {
  return async () => {
    await deps.memberRepository.ensureInitialized();
    await deps.attendanceRepository.ensureInitialized();

    return {
      membersHeader: googleSheetsMetadata.headers.members,
      attendanceHeader: googleSheetsMetadata.headers.attendance,
    };
  };
}

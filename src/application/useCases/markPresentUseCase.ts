import {
  AttendanceRepository,
  Clock,
  IdGenerator,
  MemberRepository,
} from "@/core/contracts";
import { AttendanceRecord } from "@/core/types";
import { normalizeServiceDate } from "@/shared/date";

export type MarkPresentInput = {
  memberId: string;
  serviceDate: string;
  serviceName: string;
};

// Pattern: Command / Use Case
export function createMarkPresentUseCase(deps: {
  memberRepository: MemberRepository;
  attendanceRepository: AttendanceRepository;
  idGenerator: IdGenerator;
  clock: Clock;
}) {
  return async (input: MarkPresentInput): Promise<AttendanceRecord> => {
    await deps.memberRepository.ensureInitialized();
    await deps.attendanceRepository.ensureInitialized();

    const member = await deps.memberRepository.findById(input.memberId);
    if (!member) {
      throw new Error("Member not found.");
    }

    const serviceDate = normalizeServiceDate(input.serviceDate);

    const record: AttendanceRecord = {
      attendanceId: deps.idGenerator.generate(),
      serviceDate,
      serviceName: input.serviceName,
      memberId: member.memberId,
      firstName: member.firstName,
      lastName: member.lastName,
      memberClass: member.memberClass,
      phoneNumber: member.phoneNumber,
      status: "Present",
      notificationStatus: "SKIPPED",
      updatedAt: deps.clock.nowIso(),
    };

    await deps.attendanceRepository.upsertPresent(record);
    return record;
  };
}

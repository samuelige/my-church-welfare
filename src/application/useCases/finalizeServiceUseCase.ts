import {
  AttendanceRepository,
  Clock,
  IdGenerator,
  MemberRepository,
  NotificationGateway,
} from "@/core/contracts";
import { AttendanceRecord, ServiceSummary } from "@/core/types";
import { normalizeServiceDate } from "@/shared/date";

export type FinalizeServiceInput = {
  serviceDate: string;
  serviceName: string;
};

// Pattern: Template Method (workflow)
export function createFinalizeServiceUseCase(deps: {
  memberRepository: MemberRepository;
  attendanceRepository: AttendanceRepository;
  notifier: NotificationGateway;
  idGenerator: IdGenerator;
  clock: Clock;
}) {
  return async (input: FinalizeServiceInput): Promise<{
    summary: ServiceSummary;
    records: AttendanceRecord[];
  }> => {
    await deps.memberRepository.ensureInitialized();
    await deps.attendanceRepository.ensureInitialized();

    const serviceDate = normalizeServiceDate(input.serviceDate);
    const members = await deps.memberRepository.list();
    const existing = await deps.attendanceRepository.listByServiceDate(serviceDate);

    const presentMap = new Set(
      existing.filter((record) => record.status === "Present").map((record) => record.memberId)
    );

    const newlyAbsent: AttendanceRecord[] = [];

    for (const member of members) {
      if (presentMap.has(member.memberId)) {
        continue;
      }

      const notificationStatus = await deps.notifier.sendWelfareMessage(
        member.phoneNumber,
        `${member.firstName} ${member.lastName}`
      );

      const absentRecord: AttendanceRecord = {
        attendanceId: deps.idGenerator.generate(),
        serviceDate,
        serviceName: input.serviceName,
        memberId: member.memberId,
        firstName: member.firstName,
        lastName: member.lastName,
        memberClass: member.memberClass,
        phoneNumber: member.phoneNumber,
        status: "Absent",
        notificationStatus,
        updatedAt: deps.clock.nowIso(),
      };

      await deps.attendanceRepository.appendAbsent(absentRecord);
      newlyAbsent.push(absentRecord);
    }

    const records = [...existing, ...newlyAbsent];
    const summary: ServiceSummary = {
      serviceDate,
      serviceName: input.serviceName,
      totalMembers: members.length,
      presentCount: records.filter((record) => record.status === "Present").length,
      absentCount: records.filter((record) => record.status === "Absent").length,
    };

    return {
      summary,
      records,
    };
  };
}

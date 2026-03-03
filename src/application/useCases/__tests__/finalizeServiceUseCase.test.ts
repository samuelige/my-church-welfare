import { describe, expect, it, vi } from "vitest";
import { createFinalizeServiceUseCase } from "@/application/useCases/finalizeServiceUseCase";
import {
  AttendanceRepository,
  MemberRepository,
  NotificationGateway,
} from "@/core/contracts";
import { AttendanceRecord, Member } from "@/core/types";

describe("createFinalizeServiceUseCase", () => {
  it("marks unrecorded members as absent and sends welfare messages", async () => {
    const members: Member[] = [
      {
        memberId: "m-1",
        firstName: "A",
        lastName: "One",
        phoneNumber: "+111",
        address: "Addr",
        age: 20,
        memberClass: "Adult",
        createdAt: "2026-01-01T00:00:00.000Z",
      },
      {
        memberId: "m-2",
        firstName: "B",
        lastName: "Two",
        phoneNumber: "+222",
        address: "Addr",
        age: 12,
        memberClass: "Junior",
        createdAt: "2026-01-01T00:00:00.000Z",
      },
    ];

    const existingAttendance: AttendanceRecord[] = [
      {
        attendanceId: "a-1",
        serviceDate: "2026-02-28",
        serviceName: "Sunday",
        memberId: "m-1",
        firstName: "A",
        lastName: "One",
        memberClass: "Adult",
        phoneNumber: "+111",
        status: "Present",
        notificationStatus: "SKIPPED",
        updatedAt: "2026-02-28T10:00:00.000Z",
      },
    ];

    const memberRepository: MemberRepository = {
      ensureInitialized: vi.fn(async () => undefined),
      save: vi.fn(async () => undefined),
      list: vi.fn(async () => members),
      findById: vi.fn(async () => undefined),
    };

    const attendanceRepository: AttendanceRepository = {
      ensureInitialized: vi.fn(async () => undefined),
      upsertPresent: vi.fn(async () => undefined),
      appendAbsent: vi.fn(async () => undefined),
      listByServiceDate: vi.fn(async () => existingAttendance),
    };

    const notifier: NotificationGateway = {
      sendWelfareMessage: vi.fn(async () => "SENT" as const),
    };

    const useCase = createFinalizeServiceUseCase({
      memberRepository,
      attendanceRepository,
      notifier,
      idGenerator: { generate: () => "new-absent" },
      clock: { nowIso: () => "2026-02-28T12:00:00.000Z" },
    });

    const result = await useCase({ serviceDate: "2026-02-28", serviceName: "Sunday" });

    expect(notifier.sendWelfareMessage).toHaveBeenCalledOnce();
    expect(attendanceRepository.appendAbsent).toHaveBeenCalledOnce();
    expect(result.summary.presentCount).toBe(1);
    expect(result.summary.absentCount).toBe(1);
  });
});

import { describe, expect, it, vi } from "vitest";
import { createMarkPresentUseCase } from "@/application/useCases/markPresentUseCase";
import { AttendanceRepository, MemberRepository } from "@/core/contracts";
import { Member } from "@/core/types";

describe("createMarkPresentUseCase", () => {
  it("throws if member does not exist", async () => {
    const memberRepository: MemberRepository = {
      ensureInitialized: vi.fn(async () => undefined),
      save: vi.fn(async () => undefined),
      list: vi.fn(async () => []),
      findById: vi.fn(async () => undefined),
    };

    const attendanceRepository: AttendanceRepository = {
      ensureInitialized: vi.fn(async () => undefined),
      upsertPresent: vi.fn(async () => undefined),
      appendAbsent: vi.fn(async () => undefined),
      listByServiceDate: vi.fn(async () => []),
    };

    const useCase = createMarkPresentUseCase({
      memberRepository,
      attendanceRepository,
      idGenerator: { generate: () => "att-1" },
      clock: { nowIso: () => "2026-02-28T10:00:00.000Z" },
    });

    await expect(
      useCase({ memberId: "missing", serviceDate: "2026-02-28", serviceName: "Sunday" })
    ).rejects.toThrow("Member not found.");
  });

  it("writes present record when member exists", async () => {
    const member: Member = {
      memberId: "m-1",
      firstName: "John",
      lastName: "Smith",
      phoneNumber: "+111",
      address: "Addr",
      age: 20,
      memberClass: "Adult",
      createdAt: "2026-02-28T00:00:00.000Z",
    };

    const memberRepository: MemberRepository = {
      ensureInitialized: vi.fn(async () => undefined),
      save: vi.fn(async () => undefined),
      list: vi.fn(async () => []),
      findById: vi.fn(async () => member),
    };

    const attendanceRepository: AttendanceRepository = {
      ensureInitialized: vi.fn(async () => undefined),
      upsertPresent: vi.fn(async () => undefined),
      appendAbsent: vi.fn(async () => undefined),
      listByServiceDate: vi.fn(async () => []),
    };

    const useCase = createMarkPresentUseCase({
      memberRepository,
      attendanceRepository,
      idGenerator: { generate: () => "att-1" },
      clock: { nowIso: () => "2026-02-28T10:00:00.000Z" },
    });

    const record = await useCase({
      memberId: "m-1",
      serviceDate: "2026-02-28",
      serviceName: "Sunday",
    });

    expect(attendanceRepository.upsertPresent).toHaveBeenCalledOnce();
    expect(record.status).toBe("Present");
    expect(record.attendanceId).toBe("att-1");
  });
});

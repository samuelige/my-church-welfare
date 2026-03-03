import { describe, expect, it, vi } from "vitest";
import { createRegisterMemberUseCase } from "@/application/useCases/registerMemberUseCase";
import { MemberRepository } from "@/core/contracts";

describe("createRegisterMemberUseCase", () => {
  it("creates and saves a member with trimmed fields and computed class", async () => {
    const repository: MemberRepository = {
      ensureInitialized: vi.fn(async () => undefined),
      save: vi.fn(async () => undefined),
      list: vi.fn(async () => []),
      findById: vi.fn(async () => undefined),
    };

    const useCase = createRegisterMemberUseCase({
      memberRepository: repository,
      classPolicy: { resolve: (age: number) => (age <= 9 ? "Elementary" : "Adult") },
      idGenerator: { generate: () => "member-1" },
      clock: { nowIso: () => "2026-02-28T00:00:00.000Z" },
    });

    const member = await useCase({
      firstName: "  Jane ",
      lastName: "  Doe ",
      phoneNumber: "  +123456789 ",
      address: "  Main street ",
      age: 8,
    });

    expect(repository.ensureInitialized).toHaveBeenCalledOnce();
    expect(repository.save).toHaveBeenCalledOnce();
    expect(member).toMatchObject({
      memberId: "member-1",
      firstName: "Jane",
      lastName: "Doe",
      phoneNumber: "+123456789",
      address: "Main street",
      age: 8,
      memberClass: "Elementary",
      createdAt: "2026-02-28T00:00:00.000Z",
    });
  });
});

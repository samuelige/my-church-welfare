import { Clock, IdGenerator, MemberClassPolicy, MemberRepository } from "@/core/contracts";
import { Member } from "@/core/types";

export type RegisterMemberInput = {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  address: string;
  age: number;
};

// Pattern: Command / Use Case
export function createRegisterMemberUseCase(deps: {
  memberRepository: MemberRepository;
  classPolicy: MemberClassPolicy;
  idGenerator: IdGenerator;
  clock: Clock;
}) {
  return async (input: RegisterMemberInput): Promise<Member> => {
    await deps.memberRepository.ensureInitialized();

    const member: Member = {
      memberId: deps.idGenerator.generate(),
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      phoneNumber: input.phoneNumber.trim(),
      address: input.address.trim(),
      age: input.age,
      memberClass: deps.classPolicy.resolve(input.age),
      createdAt: deps.clock.nowIso(),
    };

    await deps.memberRepository.save(member);
    return member;
  };
}

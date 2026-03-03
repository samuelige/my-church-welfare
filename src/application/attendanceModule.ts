import { resolveMemberClassByAge } from "@/core/policies/ageBasedMemberClassPolicy";
import { createGoogleSheetsDataSource } from "@/infrastructure/googleSheets/googleSheetsDataSource";
import { createTwilioWhatsAppNotifier } from "@/infrastructure/notifications/twilioWhatsAppNotifier";
import { createGoogleSheetsAttendanceRepository } from "@/infrastructure/repositories/googleSheetsAttendanceRepository";
import { createGoogleSheetsMemberRepository } from "@/infrastructure/repositories/googleSheetsMemberRepository";
import { createSystemClock, createUuidGenerator } from "@/infrastructure/system/systemServices";
import { createFinalizeServiceUseCase } from "@/application/useCases/finalizeServiceUseCase";
import { createGetHealthUseCase } from "@/application/useCases/getHealthUseCase";
import { createListAttendanceUseCase } from "@/application/useCases/listAttendanceUseCase";
import { createListMembersUseCase } from "@/application/useCases/listMembersUseCase";
import { createMarkPresentUseCase } from "@/application/useCases/markPresentUseCase";
import { createRegisterMemberUseCase } from "@/application/useCases/registerMemberUseCase";

// Pattern: Composition Root / Dependency Injection
const dataSource = createGoogleSheetsDataSource();
const memberRepository = createGoogleSheetsMemberRepository(dataSource);
const attendanceRepository = createGoogleSheetsAttendanceRepository(dataSource);
const notifier = createTwilioWhatsAppNotifier();
const classPolicy = { resolve: resolveMemberClassByAge };
const idGenerator = createUuidGenerator();
const clock = createSystemClock();

export const attendanceModule = {
  registerMember: createRegisterMemberUseCase({
    memberRepository,
    classPolicy,
    idGenerator,
    clock,
  }),
  listMembers: createListMembersUseCase({ memberRepository }),
  markPresent: createMarkPresentUseCase({
    memberRepository,
    attendanceRepository,
    idGenerator,
    clock,
  }),
  finalizeService: createFinalizeServiceUseCase({
    memberRepository,
    attendanceRepository,
    notifier,
    idGenerator,
    clock,
  }),
  listAttendance: createListAttendanceUseCase({ attendanceRepository }),
  getHealth: createGetHealthUseCase({ memberRepository, attendanceRepository }),
};

import { AttendanceRecord, Member, MemberClass } from "./types";

// Pattern: Repository (Abstraction / DIP)
export interface MemberRepository {
  ensureInitialized(): Promise<void>;
  save(member: Member): Promise<void>;
  list(filterClass?: MemberClass): Promise<Member[]>;
  findById(memberId: string): Promise<Member | undefined>;
}

// Pattern: Repository (Abstraction / DIP)
export interface AttendanceRepository {
  ensureInitialized(): Promise<void>;
  upsertPresent(record: AttendanceRecord): Promise<void>;
  appendAbsent(record: AttendanceRecord): Promise<void>;
  listByServiceDate(serviceDate: string, filterClass?: MemberClass): Promise<AttendanceRecord[]>;
}

// Pattern: Gateway / Adapter Port
export interface NotificationGateway {
  sendWelfareMessage(phoneNumber: string, fullName: string): Promise<"SENT" | "FAILED" | "SKIPPED">;
}

// Pattern: Policy Interface (Strategy)
export interface MemberClassPolicy {
  resolve(age: number): MemberClass;
}

// Pattern: System Abstraction (DIP)
export interface IdGenerator {
  generate(): string;
}

// Pattern: System Abstraction (DIP)
export interface Clock {
  nowIso(): string;
}

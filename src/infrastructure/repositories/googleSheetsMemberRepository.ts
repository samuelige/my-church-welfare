import { MemberRepository } from "@/core/contracts";
import { Member, MemberClass } from "@/core/types";
import {
  googleSheetsMetadata,
  GoogleSheetsDataSource,
} from "@/infrastructure/googleSheets/googleSheetsDataSource";

function rowToMember(row: string[]): Member {
  return {
    memberId: row[0],
    firstName: row[1],
    lastName: row[2],
    phoneNumber: row[3],
    address: row[4],
    age: Number(row[5] ?? 0),
    memberClass: row[6] as MemberClass,
    createdAt: row[7],
  };
}

// Pattern: Repository (Concrete)
export function createGoogleSheetsMemberRepository(
  dataSource: GoogleSheetsDataSource
): MemberRepository {
  const ensureInitialized = async (): Promise<void> => {
    await dataSource.ensureStructure();
  };

  const save = async (member: Member): Promise<void> => {
    await dataSource.appendRow(googleSheetsMetadata.sheets.members, [
      member.memberId,
      member.firstName,
      member.lastName,
      member.phoneNumber,
      member.address,
      String(member.age),
      member.memberClass,
      member.createdAt,
    ]);
  };

  const list = async (filterClass?: MemberClass): Promise<Member[]> => {
    const rows = await dataSource.readSheet(googleSheetsMetadata.sheets.members);
    const members = rows
      .slice(1)
      .filter((row) => row.length > 0)
      .map(rowToMember);

    return filterClass ? members.filter((m) => m.memberClass === filterClass) : members;
  };

  const findById = async (memberId: string): Promise<Member | undefined> => {
    const members = await list();
    return members.find((member) => member.memberId === memberId);
  };

  return {
    ensureInitialized,
    save,
    list,
    findById,
  };
}

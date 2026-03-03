import { MemberRepository } from "@/core/contracts";
import { Member, MemberClass, PaginatedResult } from "@/core/types";

function paginate<T>(rows: T[], page: number, pageSize: number): PaginatedResult<T> {
  const safePage = Math.max(page, 1);
  const safeSize = Math.max(pageSize, 1);
  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / safeSize));
  const normalizedPage = Math.min(safePage, totalPages);
  const start = (normalizedPage - 1) * safeSize;

  return {
    data: rows.slice(start, start + safeSize),
    page: normalizedPage,
    pageSize: safeSize,
    total,
    totalPages,
  };
}

// Pattern: Query Object / Use Case
export function createListMembersUseCase(deps: { memberRepository: MemberRepository }) {
  return async (params: {
    filterClass?: MemberClass;
    page?: number;
    pageSize?: number;
    search?: string;
  }): Promise<PaginatedResult<Member>> => {
    await deps.memberRepository.ensureInitialized();

    const rows = await deps.memberRepository.list(params.filterClass);
    const term = params.search?.trim().toLowerCase();
    const filtered = term
      ? rows.filter((m) =>
          `${m.firstName} ${m.lastName} ${m.phoneNumber}`.toLowerCase().includes(term)
        )
      : rows;

    return paginate(filtered, params.page ?? 1, params.pageSize ?? 10);
  };
}

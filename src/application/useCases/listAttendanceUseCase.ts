import { AttendanceRepository } from "@/core/contracts";
import { AttendanceRecord, MemberClass, PaginatedResult } from "@/core/types";
import { normalizeServiceDate } from "@/shared/date";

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
export function createListAttendanceUseCase(deps: {
  attendanceRepository: AttendanceRepository;
}) {
  return async (params: {
    serviceDate: string;
    filterClass?: MemberClass;
    page?: number;
    pageSize?: number;
    search?: string;
  }): Promise<PaginatedResult<AttendanceRecord>> => {
    await deps.attendanceRepository.ensureInitialized();

    const serviceDate = normalizeServiceDate(params.serviceDate);
    const records = await deps.attendanceRepository.listByServiceDate(
      serviceDate,
      params.filterClass
    );

    const term = params.search?.trim().toLowerCase();
    const filtered = term
      ? records.filter((record) =>
          `${record.firstName} ${record.lastName} ${record.phoneNumber}`
            .toLowerCase()
            .includes(term)
        )
      : records;

    return paginate(filtered, params.page ?? 1, params.pageSize ?? 10);
  };
}

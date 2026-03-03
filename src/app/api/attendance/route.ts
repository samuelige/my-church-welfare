import { attendanceModule } from "@/application/attendanceModule";
import { MemberClass } from "@/core/types";
import { NextRequest, NextResponse } from "next/server";

const validClass = new Set<MemberClass>(["Elementary", "Junior", "Adult"]);

// Pattern: Controller
export async function GET(request: NextRequest) {
  try {
    const serviceDate = request.nextUrl.searchParams.get("serviceDate");
    const classParam = request.nextUrl.searchParams.get("class") as MemberClass | null;
    const page = Number(request.nextUrl.searchParams.get("page") ?? "1");
    const pageSize = Number(request.nextUrl.searchParams.get("pageSize") ?? "10");
    const search = request.nextUrl.searchParams.get("search") ?? "";

    if (!serviceDate) {
      return NextResponse.json({ message: "serviceDate is required." }, { status: 400 });
    }

    const filterClass = classParam && validClass.has(classParam) ? classParam : undefined;

    const result = await attendanceModule.listAttendance({
      serviceDate,
      filterClass,
      page,
      pageSize,
      search,
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to fetch attendance.";
    return NextResponse.json({ message }, { status: 500 });
  }
}

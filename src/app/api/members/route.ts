import { attendanceModule } from "@/application/attendanceModule";
import { MemberClass } from "@/core/types";
import { NextRequest, NextResponse } from "next/server";

const validClass = new Set<MemberClass>(["Elementary", "Junior", "Adult"]);

// Pattern: Controller
export async function GET(request: NextRequest) {
  try {
    const classParam = request.nextUrl.searchParams.get("class") as MemberClass | null;
    const page = Number(request.nextUrl.searchParams.get("page") ?? "1");
    const pageSize = Number(request.nextUrl.searchParams.get("pageSize") ?? "10");
    const search = request.nextUrl.searchParams.get("search") ?? "";

    const filterClass = classParam && validClass.has(classParam) ? classParam : undefined;

    const result = await attendanceModule.listMembers({
      filterClass,
      page,
      pageSize,
      search,
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load members.";
    return NextResponse.json({ message }, { status: 500 });
  }
}

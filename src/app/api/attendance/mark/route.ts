import { attendanceModule } from "@/application/attendanceModule";
import { NextRequest, NextResponse } from "next/server";

// Pattern: Controller
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const memberId = String(body.memberId ?? "").trim();
    const serviceDate = String(body.serviceDate ?? "").trim();
    const serviceName = String(body.serviceName ?? "").trim() || "Service";

    if (!memberId || !serviceDate) {
      return NextResponse.json(
        { message: "memberId and serviceDate are required." },
        { status: 400 }
      );
    }

    const record = await attendanceModule.markPresent({
      memberId,
      serviceDate,
      serviceName,
    });

    return NextResponse.json({ record });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to mark attendance.";
    return NextResponse.json({ message }, { status: 500 });
  }
}

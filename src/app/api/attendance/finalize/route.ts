import { attendanceModule } from "@/application/attendanceModule";
import { NextRequest, NextResponse } from "next/server";

// Pattern: Controller
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const serviceDate = String(body.serviceDate ?? "").trim();
    const serviceName = String(body.serviceName ?? "").trim() || "Service";

    if (!serviceDate) {
      return NextResponse.json(
        { message: "serviceDate is required." },
        { status: 400 }
      );
    }

    const result = await attendanceModule.finalizeService({
      serviceDate,
      serviceName,
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to finalize service.";
    return NextResponse.json({ message }, { status: 500 });
  }
}

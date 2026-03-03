import { attendanceModule } from "@/application/attendanceModule";
import { NextResponse } from "next/server";

// Pattern: Controller
export async function GET() {
  try {
    const health = await attendanceModule.getHealth();
    return NextResponse.json({ status: "ok", health });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Configuration error.";
    return NextResponse.json({ status: "error", message }, { status: 500 });
  }
}

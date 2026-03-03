import { attendanceModule } from "@/application/attendanceModule";
import { NextRequest, NextResponse } from "next/server";

// Pattern: Controller
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const firstName = String(body.firstName ?? "").trim();
    const lastName = String(body.lastName ?? "").trim();
    const phoneNumber = String(body.phoneNumber ?? "").trim();
    const address = String(body.address ?? "").trim();
    const age = Number(body.age);

    if (!firstName || !lastName || !phoneNumber || !address || Number.isNaN(age) || age < 0) {
      return NextResponse.json(
        { message: "Invalid registration payload." },
        { status: 400 }
      );
    }

    const member = await attendanceModule.registerMember({
      firstName,
      lastName,
      phoneNumber,
      address,
      age,
    });

    return NextResponse.json({ member }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to register member.";
    return NextResponse.json({ message }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { codeNeeded } from "@/lib/codeNeeded";
import { readActiveStaff } from "@/lib/staffList";
import { getProvenEmail } from "@/lib/voteProof";

/** Who is signed in, and the colleagues they can pick from. The site is public, so this needs a proven company address. */
export async function GET() {
  try {
    const email = await getProvenEmail();
    if (!email) return codeNeeded();
    const staff = (await readActiveStaff()).map(({ email: address, name, department }) => ({ isMe: address === email, person: { name, department } }));
    return NextResponse.json({
      success: true,
      email,
      me: staff.find(({ isMe }) => isMe)?.person ?? null,
      people: staff.filter(({ isMe }) => !isMe).map(({ person }) => person),
    }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("Staff list read failed:", error);
    return NextResponse.json({ success: false, error: "Unable to load the staff list." }, { status: 500 });
  }
}

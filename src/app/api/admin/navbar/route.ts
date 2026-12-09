import { NextRequest, NextResponse } from "next/server";
import { getSessionAdmin } from "@/lib/auth";
import {
  getAdminNavbarSettings,
  publishNavbarSettings,
  restoreNavbarDefaults,
  saveNavbarDraft,
  validateNavbarConfigInput,
} from "@/services/navbar.service";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const data = await getAdminNavbarSettings();
  return NextResponse.json({ success: true, data });
}

export async function PUT(req: NextRequest) {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const action = body?.action as string;

    if (action === "restore_defaults") {
      const data = await restoreNavbarDefaults();
      return NextResponse.json({ success: true, data, message: "Draft restored to Christmas defaults." });
    }

    const validation = validateNavbarConfigInput(body?.config);
    if (!validation.valid || !validation.config) {
      return NextResponse.json(
        { success: false, message: validation.error || "Invalid configuration." },
        { status: 400 }
      );
    }

    if (action === "publish") {
      const data = await publishNavbarSettings(validation.config);
      return NextResponse.json({ success: true, data, message: "Navbar appearance published to storefront." });
    }

    if (action === "save_draft") {
      const data = await saveNavbarDraft(validation.config);
      return NextResponse.json({ success: true, data, message: "Navbar draft saved." });
    }

    return NextResponse.json({ success: false, message: "Invalid action." }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to update navbar settings." },
      { status: 500 }
    );
  }
}

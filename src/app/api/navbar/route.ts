import { NextResponse } from "next/server";
import { getPublishedNavbarSettings } from "@/services/navbar.service";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await getPublishedNavbarSettings();
  return NextResponse.json(
    {
      success: true,
      data: settings,
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}

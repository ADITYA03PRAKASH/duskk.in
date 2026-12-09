import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/admin";

export interface NavbarAppearanceConfig {
  leftImageUrl: string;
  rightImageUrl: string;
  showLeftDesktop: boolean;
  showLeftMobile: boolean;
  showRightDesktop: boolean;
  showRightMobile: boolean;
  outerBgColor: string;
  capsuleBgColor: string;
  textColor: string;
  hoverColor: string;
  activeColor: string;
}

export interface AdminNavbarSettingsResponse {
  published: NavbarAppearanceConfig;
  draft: NavbarAppearanceConfig;
  updatedAt: string | null;
}

export const DEFAULT_NAVBAR_APPEARANCE: NavbarAppearanceConfig = {
  leftImageUrl: "/images/santa.webp",
  rightImageUrl: "/images/merry-christmas.webp",
  showLeftDesktop: true,
  showLeftMobile: true,
  showRightDesktop: true,
  showRightMobile: true,
  outerBgColor: "#FFFFFF",
  capsuleBgColor: "#F4C6D7",
  textColor: "#800020",
  hoverColor: "#C5A880",
  activeColor: "#800020",
};

const HEX_COLOR_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

function sanitizeColor(value: unknown, fallback: string): string {
  if (typeof value === "string" && HEX_COLOR_RE.test(value.trim())) {
    return value.trim().toUpperCase();
  }
  return fallback;
}

function sanitizeImageUrl(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/") || trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  return fallback;
}

export function normalizeNavbarConfig(raw: unknown): NavbarAppearanceConfig {
  const input = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    leftImageUrl: sanitizeImageUrl(input.leftImageUrl, DEFAULT_NAVBAR_APPEARANCE.leftImageUrl),
    rightImageUrl: sanitizeImageUrl(input.rightImageUrl, DEFAULT_NAVBAR_APPEARANCE.rightImageUrl),
    showLeftDesktop:
      typeof input.showLeftDesktop === "boolean"
        ? input.showLeftDesktop
        : DEFAULT_NAVBAR_APPEARANCE.showLeftDesktop,
    showLeftMobile:
      typeof input.showLeftMobile === "boolean"
        ? input.showLeftMobile
        : DEFAULT_NAVBAR_APPEARANCE.showLeftMobile,
    showRightDesktop:
      typeof input.showRightDesktop === "boolean"
        ? input.showRightDesktop
        : DEFAULT_NAVBAR_APPEARANCE.showRightDesktop,
    showRightMobile:
      typeof input.showRightMobile === "boolean"
        ? input.showRightMobile
        : DEFAULT_NAVBAR_APPEARANCE.showRightMobile,
    outerBgColor: sanitizeColor(input.outerBgColor, DEFAULT_NAVBAR_APPEARANCE.outerBgColor),
    capsuleBgColor: sanitizeColor(input.capsuleBgColor, DEFAULT_NAVBAR_APPEARANCE.capsuleBgColor),
    textColor: sanitizeColor(input.textColor, DEFAULT_NAVBAR_APPEARANCE.textColor),
    hoverColor: sanitizeColor(input.hoverColor, DEFAULT_NAVBAR_APPEARANCE.hoverColor),
    activeColor: sanitizeColor(input.activeColor, DEFAULT_NAVBAR_APPEARANCE.activeColor),
  };
}

export function validateNavbarConfigInput(raw: unknown): { valid: boolean; error?: string; config?: NavbarAppearanceConfig } {
  if (!raw || typeof raw !== "object") {
    return { valid: false, error: "Invalid configuration payload." };
  }
  const input = raw as Record<string, unknown>;
  const colorFields: Array<keyof NavbarAppearanceConfig> = [
    "outerBgColor",
    "capsuleBgColor",
    "textColor",
    "hoverColor",
    "activeColor",
  ];
  for (const field of colorFields) {
    const val = input[field];
    if (typeof val !== "string" || !HEX_COLOR_RE.test(val.trim())) {
      return { valid: false, error: `Invalid hex colour for ${field}.` };
    }
  }
  return { valid: true, config: normalizeNavbarConfig(input) };
}

export async function getPublishedNavbarSettings(): Promise<NavbarAppearanceConfig> {
  try {
    const { data, error } = await supabaseAdmin
      .from("navbar_settings")
      .select("published_config")
      .eq("id", "default")
      .maybeSingle();

    if (error) {
      console.error("[NavbarService] Failed to fetch published navbar settings:", error.message);
      return DEFAULT_NAVBAR_APPEARANCE;
    }

    if (!data?.published_config) {
      return DEFAULT_NAVBAR_APPEARANCE;
    }

    return normalizeNavbarConfig(data.published_config);
  } catch (err: any) {
    console.error("[NavbarService] Unexpected error fetching published navbar settings:", err?.message || err);
    return DEFAULT_NAVBAR_APPEARANCE;
  }
}

export async function getAdminNavbarSettings(): Promise<AdminNavbarSettingsResponse> {
  try {
    const { data, error } = await supabaseAdmin
      .from("navbar_settings")
      .select("published_config, draft_config, updated_at")
      .eq("id", "default")
      .maybeSingle();

    if (error || !data) {
      return {
        published: DEFAULT_NAVBAR_APPEARANCE,
        draft: DEFAULT_NAVBAR_APPEARANCE,
        updatedAt: null,
      };
    }

    return {
      published: normalizeNavbarConfig(data.published_config),
      draft: normalizeNavbarConfig(data.draft_config),
      updatedAt: data.updated_at || null,
    };
  } catch {
    return {
      published: DEFAULT_NAVBAR_APPEARANCE,
      draft: DEFAULT_NAVBAR_APPEARANCE,
      updatedAt: null,
    };
  }
}

export async function saveNavbarDraft(config: NavbarAppearanceConfig): Promise<AdminNavbarSettingsResponse> {
  const normalized = normalizeNavbarConfig(config);
  const existing = await getAdminNavbarSettings();

  const { data, error } = await supabaseAdmin
    .from("navbar_settings")
    .upsert(
      {
        id: "default",
        published_config: existing.published,
        draft_config: normalized,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    )
    .select("published_config, draft_config, updated_at")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to save navbar draft.");
  }

  return {
    published: normalizeNavbarConfig(data.published_config),
    draft: normalizeNavbarConfig(data.draft_config),
    updatedAt: data.updated_at || null,
  };
}

export async function publishNavbarSettings(config?: NavbarAppearanceConfig): Promise<AdminNavbarSettingsResponse> {
  const existing = await getAdminNavbarSettings();
  const toPublish = config ? normalizeNavbarConfig(config) : existing.draft;

  const { data, error } = await supabaseAdmin
    .from("navbar_settings")
    .upsert(
      {
        id: "default",
        published_config: toPublish,
        draft_config: toPublish,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    )
    .select("published_config, draft_config, updated_at")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to publish navbar settings.");
  }

  try {
    revalidatePath("/", "layout");
  } catch (err) {
    console.warn("[NavbarService] Revalidation notice:", err);
  }

  return {
    published: normalizeNavbarConfig(data.published_config),
    draft: normalizeNavbarConfig(data.draft_config),
    updatedAt: data.updated_at || null,
  };
}

export async function restoreNavbarDefaults(): Promise<AdminNavbarSettingsResponse> {
  return saveNavbarDraft(DEFAULT_NAVBAR_APPEARANCE);
}

"use client";

import React, { useEffect, useState } from "react";
import { Upload, Save, Eye, CheckCircle2, RotateCcw, AlertCircle, Loader2 } from "lucide-react";
import type { NavbarAppearanceConfig } from "@/services/navbar.service";

const DEFAULT_CONFIG: NavbarAppearanceConfig = {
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

export default function AdminNavbarPage() {
  const [draft, setDraft] = useState<NavbarAppearanceConfig>(DEFAULT_CONFIG);
  const [published, setPublished] = useState<NavbarAppearanceConfig>(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [uploadingSide, setUploadingSide] = useState<"left" | "right" | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/admin/navbar", { cache: "no-store" });
        const json = await res.json();
        if (json?.success && json.data) {
          setDraft(json.data.draft || DEFAULT_CONFIG);
          setPublished(json.data.published || DEFAULT_CONFIG);
        }
      } catch {
        setMessage({ type: "error", text: "Failed to load navbar settings." });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleUpload = async (side: "left" | "right", file: File) => {
    if (!file.type.match(/^image\/(jpeg|png|webp)$/)) {
      setMessage({ type: "error", text: "Please select a valid image file (JPEG, PNG, or WebP)." });
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      setMessage({
        type: "error",
        text: "Image file exceeds the 4MB upload limit. Please compress or resize the image before uploading.",
      });
      return;
    }

    setUploadingSide(side);
    setMessage(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("bucket", "banners");

      const res = await fetch("/api/storage/upload", {
        method: "POST",
        body: formData,
      });
      const rawText = await res.text();
      let json: any = null;
      try {
        json = rawText ? JSON.parse(rawText) : null;
      } catch {
        if (res.status === 413 || rawText.toLowerCase().includes("request entity too large")) {
          throw new Error("Image file is too large for the server (max 4MB). Please compress it and try again.");
        }
        throw new Error(rawText || `Upload failed (HTTP ${res.status})`);
      }

      const uploadedUrl = json?.data?.publicUrl || json?.data?.url;
      if (!res.ok || json?.success !== true || !uploadedUrl) {
        throw new Error(json?.message || `Upload failed (HTTP ${res.status})`);
      }

      setDraft((prev) => ({
        ...prev,
        [side === "left" ? "leftImageUrl" : "rightImageUrl"]: uploadedUrl,
      }));
      setMessage({
        type: "success",
        text: `${side === "left" ? "Left" : "Right"} image uploaded to draft. Click Save Draft or Publish.`,
      });
    } catch (err: any) {
      setMessage({ type: "error", text: err?.message || "Image upload failed." });
    } finally {
      setUploadingSide(null);
    }
  };

  const runAction = async (action: "save_draft" | "publish" | "restore_defaults") => {
    if (busyAction) return;
    setBusyAction(action);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/navbar", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, config: draft }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Operation failed");
      }
      if (json.data) {
        setDraft(json.data.draft);
        setPublished(json.data.published);
      }
      setMessage({ type: "success", text: json.message || "Updated successfully." });
    } catch (err: any) {
      setMessage({ type: "error", text: err?.message || "Failed to update navbar settings." });
    } finally {
      setBusyAction(null);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center space-x-2 text-duskk-700">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span>Loading Navbar Appearance settings...</span>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl md:text-3xl font-bold text-duskk-900">
            Navbar Appearance
          </h1>
          <p className="text-sm text-duskk-600 mt-1">
            Manage decorative navbar images, responsive visibility, and capsule colours.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPreview((p) => !p)}
            disabled={Boolean(busyAction)}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border border-duskk-300 bg-white text-duskk-900 rounded-lg hover:bg-duskk-50 disabled:opacity-50"
          >
            <Eye className="w-4 h-4" />
            <span>{showPreview ? "Hide Preview" : "Preview Draft"}</span>
          </button>

          <button
            type="button"
            onClick={() => runAction("restore_defaults")}
            disabled={Boolean(busyAction)}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border border-duskk-300 bg-white text-duskk-900 rounded-lg hover:bg-duskk-50 disabled:opacity-50"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restore Defaults</span>
          </button>

          <button
            type="button"
            onClick={() => runAction("save_draft")}
            disabled={Boolean(busyAction)}
            className="inline-flex items-center space-x-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider bg-duskk-800 text-white rounded-lg hover:bg-duskk-900 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{busyAction === "save_draft" ? "Saving..." : "Save Draft"}</span>
          </button>

          <button
            type="button"
            onClick={() => runAction("publish")}
            disabled={Boolean(busyAction)}
            className="inline-flex items-center space-x-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider bg-[#800020] text-white rounded-lg hover:opacity-90 disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{busyAction === "publish" ? "Publishing..." : "Publish"}</span>
          </button>
        </div>
      </div>

      {message && (
        <div
          className={`p-3.5 rounded-lg border flex items-center space-x-2 text-sm ${
            message.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Isolated Admin Draft Preview */}
      {showPreview && (
        <div className="bg-white border border-duskk-200 rounded-xl p-4 space-y-2 shadow-sm">
          <p className="text-xs font-mono uppercase tracking-widest text-duskk-500">
            Admin Draft Preview (Not Live Until Published)
          </p>
          <div
            className="w-full py-3 px-4 rounded-lg border border-duskk-200 flex items-center justify-between gap-3"
            style={{ backgroundColor: draft.outerBgColor }}
          >
            {draft.showLeftDesktop && draft.leftImageUrl ? (
              <img src={draft.leftImageUrl} alt="Left preview" className="h-12 w-auto object-contain" />
            ) : (
              <div className="w-12" />
            )}
            <div
              className="flex-1 max-w-2xl rounded-full px-6 py-2 flex items-center justify-between"
              style={{ backgroundColor: draft.capsuleBgColor, color: draft.textColor }}
            >
              <span className="text-xs font-medium tracking-widest">MENU</span>
              <span className="font-serif text-2xl font-bold tracking-[0.25em]">DUSKK</span>
              <span className="text-xs font-medium tracking-widest">BAG</span>
            </div>
            {draft.showRightDesktop && draft.rightImageUrl ? (
              <img src={draft.rightImageUrl} alt="Right preview" className="h-12 w-auto object-contain" />
            ) : (
              <div className="w-12" />
            )}
          </div>
        </div>
      )}

      {/* Decorative Images & Visibility */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {(["left", "right"] as const).map((side) => {
          const isLeft = side === "left";
          const imageUrl = isLeft ? draft.leftImageUrl : draft.rightImageUrl;
          const showDesktop = isLeft ? draft.showLeftDesktop : draft.showRightDesktop;
          const showMobile = isLeft ? draft.showLeftMobile : draft.showRightMobile;

          return (
            <div key={side} className="bg-white border border-duskk-200 rounded-xl p-5 space-y-4 shadow-sm">
              <h2 className="font-serif text-lg font-semibold text-duskk-900">
                {isLeft ? "Left Decorative Image (Santa)" : "Right Decorative Image (Merry Christmas)"}
              </h2>

              <div className="h-28 bg-duskk-50 border border-dashed border-duskk-300 rounded-lg flex items-center justify-center p-3">
                {imageUrl ? (
                  <img src={imageUrl} alt={`${side} navbar`} className="max-h-full w-auto object-contain" />
                ) : (
                  <span className="text-xs text-duskk-400">No image selected</span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <label className="inline-flex items-center space-x-1.5 px-3 py-2 text-xs font-semibold bg-duskk-900 text-white rounded-lg cursor-pointer hover:bg-duskk-800">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingSide === side ? "Uploading..." : "Upload Image"}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    disabled={uploadingSide !== null}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleUpload(side, file);
                      e.target.value = "";
                    }}
                  />
                </label>

                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      [isLeft ? "leftImageUrl" : "rightImageUrl"]: isLeft
                        ? DEFAULT_CONFIG.leftImageUrl
                        : DEFAULT_CONFIG.rightImageUrl,
                    }))
                  }
                  className="px-3 py-2 text-xs font-medium border border-duskk-300 rounded-lg hover:bg-duskk-50"
                >
                  Reset Image
                </button>
              </div>

              <div className="space-y-2 pt-2 border-t border-duskk-100">
                <label className="flex items-center justify-between text-sm text-duskk-800">
                  <span>Show on Desktop</span>
                  <input
                    type="checkbox"
                    checked={showDesktop}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        [isLeft ? "showLeftDesktop" : "showRightDesktop"]: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#800020]"
                  />
                </label>
                <label className="flex items-center justify-between text-sm text-duskk-800">
                  <span>Show on Mobile</span>
                  <input
                    type="checkbox"
                    checked={showMobile}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        [isLeft ? "showLeftMobile" : "showRightMobile"]: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#800020]"
                  />
                </label>
              </div>
            </div>
          );
        })}
      </div>

      {/* Colour Settings */}
      <div className="bg-white border border-duskk-200 rounded-xl p-5 space-y-4 shadow-sm">
        <h2 className="font-serif text-lg font-semibold text-duskk-900">Colour Settings</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { key: "outerBgColor", label: "Outer Background" },
            { key: "capsuleBgColor", label: "Capsule Background" },
            { key: "textColor", label: "Navigation Text" },
            { key: "hoverColor", label: "Hover / Focus" },
            { key: "activeColor", label: "Active State" },
          ].map(({ key, label }) => {
            const val = draft[key as keyof NavbarAppearanceConfig] as string;
            return (
              <div key={key} className="space-y-1.5">
                <label className="block text-xs font-medium text-duskk-700">{label}</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="color"
                    value={val}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, [key]: e.target.value.toUpperCase() }))
                    }
                    className="h-9 w-10 rounded border border-duskk-300 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={val}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                    className="w-full px-2.5 py-1.5 text-xs font-mono border border-duskk-300 rounded-lg"
                  />
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-xs text-duskk-500">
          Live published capsule: <span className="font-mono">{published.capsuleBgColor}</span> • Text:{" "}
          <span className="font-mono">{published.textColor}</span>
        </p>
      </div>
    </div>
  );
}

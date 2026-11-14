"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Download,
  Upload,
  Sparkles,
  Trash2,
  Database,
  FileSpreadsheet,
  Check,
  AlertTriangle,
  Loader2,
  FileJson,
} from "lucide-react";
import {
  exportDatabaseJson,
  importDatabaseJson,
  resetDatabase,
} from "@/lib/actions";
import { seedDemoData } from "@/lib/demo-data";

export function SettingsClient() {
  const router = useRouter();
  const isReadOnly = process.env.NEXT_PUBLIC_APP_READ_ONLY === "true";
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const showSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setErrorMessage(null);
    setTimeout(() => setSuccessMessage(null), 5000);
  };

  const showError = (msg: string) => {
    setErrorMessage(msg);
    setSuccessMessage(null);
  };

  // 1. Export JSON
  const handleExportJSON = async () => {
    try {
      setLoadingAction("exportJson");
      const dump = await exportDatabaseJson();
      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
        JSON.stringify(dump, null, 2)
      )}`;
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", jsonString);
      downloadAnchor.setAttribute(
        "download",
        `football_hub_backup_${new Date().toISOString().split("T")[0]}.json`
      );
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      showSuccess("Full application JSON backup downloaded successfully!");
    } catch (err: any) {
      showError(err?.message || "Failed to export JSON");
    } finally {
      setLoadingAction(null);
    }
  };

  // 2. Import JSON
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        setLoadingAction("importJson");
        const parsed = JSON.parse(event.target?.result as string);
        const result = await importDatabaseJson(parsed);
        showSuccess(`Backup successfully restored! ${result.count} matches imported.`);
        router.refresh();
      } catch (err: any) {
        showError(err?.message || "Invalid JSON backup file");
      } finally {
        setLoadingAction(null);
        e.target.value = "";
      }
    };
    reader.readAsText(file);
  };

  // 3. Seed Demo Data
  const handleSeedDemo = async () => {
    if (
      !confirm(
        "Load demo data? This will replace existing records with official sample clubs (Falcons FC, United FC, Lightning SC, Titan Rovers) and sample matches."
      )
    ) {
      return;
    }

    try {
      setLoadingAction("seedDemo");
      await seedDemoData();
      showSuccess("Demo football league data generated successfully!");
      router.refresh();
    } catch (err: any) {
      showError(err?.message || "Failed to seed demo data");
    } finally {
      setLoadingAction(null);
    }
  };

  // 4. Wipe Database
  const handleReset = async () => {
    const confirmed = prompt(
      "CAUTION: This will delete all registered teams, players, and matches! Type RESET to confirm:"
    );
    if (confirmed !== "RESET") return;

    try {
      setLoadingAction("reset");
      await resetDatabase();
      showSuccess("All database records have been purged.");
      router.refresh();
    } catch (err: any) {
      showError(err?.message || "Failed to reset database");
    } finally {
      setLoadingAction(null);
    }
  };

  if (isReadOnly) {
    return (
      <div className="rounded-3xl bg-surface border border-white/[0.08] p-8 text-center space-y-3">
        <Database className="h-8 w-8 text-pitch mx-auto" />
        <h1 className="text-2xl font-black text-white">Settings</h1>
        <p className="text-sm text-slate-400">Data management is disabled in public view-only mode.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white font-display tracking-tight">
          Settings & Data Management
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-400">
          Export archives, restore JSON backups, manage local SQLite database, and load demo leagues.
        </p>
      </div>

      {/* Notifications */}
      {successMessage && (
        <div className="flex items-center gap-2.5 rounded-2xl bg-pitch/20 border border-pitch/40 p-4 text-xs sm:text-sm text-pitch font-bold shadow-glow">
          <Check className="h-5 w-5 shrink-0 stroke-[3]" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center gap-2.5 rounded-2xl bg-rose-500/20 border border-rose-500/40 p-4 text-xs sm:text-sm text-rose-300 font-bold">
          <AlertTriangle className="h-5 w-5 shrink-0 stroke-[2.5]" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* 1. BACKUP & EXPORT SECTION */}
      <div className="rounded-3xl bg-surface/85 border border-white/[0.08] p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-6">
        <div className="flex items-center gap-2 pb-3 border-b border-white/[0.06]">
          <Database className="h-5 w-5 text-pitch" />
          <h2 className="text-base font-black text-white font-display">Export & Backup</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* JSON Export Card */}
          <div className="rounded-2xl bg-navy-950/80 border border-white/[0.06] p-5 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <FileJson className="h-4 w-4 text-pitch" />
                <span>JSON Application Archive</span>
              </div>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Export complete database records (Teams, Players, Matches, Goals) for permanent local backups.
              </p>
            </div>

            <button
              onClick={handleExportJSON}
              disabled={loadingAction === "exportJson"}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pitch via-pitch-hover to-pitch px-4 py-2.5 text-xs font-black text-navy-950 shadow-glow hover:shadow-glowLg disabled:opacity-60 transition-all hover:scale-105 active:scale-95"
            >
              {loadingAction === "exportJson" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4 stroke-[2.5]" />
              )}
              <span>Download Full JSON Backup</span>
            </button>
          </div>

          {/* Import JSON Card */}
          <div className="rounded-2xl bg-navy-950/80 border border-white/[0.06] p-5 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <Upload className="h-4 w-4 text-electric-cyan" />
                <span>Restore JSON Backup</span>
              </div>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Restore and populate records from an earlier JANBAAZ FC JSON backup file.
              </p>
            </div>

            <label className="inline-flex items-center justify-center gap-2 rounded-2xl bg-surface border border-white/[0.1] px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-surface-hover hover:text-white cursor-pointer transition-colors text-center hover:border-pitch/30">
              {loadingAction === "importJson" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4 text-electric-cyan" />
              )}
              <span>Choose Backup File (.json)</span>
              <input
                type="file"
                accept=".json"
                onChange={handleImportJSON}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      {/* 2. DEMO DATA GENERATOR */}
      <div className="rounded-3xl bg-surface/85 border border-white/[0.08] p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-amber-400" />
            <h2 className="text-base font-black text-white font-display">Seed Demo League Records</h2>
          </div>
          <span className="rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-black px-2.5 py-0.5 border border-amber-400/30 uppercase font-mono">
            Instant Demo
          </span>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          Quickly test all features with professional demo clubs (Falcons FC, United FC, Lightning SC, Titan Rovers), complete squads, hat-trick games, extra-time goals, and head-to-head records.
        </p>

        <button
          onClick={handleSeedDemo}
          disabled={loadingAction === "seedDemo"}
          className="inline-flex items-center gap-2 rounded-2xl bg-amber-400/20 border border-amber-400/40 px-5 py-3 text-xs font-black text-amber-300 hover:bg-amber-400 hover:text-navy-950 transition-all shadow-glowAmber active:scale-95"
        >
          {loadingAction === "seedDemo" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          <span>Generate Demo Clubs & Matches</span>
        </button>
      </div>

      {/* 3. DANGER ZONE */}
      <div className="rounded-3xl bg-surface/85 border border-rose-500/30 p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-white/[0.06]">
          <AlertTriangle className="h-5 w-5 text-rose-400" />
          <h2 className="text-base font-black text-white font-display">Danger Zone</h2>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">
          Purge all local SQLite database tables. All matches, squads, and goalscorer records will be permanently removed.
        </p>

        <button
          onClick={handleReset}
          disabled={loadingAction === "reset"}
          className="inline-flex items-center gap-2 rounded-2xl bg-rose-500/15 border border-rose-500/30 px-5 py-2.5 text-xs font-black text-rose-400 hover:bg-rose-500 hover:text-white transition-all active:scale-95"
        >
          {loadingAction === "reset" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Trash2 className="h-4 w-4" />
          )}
          <span>Wipe All Database Records</span>
        </button>
      </div>
    </div>
  );
}

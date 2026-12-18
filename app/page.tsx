"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bug,
  CheckCircle2,
  XCircle,
  Search,
  Plus,
  Trash2,
  ShieldCheck,
  History,
  Layers,
} from "lucide-react";

type Status = "Open" | "Investigating" | "Fixed" | "Verified" | "Reopened";
type Priority = "Low" | "Medium" | "High" | "Critical";

interface BugItem {
  id: string;
  title: string;
  steps: string;
  expected: string;
  actual: string;
  env: string;
  screenshotName: string;
  status: Status;
  priority: Priority;
  assignee: string;
  passCount: number;
  failCount: number;
}

interface AuditEntry {
  _id?: string;
  action?: string;
  details?: string;
  createdAt?: string;
  label?: string;
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

function calcReproScore(b: BugItem) {
  const stepsPts = b.steps.trim().length >= 15 ? 25 : b.steps.trim() ? 12 : 0;
  const expActPts =
    b.expected.trim() && b.actual.trim()
      ? 20
      : b.expected.trim() || b.actual.trim()
      ? 10
      : 0;
  const envPts = b.env.trim().length >= 5 ? 20 : 0;
  const shotPts = b.screenshotName.trim() ? 15 : 0;
  const verifyPts = b.passCount > 0 ? 20 : 0;
  return stepsPts + expActPts + envPts + shotPts + verifyPts;
}

const INITIAL_BUGS: BugItem[] = [
  {
    id: "BUG-101",
    title: "JWT refresh fails on mobile Chrome",
    steps: "1. Login\n2. Wait 15m\n3. Reload dashboard",
    expected: "Session refreshes silently",
    actual: "401 logout loop",
    env: "Chrome 131 / Android",
    screenshotName: "auth-401.png",
    status: "Fixed",
    priority: "High",
    assignee: "Riya",
    passCount: 0,
    failCount: 0,
  },
];

function normalizeBug(raw: Record<string, unknown>, idx = 0): BugItem {
  return {
    id: String(raw._id || raw.id || `BUG-${101 + idx}`),
    title: String(raw.title || ""),
    steps: String(raw.steps || ""),
    expected: String(raw.expected || ""),
    actual: String(raw.actual || ""),
    env: String(raw.env || "Windows 11 / Edge"),
    screenshotName: String(raw.screenshotName || ""),
    status: (raw.status as Status) || "Open",
    priority: (raw.priority as Priority) || "Medium",
    assignee: String(raw.assignee || "Unassigned"),
    passCount: Number(raw.passCount || 0),
    failCount: Number(raw.failCount || 0),
  };
}

export default function ReproDockPage() {
  const [bugs, setBugs] = useState<BugItem[]>(INITIAL_BUGS);
  const [audit, setAudit] = useState<string[]>([
    "Initialized ReproDock workspace",
  ]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [title, setTitle] = useState("");
  const [steps, setSteps] = useState("");
  const [expected, setExpected] = useState("");
  const [actual, setActual] = useState("");
  const [env, setEnv] = useState("Windows 11 / Edge");
  const [assignee, setAssignee] = useState("Unassigned");
  const [priority, setPriority] = useState<Priority>("Medium");
  const [screenshotName, setScreenshotName] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [apiConnected, setApiConnected] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const pushLocalLog = useCallback((msg: string) => {
    setAudit((prev) => [
      `${new Date().toLocaleTimeString()} — ${msg}`,
      ...prev.slice(0, 14),
    ]);
  }, []);

  const loadFromBackend = useCallback(async () => {
    setLoading(true);
    try {
      const [bugsRes, auditRes] = await Promise.all([
        fetch(`${API_BASE}/bugs`),
        fetch(`${API_BASE}/bugs/audit`),
      ]);
      if (!bugsRes.ok) throw new Error(`Bugs API ${bugsRes.status}`);
      const bugsData = await bugsRes.json();
      if (Array.isArray(bugsData)) {
        setBugs(bugsData.map((item, i) => normalizeBug(item, i)));
      }
      if (auditRes.ok) {
        const logs: AuditEntry[] = await auditRes.json();
        if (Array.isArray(logs) && logs.length > 0) {
          setAudit(
            logs.map((l) => {
              const time = l.createdAt
                ? new Date(l.createdAt).toLocaleTimeString()
                : "";
              return `${time ? `${time} — ` : ""}${l.action || ""}: ${
                l.details || ""
              }`;
            })
          );
        }
      }
      setApiConnected(true);
      setErrorMsg(null);
    } catch {
      setApiConnected(false);
      setErrorMsg(
        `Backend unreachable (${API_BASE}). Running in local preview mode.`
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFromBackend();
  }, [loadFromBackend]);

  const filtered = useMemo(
    () =>
      bugs.filter((b) => {
        const matchesQuery =
          b.title.toLowerCase().includes(query.toLowerCase()) ||
          b.id.toLowerCase().includes(query.toLowerCase());
        const matchesStatus = statusFilter === "All" || b.status === statusFilter;
        return matchesQuery && matchesStatus;
      }),
    [bugs, query, statusFilter]
  );

  const addBug = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg("Bug title is required (minimum 3 characters).");
      return;
    }
    setErrorMsg(null);

    const payload = {
      title: title.trim(),
      steps: steps.trim() || "1. Open app\n2. Reproduce issue",
      expected: expected.trim() || "Expected behavior",
      actual: actual.trim() || "Actual failure",
      env: env.trim() || "Windows 11 / Edge",
      screenshotName,
      priority,
      assignee: assignee.trim() || "Unassigned",
    };

    try {
      const res = await fetch(`${API_BASE}/bugs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.message || "Failed to create bug.");
        return;
      }
      const created = normalizeBug(data, bugs.length);
      setBugs((prev) => [created, ...prev]);
      setApiConnected(true);
      pushLocalLog(`Created ${created.id}: ${created.title}`);
    } catch {
      const fallbackBug: BugItem = {
        id: `BUG-${100 + bugs.length + 1}`,
        ...payload,
        status: "Open",
        passCount: 0,
        failCount: 0,
      };
      setBugs((prev) => [fallbackBug, ...prev]);
      pushLocalLog(`Created locally ${fallbackBug.id}: ${fallbackBug.title}`);
    }

    setTitle("");
    setSteps("");
    setExpected("");
    setActual("");
    setScreenshotName("");
  };

  const verifyBug = async (id: string, passed: boolean) => {
    setErrorMsg(null);
    try {
      const res = await fetch(`${API_BASE}/bugs/${id}/verify`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passed }),
      });
      if (res.ok) {
        const updated = normalizeBug(await res.json());
        setBugs((prev) => prev.map((b) => (b.id === id ? updated : b)));
        pushLocalLog(
          `Verification ${passed ? "PASS" : "FAIL"} on ${id} -> ${updated.status}`
        );
        return;
      }
    } catch {
      // Fallback below
    }

    setBugs((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        const nextStatus: Status = passed ? "Verified" : "Reopened";
        pushLocalLog(`Verification ${passed ? "PASS" : "FAIL"} on ${id} -> ${nextStatus}`);
        return {
          ...b,
          status: nextStatus,
          passCount: b.passCount + (passed ? 1 : 0),
          failCount: b.failCount + (passed ? 0 : 1),
        };
      })
    );
  };

  const updateStatus = async (id: string, status: Status) => {
    setErrorMsg(null);
    try {
      const res = await fetch(`${API_BASE}/bugs/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const updated = normalizeBug(await res.json());
        setBugs((prev) => prev.map((b) => (b.id === id ? updated : b)));
        pushLocalLog(`Status updated: ${id} -> ${status}`);
        return;
      }
    } catch {
      // Fallback below
    }
    setBugs((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    pushLocalLog(`Status updated: ${id} -> ${status}`);
  };

  const deleteBug = async (id: string) => {
    setErrorMsg(null);
    try {
      await fetch(`${API_BASE}/bugs/${id}`, { method: "DELETE" });
    } catch {
      // Fallback below
    }
    setBugs((prev) => prev.filter((b) => b.id !== id));
    pushLocalLog(`Deleted ${id}`);
  };

  const avgScore = bugs.length
    ? Math.round(bugs.reduce((s, b) => s + calcReproScore(b), 0) / bugs.length)
    : 0;

  return (
    <div className="min-h-screen bg-[#070d1a] text-slate-100 flex">
      <aside className="hidden md:flex w-60 flex-col border-r border-slate-800 bg-[#0b1324] p-5 gap-6">
        <div className="flex items-center gap-2.5 font-semibold text-lg">
          <ShieldCheck className="text-sky-400" />
          <span>ReproDock</span>
        </div>
        <nav className="space-y-2 text-sm text-slate-300">
          <div className="px-3 py-2 rounded-lg bg-sky-500/15 text-sky-300 flex items-center gap-2">
            <Layers className="w-4 h-4" /> Bug Verification
          </div>
          <div className="px-3 py-2 rounded-lg text-slate-400 flex items-center gap-2">
            <History className="w-4 h-4" /> Audit Log ({audit.length})
          </div>
        </nav>
        <div className="mt-auto text-xs text-slate-400">
          API:{" "}
          <span className={apiConnected ? "text-emerald-400" : "text-amber-300"}>
            {loading ? "Syncing..." : apiConnected ? "MongoDB Live" : "Local Fallback"}
          </span>
        </div>
      </aside>

      <main className="flex-1 p-5 md:p-8 space-y-6 max-w-6xl mx-auto">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">
              Bug Reproduction & Fix Verification
            </h1>
            <p className="text-sm text-slate-400">
              Frigga Cloud Assessment Console
            </p>
          </div>
          <div className="flex gap-3 text-sm">
            <div className="bg-[#0f1a30] border border-slate-800 px-4 py-2 rounded-xl">
              Total: <b>{bugs.length}</b>
            </div>
            <div className="bg-[#0f1a30] border border-slate-800 px-4 py-2 rounded-xl">
              Verified: <b>{bugs.filter((b) => b.status === "Verified").length}</b>
            </div>
            <div className="bg-[#0f1a30] border border-slate-800 px-4 py-2 rounded-xl">
              Avg Score: <b>{avgScore}/100</b>
            </div>
          </div>
        </header>

        {errorMsg && (
          <div className="bg-amber-500/15 border border-amber-500/40 text-amber-200 text-sm px-4 py-2.5 rounded-xl">
            {errorMsg}
          </div>
        )}

        <form
          onSubmit={addBug}
          className="grid md:grid-cols-3 gap-3 bg-[#0f1a30] border border-slate-800 p-4 rounded-2xl"
        >
          <input
            className="bg-[#070d1a] border border-slate-700 rounded-lg px-3 py-2 text-sm"
            placeholder="Bug title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            className="bg-[#070d1a] border border-slate-700 rounded-lg px-3 py-2 text-sm"
            placeholder="Environment (Browser/OS)"
            value={env}
            onChange={(e) => setEnv(e.target.value)}
          />
          <input
            className="bg-[#070d1a] border border-slate-700 rounded-lg px-3 py-2 text-sm"
            placeholder="Assignee"
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
          />
          <input
            className="bg-[#070d1a] border border-slate-700 rounded-lg px-3 py-2 text-sm"
            placeholder="Expected result"
            value={expected}
            onChange={(e) => setExpected(e.target.value)}
          />
          <input
            className="bg-[#070d1a] border border-slate-700 rounded-lg px-3 py-2 text-sm"
            placeholder="Actual result"
            value={actual}
            onChange={(e) => setActual(e.target.value)}
          />
          <div className="flex gap-2">
            <select
              className="bg-[#070d1a] border border-slate-700 rounded-lg px-2 py-2 text-sm"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
              <option>Critical</option>
            </select>
            <input
              type="file"
              accept="image/*"
              className="text-xs text-slate-400 flex-1"
              onChange={(e) =>
                setScreenshotName(e.target.files?.[0]?.name || "")
              }
            />
          </div>
          <textarea
            className="md:col-span-2 bg-[#070d1a] border border-slate-700 rounded-lg px-3 py-2 text-sm"
            rows={2}
            placeholder="Steps to reproduce..."
            value={steps}
            onChange={(e) => setSteps(e.target.value)}
          />
          <button
            type="submit"
            className="bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold rounded-xl flex items-center justify-center gap-2 py-2"
          >
            <Plus className="w-4 h-4" /> Add Bug
          </button>
        </form>

        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              className="w-full bg-[#0f1a30] border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-sm"
              placeholder="Search by ID or title..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            className="bg-[#0f1a30] border border-slate-800 rounded-xl px-3 py-2 text-sm"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option>Open</option>
            <option>Investigating</option>
            <option>Fixed</option>
            <option>Verified</option>
            <option>Reopened</option>
          </select>
        </div>

        <div className="space-y-3">
          {filtered.map((b) => {
            const score = calcReproScore(b);
            return (
              <div
                key={b.id}
                className="bg-[#0f1a30] border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Bug className="w-4 h-4 text-sky-400" />
                    <span className="text-xs font-mono text-sky-300">
                      {b.id}
                    </span>
                    <h2 className="font-semibold">{b.title}</h2>
                    <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-200">
                      Score: {score}/100
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Env: {b.env} • Assignee: {b.assignee} • Priority: {b.priority}
                    {b.screenshotName ? ` • Shot: ${b.screenshotName}` : ""}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <select
                    className="bg-[#070d1a] border border-slate-700 rounded-lg px-2 py-1.5 text-xs"
                    value={b.status}
                    onChange={(e) =>
                      updateStatus(b.id, e.target.value as Status)
                    }
                  >
                    <option>Open</option>
                    <option>Investigating</option>
                    <option>Fixed</option>
                    <option>Verified</option>
                    <option>Reopened</option>
                  </select>
                  <button
                    onClick={() => verifyBug(b.id, true)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Pass
                  </button>
                  <button
                    onClick={() => verifyBug(b.id, false)}
                    className="px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-300 text-xs flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Fail
                  </button>
                  <button
                    onClick={() => deleteBug(b.id)}
                    className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-rose-300"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <section className="bg-[#0f1a30] border border-slate-800 rounded-2xl p-4">
          <h3 className="text-sm font-semibold mb-2">
            Activity & Audit History
          </h3>
          <ul className="text-xs text-slate-400 space-y-1">
            {audit.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
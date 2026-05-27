import { useEffect, useState, type ReactNode } from "react";
import { BarChart3, Code2, Trophy, X } from "lucide-react";
import { getUserStats } from "../../api";
import { getCurrentUserId } from "../../session";
import type { SubmissionHistoryItem, UserStats } from "../../types";
import "./Profile.css";

export default function Profile() {
  const [stats, setStats] = useState<UserStats | null>(null);
  const [selectedSubmission, setSelectedSubmission] = useState<SubmissionHistoryItem | null>(null);

  // Load the aggregated profile numbers and recent submissions.
  useEffect(() => {
    const loadStats = async () => {
      try {
        const userId = getCurrentUserId();

        if (!userId) {
          return;
        }

        const data = await getUserStats(userId);
        setStats(data);
      } catch {
        console.error("Failed to fetch stats");
      }
    };

    loadStats();
  }, []);

  if (!stats) {
    return <p className="p-6 text-lg">Loading...</p>;
  }

  const total = stats.totalSubmissions || 0;
  const solved = stats.solved || 0;
  const accuracy = total === 0 ? 0 : Math.round((solved / total) * 100);
  const totalSolved = stats.easy + stats.medium + stats.hard || 1;
  const username = stats.username || "User";

  return (
    <div className="profile-page">
      <section className="glass-panel profile-hero">
        <div className="profile-hero-stack">
          <div className="profile-hero-topline">
            <p className="app-kicker">Your profile</p>
            <div className="profile-hero-pills">
            </div>
          </div>

          <div className="profile-hero-main">
            <div className="profile-user">
              <div className="profile-avatar">
                {username.charAt(0).toUpperCase()}
              </div>

              <div className="profile-user-copy">
                <h1 className="profile-hero-title">{username}</h1>
                <p className="profile-hero-text app-muted">
                  Keep the streak moving. Small daily wins become strong instincts.
                </p>
              </div>
            </div>

            <div className="profile-hero-side-note">
              <p className="profile-side-label">Performance snapshot</p>
              <p className="profile-side-value">{solved}/{total || 0}</p>
              <p className="profile-side-text app-muted">
                Distinct accepted problems out of all submissions made so far.
              </p>
            </div>
          </div>

          <div className="profile-metrics-strip">
            <HeroMetric
              icon={<Trophy size={18} />}
              label="Solved"
              value={solved}
              tone="green"
            />
            <HeroMetric
              icon={<BarChart3 size={18} />}
              label="Accuracy"
              value={`${accuracy}%`}
              tone="blue"
            />
            <HeroMetric
              icon={<Code2 size={18} />}
              label="Submissions"
              value={total}
              tone="amber"
            />
          </div>
        </div>
      </section>

      <section className="profile-content-grid">
        <div className="profile-left-column">
          <div className="app-card profile-breakdown-card">
            <div className="profile-section-heading">
              <h2 className="app-section-title">Solved Breakdown</h2>
              <span className="profile-section-chip">{totalSolved} total</span>
            </div>
            <p className="mt-2 text-sm app-muted">
              Difficulty spread across all accepted submissions.
            </p>

            <div className="profile-breakdown-bar">
              <div className="flex h-5 overflow-hidden rounded-full">
                <div
                  className="bg-green-500"
                  style={{ width: `${(stats.easy / totalSolved) * 100}%` }}
                />
                <div
                  className="bg-amber-400"
                  style={{ width: `${(stats.medium / totalSolved) * 100}%` }}
                />
                <div
                  className="bg-red-500"
                  style={{ width: `${(stats.hard / totalSolved) * 100}%` }}
                />
              </div>
            </div>

            <div className="profile-breakdown-grid">
              <BreakdownBadge label="Easy" value={stats.easy} tone="green" />
              <BreakdownBadge label="Medium" value={stats.medium} tone="amber" />
              <BreakdownBadge label="Hard" value={stats.hard} tone="red" />
            </div>
          </div>
        </div>

        <div className="app-card profile-submissions-card overflow-hidden">
          <div className="profile-submissions-header">
            <div>
              <h2 className="app-section-title">Recent Submissions</h2>
              <p className="mt-2 text-sm app-muted">
                Click a submission to review the code you sent.
              </p>
            </div>
            <span className="profile-section-chip">
              {(stats.recent || []).length} shown
            </span>
          </div>

          <div className="scroll-panel profile-submissions-table-wrap">
            <table className="w-full text-sm profile-submissions-table">
              <thead className="sticky top-0 bg-[var(--surface)]">
                <tr className="border-b border-[var(--border)] text-left app-muted">
                  <th className="px-6 py-4">#</th>
                  <th className="px-6 py-4">Problem</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Language</th>
                </tr>
              </thead>

              <tbody>
                {stats.recent?.map((submission, index) => (
                  <tr
                    key={submission.id ?? index}
                    onClick={() => setSelectedSubmission(submission)}
                    className="profile-submission-row"
                  >
                    <td className="px-6 py-4 font-semibold">{index + 1}</td>
                    <td className="px-6 py-4">{submission.problem?.title || "Unknown"}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`app-pill ${
                          submission.status === "Accepted"
                            ? "!bg-[var(--success-soft)] !text-green-500"
                            : "!bg-[var(--danger-soft)] !text-red-500"
                        }`}
                      >
                        {submission.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 capitalize">{submission.language}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {selectedSubmission && (
        <div className="profile-submission-overlay">
          <div className="glass-panel profile-submission-modal">
            <div className="profile-submission-header">
              <div>
                <h2 className="text-xl font-bold">
                  {selectedSubmission.problem?.title || "Submission"}
                </h2>
                <p className="mt-1 text-sm app-muted">
                  {selectedSubmission.language} • {selectedSubmission.status}
                </p>
              </div>

              <button
                onClick={() => setSelectedSubmission(null)}
                className="profile-submission-close"
              >
                <X size={18} />
              </button>
            </div>

            <pre className="scroll-panel profile-submission-code">
              {selectedSubmission.code || "Code not available"}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

function HeroMetric({
  icon,
  label,
  value,
  tone,
}: {
  icon: ReactNode;
  label: string;
  value: string | number;
  tone: "green" | "blue" | "amber" | "violet";
}) {
  const tones = {
    green: "bg-[var(--success-soft)] text-green-600",
    blue: "bg-[var(--accent-soft)] text-[var(--accent)]",
    amber: "bg-[var(--warning-soft)] text-amber-600",
    violet: "bg-fuchsia-500/12 text-fuchsia-500",
  };

  return (
    <div className="profile-metric-card">
      <div className={`inline-flex rounded-2xl p-3 ${tones[tone]}`}>{icon}</div>
      <p className="mt-4 text-sm app-muted">{label}</p>
      <p className="mt-2 text-2xl font-black">{value}</p>
    </div>
  );
}

function BreakdownBadge({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "green" | "amber" | "red";
}) {
  const tones = {
    green: "bg-[var(--success-soft)] text-green-600",
    amber: "bg-[var(--warning-soft)] text-amber-600",
    red: "bg-[var(--danger-soft)] text-red-600",
  };

  return (
    <div className={`rounded-[20px] px-4 py-4 ${tones[tone]}`}>
      <p className="text-sm font-semibold uppercase tracking-[0.16em]">{label}</p>
      <p className="mt-2 text-3xl font-black">{value}</p>
    </div>
  );
}

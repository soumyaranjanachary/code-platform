import type { SubmissionHistoryItem } from "../../types";

type ProblemSubmissionsTabProps = {
  history: SubmissionHistoryItem[];
  isAdmin: boolean;
  onSelectSubmission: (submission: SubmissionHistoryItem) => void;
};

export default function ProblemSubmissionsTab({
  history,
  isAdmin,
  onSelectSubmission,
}: ProblemSubmissionsTabProps) {
  return (
    <section className="app-card p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="app-section-title">Submission history</h2>
          <p className="mt-2 text-sm app-muted">
            Open any row to review the saved code.
          </p>
        </div>
        <div className="app-pill">{history.length} entries</div>
      </div>

      <div className="mt-5 overflow-hidden rounded-[22px] border border-[var(--border)]">
        <div className="grid grid-cols-3 bg-[var(--surface-soft)] px-4 py-3 text-sm font-semibold app-muted">
          <span>Status</span>
          <span>Language</span>
          <span>Time</span>
        </div>

        {isAdmin ? (
          <p className="p-5 text-amber-500">Admin submissions are not stored.</p>
        ) : history.length === 0 ? (
          <p className="p-5 app-muted">No submissions yet.</p>
        ) : (
          history.map((submission) => (
            <button
              key={submission.id}
              onClick={() => onSelectSubmission(submission)}
              className="grid w-full grid-cols-3 border-t border-[var(--border)] px-4 py-4 text-left transition hover:bg-[var(--accent-soft)]"
            >
              <span
                className={
                  submission.status === "Accepted"
                    ? "font-semibold text-green-500"
                    : "font-semibold text-red-500"
                }
              >
                {submission.status}
              </span>
              <span className="capitalize">{submission.language}</span>
              <span className="app-muted">
                {new Date(submission.createdAt).toLocaleString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </button>
          ))
        )}
      </div>
    </section>
  );
}

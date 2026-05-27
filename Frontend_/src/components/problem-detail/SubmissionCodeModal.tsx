import Editor from "@monaco-editor/react";
import { X } from "lucide-react";
import type { SubmissionHistoryItem } from "../../types";

type SubmissionCodeModalProps = {
  submission: SubmissionHistoryItem;
  isDark: boolean;
  onClose: () => void;
};

export default function SubmissionCodeModal({
  submission,
  isDark,
  onClose,
}: SubmissionCodeModalProps) {
  return (
    <div className="problem-detail-modal-overlay" onClick={onClose}>
      <div
        className="glass-panel problem-detail-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="problem-detail-modal-header">
          <div className="problem-detail-modal-title-block">
            <div className="problem-detail-modal-status">
              <span
                className={`problem-detail-status-dot ${
                  submission.status === "Accepted" ? "bg-green-500" : "bg-red-500"
                }`}
              />
              <h2 className="text-lg font-semibold">{submission.status}</h2>
            </div>

            <div className="problem-detail-modal-actions">
              <button
                onClick={onClose}
                className="problem-detail-modal-close"
                title="Close"
              >
                <X size={18} />
                <span className="problem-detail-modal-action-label">Close</span>
              </button>
            </div>
          </div>
        </div>

        <div className="problem-detail-modal-meta app-muted">
          <span className="problem-detail-modal-meta-pill">
            <b className="problem-detail-meta-label">Language:</b>{" "}
            {submission.language}
          </span>
          <span className="problem-detail-modal-meta-pill">
            <b className="problem-detail-meta-label">Submitted:</b>{" "}
            {new Date(submission.createdAt).toLocaleString("en-IN")}
          </span>
        </div>

        <div className="problem-detail-modal-editor">
          <Editor
            height="100%"
            theme={isDark ? "vs-dark" : "vs-light"}
            language={submission.language.toLowerCase()}
            value={submission.code}
            options={{
              readOnly: true,
              minimap: { enabled: false },
              fontSize: 14,
              scrollBeyondLastLine: false,
              wordWrap: "on",
            }}
          />
        </div>
      </div>
    </div>
  );
}

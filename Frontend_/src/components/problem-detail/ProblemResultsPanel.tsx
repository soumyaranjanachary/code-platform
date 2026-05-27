import { Sparkles } from "lucide-react";
import type { RunResult, SolutionAnalysis } from "../../types";
import AnalysisCard from "./AnalysisCard";

type ProblemResultsPanelProps = {
  error: string | null;
  isRunning: boolean;
  isSubmitting: boolean;
  isAnalyzing: boolean;
  results: RunResult[];
  analysis: SolutionAnalysis | null;
  isAdmin: boolean;
  showCustomInput: boolean;
  customInput: string;
  customOutput: string;
  isCustomRunning: boolean;
  onCustomInputChange: (value: string) => void;
  onRunCustomInput: () => void;
};

export default function ProblemResultsPanel({
  error,
  isRunning,
  isSubmitting,
  isAnalyzing,
  results,
  analysis,
  isAdmin,
  showCustomInput,
  customInput,
  customOutput,
  isCustomRunning,
  onCustomInputChange,
  onRunCustomInput,
}: ProblemResultsPanelProps) {
  const aggregateResult =
    results.length === 1 && typeof results[0].totalTests === "number"
      ? results[0]
      : null;
  const passedCount =
    aggregateResult?.totalPassed ??
    results.filter((result) => result.passed).length;
  const totalCount = aggregateResult?.totalTests ?? results.length;

  return (
    <>
      {showCustomInput && (
        <section className="app-card p-5">
          <div className="problem-detail-custom-panel-header">
            <div>
              <h3 className="text-lg font-bold">Custom Input</h3>
              <p className="text-sm app-muted">
                Enter your own input and run the current code against it.
              </p>
            </div>

            <button
              onClick={onRunCustomInput}
              className="app-button app-button-success"
              disabled={isCustomRunning}
            >
              {isCustomRunning ? "Running..." : "Run Custom Input"}
            </button>
          </div>

          <div className="problem-detail-custom-grid">
            <label className="problem-detail-custom-block">
              <span className="problem-detail-custom-label">Input</span>
              <textarea
                value={customInput}
                onChange={(event) => onCustomInputChange(event.target.value)}
                className="problem-detail-custom-textarea"
                placeholder="Type custom input here"
              />
            </label>

            <div className="problem-detail-custom-block">
              <span className="problem-detail-custom-label">Output</span>
              <pre className="problem-detail-custom-output">
                {customOutput || "Output will appear here."}
              </pre>
            </div>
          </div>
        </section>
      )}

      {(error || isRunning || isSubmitting || isAnalyzing) && (
        <div className="space-y-3">
          {error && (
            <div className="rounded-[22px] border border-red-400/40 bg-[var(--danger-soft)] p-4 whitespace-pre-wrap text-sm">
              {error}
            </div>
          )}
          {isRunning && (
            <p className="text-sm text-amber-500">Running test cases...</p>
          )}
          {isSubmitting && (
            <p className="text-sm text-[var(--accent)]">
              Submitting solution...
            </p>
          )}
          {isAnalyzing && (
            <p className="text-sm text-fuchsia-500">
              Generating AI analysis...
            </p>
          )}
        </div>
      )}

      {results.length > 0 && (
        <section className="app-card mt-4 p-5">
          <p className="text-lg font-bold">
            {passedCount}/{totalCount} Passed
          </p>

          <div className="mt-4 space-y-4">
            {results.map((result, index) => (
              <div
                key={index}
                className={`rounded-[22px] border p-4 ${
                  result.passed
                    ? "border-green-500/35 bg-[var(--success-soft)]"
                    : "border-red-500/35 bg-[var(--danger-soft)]"
                }`}
              >
                <p className="font-semibold">
                  {result.title || `Example ${index + 1}`}{" "}
                  <span
                    className={result.passed ? "text-green-500" : "text-red-500"}
                  >
                    {result.passed ? "Passed" : "Failed"}
                  </span>
                </p>
                <div className="mt-3 space-y-2 text-sm">
                  <p>
                    <b>Input:</b>
                    <br />
                    {result.input || "Full hidden test set"}
                  </p>
                  <p>
                    <b>Expected:</b>
                    <br />
                    {result.expected || "Accepted"}
                  </p>
                  <p>
                    <b>Your Output:</b>
                    <br />
                    <span
                      className={result.passed ? "text-green-600" : "text-red-600"}
                    >
                      {result.output}
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {analysis && (
        <section className="app-card mt-4 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-fuchsia-500/15 text-fuchsia-500">
              <Sparkles size={18} />
            </div>
            <div>
              <h3 className="text-xl font-black">AI Solution Analysis</h3>
              <p className="text-sm app-muted">
                Quick feedback on complexity, approach, and improvements.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            <AnalysisCard label="Time Complexity" value={analysis.timeComplexity} />
            <AnalysisCard
              label="Space Complexity"
              value={analysis.spaceComplexity}
            />
            <AnalysisCard label="Algorithm Used" value={analysis.algorithm} />
            <AnalysisCard label="Improvements" value={analysis.improvements} />
          </div>
        </section>
      )}

      {!error &&
        results.length === 0 &&
        !analysis &&
        !isRunning &&
        !isSubmitting &&
        !isAnalyzing &&
        (isAdmin ? (
          <p className="mt-4 text-sm text-amber-500">
            Admin submissions are not saved.
          </p>
        ) : (
          <div className="app-card mt-4 p-6 text-center">
            <p className="text-lg font-semibold">Run or submit to see results.</p>
            <p className="mt-2 app-muted">
              Your sample output, verdicts, and analysis will appear here.
            </p>
          </div>
        ))}
    </>
  );
}

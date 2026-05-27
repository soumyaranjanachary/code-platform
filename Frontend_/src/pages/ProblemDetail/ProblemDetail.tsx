import { useParams, useSearchParams } from "react-router-dom";
import ProblemDescriptionTab from "../../components/problem-detail/ProblemDescriptionTab";
import ProblemEditorPanel from "../../components/problem-detail/ProblemEditorPanel";
import ProblemResultsPanel from "../../components/problem-detail/ProblemResultsPanel";
import ProblemSubmissionsTab from "../../components/problem-detail/ProblemSubmissionsTab";
import SubmissionCodeModal from "../../components/problem-detail/SubmissionCodeModal";
import TimerFinishedModal from "../../components/problem-detail/TimerFinishedModal";
import { useProblemDetail } from "../../hooks/useProblemDetail";
import { useTheme } from "../../theme";
import "./ProblemDetail.css";

export default function ProblemDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const contestIdValue = searchParams.get("contestId");
  const contestId = contestIdValue ? Number(contestIdValue) : undefined;
  const { isDark } = useTheme();
  const {
    isAdmin,
    problem,
    code,
    language,
    history,
    error,
    selectedSubmission,
    activeTab,
    mode,
    isTimerRunning,
    time,
    showTimerPopup,
    results,
    isRunning,
    isSubmitting,
    isAnalyzing,
    showAnalysisButton,
    analysis,
    leftWidth,
    topHeight,
    showCustomInput,
    customInput,
    customOutput,
    isCustomRunning,
    setSelectedSubmission,
    setActiveTab,
    setShowTimerPopup,
    setShowCustomInput,
    setCustomInput,
    startHorizontalDrag,
    startVerticalDrag,
    handleRun,
    handleSubmit,
    handleAnalyze,
    handleCustomRun,
    handleLanguageChange,
    handleCodeChange,
    handleModeChange,
    handleResetCode,
    resetTimer,
    formatTime,
    toggleTimer,
  } = useProblemDetail(id, contestId);

  if (!problem) {
    return <p className="p-6 text-lg">Loading...</p>;
  }

  return (
    <div className="glass-panel problem-detail-shell">
      <div className="problem-detail-layout">
        <div
          style={{ width: `${leftWidth}%` }}
          className="scroll-panel problem-detail-left"
        >
          {contestId && (
            <div className="problem-detail-contest-banner">
              <span className="app-pill">Contest Mode</span>
            </div>
          )}

          <div className="problem-detail-tabs">
            <div className="problem-detail-tab-row">
              <button
                onClick={() => setActiveTab("description")}
                className={`app-tab ${activeTab === "description" ? "active" : ""}`}
              >
                Description
              </button>
              <button
                onClick={() => setActiveTab("submissions")}
                className={`app-tab ${activeTab === "submissions" ? "active" : ""}`}
              >
                Submissions
              </button>
            </div>
          </div>

          <div className="space-y-6 p-6">
            {activeTab === "description" && (
              <ProblemDescriptionTab problem={problem} />
            )}

            {activeTab === "submissions" && (
              <ProblemSubmissionsTab
                history={history}
                isAdmin={isAdmin}
                onSelectSubmission={setSelectedSubmission}
              />
            )}
          </div>
        </div>

        <div
          className="gutter problem-detail-divider-vertical"
          onMouseDown={startHorizontalDrag}
        />

        <div
          id="problem-right-panel"
          style={{ width: `${100 - leftWidth}%` }}
          className="problem-detail-right"
        >
          <div
            style={{ height: `${topHeight}%` }}
            className="problem-detail-editor-panel"
          >
            <ProblemEditorPanel
              code={code}
              language={language}
              isDark={isDark}
              mode={mode}
              time={time}
              isTimerRunning={isTimerRunning}
              isRunning={isRunning}
              isSubmitting={isSubmitting}
              isAnalyzing={isAnalyzing}
              showAnalysisButton={showAnalysisButton}
              showCustomInput={showCustomInput}
              onCodeChange={handleCodeChange}
              onLanguageChange={handleLanguageChange}
              onModeChange={handleModeChange}
              onToggleTimer={toggleTimer}
              onResetTimer={resetTimer}
              onToggleCustomInput={() =>
                setShowCustomInput((currentValue) => !currentValue)
              }
              onResetCode={handleResetCode}
              onRun={handleRun}
              onSubmit={handleSubmit}
              onAnalyze={handleAnalyze}
              formatTime={formatTime}
            />
          </div>

          <div
            className="gutter problem-detail-divider-horizontal"
            onMouseDown={startVerticalDrag}
          />

          <div className="scroll-panel problem-detail-results">
            <ProblemResultsPanel
              error={error}
              isRunning={isRunning}
              isSubmitting={isSubmitting}
              isAnalyzing={isAnalyzing}
              results={results}
              analysis={analysis}
              isAdmin={isAdmin}
              showCustomInput={showCustomInput}
              customInput={customInput}
              customOutput={customOutput}
              isCustomRunning={isCustomRunning}
              onCustomInputChange={setCustomInput}
              onRunCustomInput={handleCustomRun}
            />
          </div>
        </div>
      </div>

      {selectedSubmission && (
        <SubmissionCodeModal
          submission={selectedSubmission}
          isDark={isDark}
          onClose={() => setSelectedSubmission(null)}
        />
      )}

      {showTimerPopup && (
        <TimerFinishedModal onClose={() => setShowTimerPopup(false)} />
      )}
    </div>
  );
}

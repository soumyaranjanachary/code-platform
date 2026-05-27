import Editor from "@monaco-editor/react";
import { Pause, Play, RotateCcw, Sparkles, Undo2, Upload } from "lucide-react";

type ProblemEditorPanelProps = {
  code: string;
  language: string;
  isDark: boolean;
  mode: "timer" | "stopwatch";
  time: number;
  isTimerRunning: boolean;
  isRunning: boolean;
  isSubmitting: boolean;
  isAnalyzing: boolean;
  showAnalysisButton: boolean;
  showCustomInput: boolean;
  onCodeChange: (value: string) => void;
  onLanguageChange: (value: string) => void;
  onModeChange: (value: "timer" | "stopwatch") => void;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onToggleCustomInput: () => void;
  onResetCode: () => void;
  onRun: () => void;
  onSubmit: () => void;
  onAnalyze: () => void;
  formatTime: (value: number) => string;
};

export default function ProblemEditorPanel({
  code,
  language,
  isDark,
  mode,
  time,
  isTimerRunning,
  isRunning,
  isSubmitting,
  isAnalyzing,
  showAnalysisButton,
  showCustomInput,
  onCodeChange,
  onLanguageChange,
  onModeChange,
  onToggleTimer,
  onResetTimer,
  onToggleCustomInput,
  onResetCode,
  onRun,
  onSubmit,
  onAnalyze,
  formatTime,
}: ProblemEditorPanelProps) {
  return (
    <>
      <div className="problem-detail-toolbar">
        <div className="problem-detail-toolbar-group">
          <select
            value={language}
            onChange={(event) => onLanguageChange(event.target.value)}
            className="app-select problem-detail-language"
          >
            <option value="java">Java</option>
            <option value="python">Python</option>
          </select>

          <div className="problem-detail-mode-switch">
            <button
              onClick={() => onModeChange("timer")}
              className={`problem-detail-mode-button ${mode === "timer" ? "active" : ""}`}
            >
              Timer
            </button>
            <button
              onClick={() => onModeChange("stopwatch")}
              className={`problem-detail-mode-button ${mode === "stopwatch" ? "active" : ""}`}
            >
              Stopwatch
            </button>
          </div>

          <div className="problem-detail-timer-box">
            <button
              onClick={onToggleTimer}
              className="problem-detail-timer-action"
              title={isTimerRunning ? "Pause" : "Start"}
            >
              {isTimerRunning ? <Pause size={16} /> : <Play size={16} />}
            </button>

            <span
              className={`min-w-[48px] text-center font-mono text-sm font-semibold ${
                time < 60 ? "text-red-500" : "text-[var(--accent)]"
              }`}
            >
              {formatTime(time)}
            </span>

            <button
              onClick={onResetTimer}
              className="problem-detail-reset-icon"
              title="Reset"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </div>

        <div className="problem-detail-toolbar-actions">
          <button
            onClick={onToggleCustomInput}
            className={`app-button problem-detail-custom-input-button ${
              showCustomInput ? "active" : ""
            }`}
            title="Custom input"
            aria-label="Custom input"
          >
            Input
          </button>
          <button
            onClick={onResetCode}
            className="app-button app-button-secondary problem-detail-icon-action"
            title="Reset code"
            aria-label="Reset code"
          >
            <Undo2 size={24} />
          </button>
          <button
            onClick={onRun}
            className="app-button app-button-success problem-detail-icon-action"
            disabled={isRunning}
            title="Run code"
            aria-label="Run code"
          >
            <Play size={24} />
          </button>
          <button
            onClick={onSubmit}
            className="app-button app-button-primary problem-detail-icon-action"
            disabled={isSubmitting}
            title="Submit code"
            aria-label="Submit code"
          >
            <Upload size={24} />
          </button>

          {showAnalysisButton && (
            <button
              onClick={onAnalyze}
              className="app-button problem-detail-analysis-button"
              disabled={isAnalyzing}
              title="AI analysis"
              aria-label="AI analysis"
            >
              <Sparkles size={16} />
              AI
            </button>
          )}
        </div>
      </div>

      <div className="problem-detail-editor-frame">
        <Editor
          height="100%"
          language={language === "java" ? "java" : "python"}
          value={code}
          onChange={(value) => onCodeChange(value || "")}
          theme={isDark ? "vs-dark" : "vs-light"}
          options={{
            automaticLayout: true,
            autoClosingBrackets: "always",
            autoClosingQuotes: "always",
            formatOnPaste: true,
            formatOnType: true,
            minimap: { enabled: false },
            fontSize: 14,
            wordWrap: "on",
          }}
        />
      </div>
    </>
  );
}

import { useEffect, useMemo, useState } from "react";
import {
  analyzeSolution,
  getContestSubmissionHistory,
  getProblemById,
  getSubmissionHistory,
  runCode,
  submitContestCode,
  submitCode,
} from "../api";
import type { Problem, RunResult, SolutionAnalysis, SubmissionHistoryItem } from "../types";
import { getCurrentUserId, isAdminUser } from "../session";

const getStarterCode = (problem: Problem, language: string) =>
  language === "java"
    ? problem.starterCodeJava || ""
    : problem.starterCodePython || "";

const getTimerDuration = (difficulty?: string) => {
  if (difficulty === "Easy") {
    return 15 * 60;
  }

  if (difficulty === "Medium") {
    return 30 * 60;
  }

  return 45 * 60;
};

const normalizeOutput = (value: string) => value.replace(/\s+/g, " ").trim();

const getErrorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

export function useProblemDetail(
  problemId: string | undefined,
  contestId?: number,
) {
  const isAdmin = isAdminUser();
  const [problem, setProblem] = useState<Problem | null>(null);
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("java");
  const [history, setHistory] = useState<SubmissionHistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedSubmission, setSelectedSubmission] =
    useState<SubmissionHistoryItem | null>(null);
  const [activeTab, setActiveTab] = useState<"description" | "submissions">(
    "description",
  );
  const [mode, setMode] = useState<"timer" | "stopwatch">("timer");
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [time, setTime] = useState(0);
  const [showTimerPopup, setShowTimerPopup] = useState(false);
  const [results, setResults] = useState<RunResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showAnalysisButton, setShowAnalysisButton] = useState(false);
  const [analysis, setAnalysis] = useState<SolutionAnalysis | null>(null);
  const [leftWidth, setLeftWidth] = useState(47);
  const [topHeight, setTopHeight] = useState(72);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customInput, setCustomInput] = useState("");
  const [customOutput, setCustomOutput] = useState("");
  const [isCustomRunning, setIsCustomRunning] = useState(false);

  useEffect(() => {
    const loadProblem = async () => {
      if (!problemId) {
        return;
      }

      const data = await getProblemById(problemId);
      setProblem(data);
      setCode(getStarterCode(data, language));
      setAnalysis(null);
      setShowAnalysisButton(false);
    };

    loadProblem();
  }, [problemId, language]);

  useEffect(() => {
    const loadSubmissionHistory = async () => {
      try {
        const userId = getCurrentUserId();

        if (!problemId || !userId) {
          setHistory([]);
          return;
        }

        const data = contestId
          ? await getContestSubmissionHistory(contestId, Number(problemId), userId)
          : await getSubmissionHistory(Number(problemId), userId);
        setHistory(data);
      } catch (fetchError) {
        console.error(fetchError);
      }
    };

    loadSubmissionHistory();
  }, [contestId, problemId]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;

    if (isTimerRunning) {
      interval = setInterval(() => {
        setTime((previousTime) => {
          if (mode === "timer" && previousTime <= 0) {
            setIsTimerRunning(false);
            return 0;
          }

          if (mode === "timer" && previousTime === 1) {
            setIsTimerRunning(false);
            setShowTimerPopup(true);
            return 0;
          }

          if (mode === "timer") {
            return previousTime - 1;
          }

          return previousTime + 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isTimerRunning, mode]);

  useEffect(() => {
    if (!problem) {
      return;
    }

    setTime(mode === "stopwatch" ? 0 : getTimerDuration(problem.difficulty));
  }, [mode, problem]);

  const refreshSubmissionHistory = async () => {
    try {
      const userId = getCurrentUserId();

      if (!problemId || !userId) {
        return;
      }

      const data = contestId
        ? await getContestSubmissionHistory(contestId, Number(problemId), userId)
        : await getSubmissionHistory(Number(problemId), userId);
      setHistory(data);
    } catch (fetchError) {
      console.error(fetchError);
    }
  };

  const handleRun = async () => {
    try {
      if (!problem?.testCases) {
        return;
      }

      setIsRunning(true);
      setResults([]);
      setError(null);
      setAnalysis(null);

      const sampleTests = problem.testCases.filter((testCase) => testCase.sample);
      const testsToRun =
        sampleTests.length > 0 ? sampleTests : problem.testCases;
      const firstRun = await runCode(code, testsToRun[0].input, language);

      if (firstRun.type !== "success") {
        setError(
          `Error: ${firstRun.type.replace("_", " ").toUpperCase()}\n${firstRun.output}`,
        );
        return;
      }

      const nextResults: RunResult[] = [];

      for (const testCase of testsToRun) {
        const result = await runCode(code, testCase.input, language);
        const output = normalizeOutput(result.output || "");
        const expected = normalizeOutput(testCase.expectedOutput);

        nextResults.push({
          input: testCase.input,
          expected,
          output: result.output || "",
          passed: output === expected,
        });
      }

      setResults(nextResults);
    } catch (runError) {
      setError(getErrorMessage(runError, "Error running code"));
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      setError(null);
      setResults([]);
      setAnalysis(null);
      setShowAnalysisButton(false);

      const result = contestId
        ? await submitContestCode(contestId, Number(problemId), code, language)
        : await submitCode(Number(problemId), code, language);

      if (result.status !== "Accepted") {
        setError(
          `Status: ${result.status}\n\nInput:\n${result.input}\n\nExpected:\n${result.expected}\n\nYour Output:\n${result.got}`,
        );

        await refreshSubmissionHistory();
        return;
      }

      setShowAnalysisButton(!contestId);
      setResults([
        {
          input: "",
          expected: "",
          output: `Accepted (${result.passed}/${result.total})`,
          passed: true,
          totalPassed: result.passed,
          totalTests: result.total,
          title: "Submission Result",
        },
      ]);

      await refreshSubmissionHistory();
    } catch (submitError) {
      setError(getErrorMessage(submitError, "Error submitting code"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAnalyze = async () => {
    try {
      setIsAnalyzing(true);
      setError(null);
      const result = await analyzeSolution(Number(problemId), code, language);
      setAnalysis(result);
    } catch (analysisError) {
      setError(getErrorMessage(analysisError, "Error generating analysis"));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCustomRun = async () => {
    try {
      setIsCustomRunning(true);
      setError(null);
      setAnalysis(null);
      setShowAnalysisButton(false);
      setCustomOutput("");

      const result = await runCode(code, customInput, language);

      if (result.type !== "success") {
        setError(
          `Error: ${result.type.replace("_", " ").toUpperCase()}\n${result.output}`,
        );
        return;
      }

      setCustomOutput(result.output || "No output");
    } catch (customRunError) {
      setError(getErrorMessage(customRunError, "Error running custom input"));
    } finally {
      setIsCustomRunning(false);
    }
  };

  const handleLanguageChange = (nextLanguage: string) => {
    if (!problem) {
      setLanguage(nextLanguage);
      return;
    }

    setLanguage(nextLanguage);
    setAnalysis(null);
    setShowAnalysisButton(false);
    setCode(getStarterCode(problem, nextLanguage));
  };

  const handleCodeChange = (nextCode: string) => {
    setCode(nextCode);
    setAnalysis(null);
    setShowAnalysisButton(false);
  };

  const handleModeChange = (nextMode: "timer" | "stopwatch") => {
    setMode(nextMode);
    setIsTimerRunning(false);
    setShowTimerPopup(false);
    if (nextMode === "stopwatch") {
      setTime(0);
    }
  };

  const resetTimer = () => {
    setIsTimerRunning(false);
    setShowTimerPopup(false);
    setTime(mode === "stopwatch" ? 0 : getTimerDuration(problem?.difficulty));
  };

  const handleResetCode = () => {
    if (!problem) {
      return;
    }

    setAnalysis(null);
    setShowAnalysisButton(false);
    setCode(getStarterCode(problem, language));
  };

  const startHorizontalDrag = () => {
    const move = (event: MouseEvent) => {
      const minLeftPanelWidth = 520;
      const minRightPanelWidth = 560;
      const maxLeftPx = window.innerWidth - minRightPanelWidth;
      const boundedX = Math.min(
        Math.max(event.clientX, minLeftPanelWidth),
        maxLeftPx,
      );
      const newWidth = (boundedX / window.innerWidth) * 100;

      setLeftWidth(newWidth);
    };

    const up = () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
    };

    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
  };

  const startVerticalDrag = () => {
    const move = (event: MouseEvent) => {
      const container = document.getElementById("problem-right-panel");

      if (!container) {
        return;
      }

      const rect = container.getBoundingClientRect();
      const newHeight = ((event.clientY - rect.top) / rect.height) * 100;

      if (newHeight > 20 && newHeight < 82) {
        setTopHeight(newHeight);
      }
    };

    const up = () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
    };

    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
  };

  const formatTime = (value: number) => {
    const minutes = Math.floor(value / 60)
      .toString()
      .padStart(2, "0");
    const seconds = (value % 60).toString().padStart(2, "0");
    return `${minutes}:${seconds}`;
  };

  const aggregateResult = useMemo(
    () =>
      results.length === 1 && typeof results[0].totalTests === "number"
        ? results[0]
        : null,
    [results],
  );

  return {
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
    aggregateResult,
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
    toggleTimer: () => setIsTimerRunning((currentValue) => !currentValue),
  };
}

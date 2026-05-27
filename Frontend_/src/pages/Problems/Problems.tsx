import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Search, Shield } from "lucide-react";
import { getProblems, getSubmissionHistory } from "../../api";
import type { Problem, SubmissionHistoryItem } from "../../types";
import { getCurrentUserId, isAdminUser } from "../../session";
import "./Problems.css";

export default function Problems() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [searchText, setSearchText] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [status, setStatus] = useState("");
  const [userSubmissions, setUserSubmissions] = useState<
    Record<number, SubmissionHistoryItem[]>
  >({});
  const [currentPage, setCurrentPage] = useState(1);

  const problemsPerPage = 6;
  const navigate = useNavigate();
  const isAdmin = isAdminUser();

  // Load the full problem list once.
  useEffect(() => {
    getProblems().then(setProblems);
  }, []);

  // Load submission history per problem so the list can show solved / attempted / todo.
  useEffect(() => {
    const userId = getCurrentUserId();

    if (!userId || problems.length === 0) {
      return;
    }

    Promise.all(
      problems.map((problem) =>
        getSubmissionHistory(problem.id, userId).then((submissions) => ({
          problemId: problem.id,
          submissions,
        })),
      ),
    ).then((data) => {
      const submissionsMap: Record<number, SubmissionHistoryItem[]> = {};

      data.forEach((item) => {
        submissionsMap[item.problemId] = item.submissions;
      });

      setUserSubmissions(submissionsMap);
    });
  }, [problems]);

  // Go back to page 1 whenever filters change.
  useEffect(() => {
    setCurrentPage(1);
  }, [searchText, selectedTag, difficulty, status]);

  const allTags = useMemo(
    () => [...new Set(problems.flatMap((problem) => problem.tags.map((tag) => tag.name)))],
    [problems],
  );

  const filteredProblems = useMemo(() => {
    const searchValue = searchText.toLowerCase();

    return problems.filter((problem) => {
      if (!problem.title.toLowerCase().includes(searchValue)) {
        return false;
      }

      if (difficulty && problem.difficulty !== difficulty) {
        return false;
      }

      if (selectedTag && !problem.tags.some((tag) => tag.name === selectedTag)) {
        return false;
      }

      if (!status) {
        return true;
      }

      const submissions = userSubmissions[problem.id] || [];
      const hasAccepted = submissions.some((submission) => submission.status === "Accepted");
      const hasTried = submissions.length > 0;

      if (status === "Solved") {
        return hasAccepted;
      }

      if (status === "Attempted") {
        return hasTried && !hasAccepted;
      }

      if (status === "Todo") {
        return !hasTried;
      }

      return true;
    });
  }, [difficulty, problems, searchText, selectedTag, status, userSubmissions]);

  const totalPages = Math.max(1, Math.ceil(filteredProblems.length / problemsPerPage));
  const paginatedProblems = filteredProblems.slice(
    (currentPage - 1) * problemsPerPage,
    currentPage * problemsPerPage,
  );

  const getDifficultyClass = (value: string) => {
    if (value === "Easy") {
      return "bg-[var(--success-soft)] text-green-600";
    }

    if (value === "Medium") {
      return "bg-[var(--warning-soft)] text-amber-600";
    }

    return "bg-[var(--danger-soft)] text-red-600";
  };

  return (
    <div className="problems-page">
      <section className="app-card problems-toolbar">
        <div className="problems-toolbar-row">
          <label className="problems-search">
            <span className="problems-search-icon">
              <Search size={18} />
            </span>
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search problems"
              className="problems-search-input"
            />
          </label>

          <select
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
            className="app-select"
          >
            <option value="">All Tags</option>
            {allTags.map((tag) => (
              <option key={tag}>{tag}</option>
            ))}
          </select>

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="app-select"
          >
            <option value="">All Difficulty</option>
            <option>Easy</option>
            <option>Medium</option>
            <option>Hard</option>
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="app-select"
          >
            <option value="">All Status</option>
            <option>Todo</option>
            <option>Attempted</option>
            <option>Solved</option>
          </select>

          {isAdmin && (
            <button
              onClick={() => navigate("/admin")}
              className="app-button app-button-primary problems-admin-button"
            >
              <Shield size={16} />
              Admin
            </button>
          )}
        </div>
      </section>

      <section className="problems-list-section">
        <h2 className="problems-section-title">Problems</h2>

        {paginatedProblems.length === 0 ? (
          <div className="app-card p-8 text-center">
            <p className="text-xl font-semibold">No problems found</p>
            <p className="mt-2 app-muted">Try changing the filters to widen the list.</p>
          </div>
        ) : (
          <div className="problems-grid">
            {paginatedProblems.map((problem) => {
              const submissions = userSubmissions[problem.id] || [];
              const hasAccepted = submissions.some(
                (submission) => submission.status === "Accepted",
              );
              const hasTried = submissions.length > 0;

              return (
                <button
                  key={problem.id}
                  onClick={() => navigate(`/problems/${problem.id}`)}
                  className="app-card group problems-card"
                >
                  <div className="problems-card-header">
                    <div>
                      <div className="problems-card-badges">
                        <span
                          className={`app-pill ${
                            hasAccepted
                              ? "!bg-[var(--success-soft)] !text-green-500"
                              : hasTried
                                ? "!bg-[var(--warning-soft)] !text-amber-500"
                                : "!bg-[var(--surface-soft)] !text-[var(--muted)]"
                          }`}
                        >
                          {hasAccepted ? "Solved" : hasTried ? "Attempted" : "Todo"}
                        </span>
                        <span className={`app-pill ${getDifficultyClass(problem.difficulty)}`}>
                          {problem.difficulty}
                        </span>
                      </div>

                      <h3 className="problems-card-title">{problem.title}</h3>
                    </div>

                    <div className="problems-card-arrow">
                      <ArrowRight size={18} />
                    </div>
                  </div>

                  <div className="problems-tag-list">
                    {problem.tags.map((tag) => (
                      <span
                        key={tag.id}
                        className="rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1 text-xs font-semibold"
                      >
                        {tag.name}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <div className="problems-pagination">
        <button
          onClick={() => setCurrentPage((page) => Math.max(page - 1, 1))}
          disabled={currentPage === 1}
          className="app-button app-button-secondary"
        >
          Prev
        </button>

        {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
          <button
            key={page}
            onClick={() => setCurrentPage(page)}
            className={`app-button ${
              currentPage === page ? "app-button-primary" : "app-button-secondary"
            } !min-h-[42px] !px-4`}
          >
            {page}
          </button>
        ))}

        <button
          onClick={() => setCurrentPage((page) => Math.min(page + 1, totalPages))}
          disabled={currentPage === totalPages}
          className="app-button app-button-secondary"
        >
          Next
        </button>
      </div>
    </div>
  );
}

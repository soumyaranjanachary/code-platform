import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarRange, PencilLine, Plus, Search, Trash2 } from "lucide-react";
import { deleteProblem, getProblems } from "../../api";
import type { Problem } from "../../types";
import "./AdminDashboard.css";

export default function AdminDashboard() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [search, setSearch] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("All");

  const navigate = useNavigate();

  // Load the admin table contents once.
  useEffect(() => {
    getProblems().then(setProblems);
  }, []);

  // Remove the problem from both the backend and the local table view.
  const handleDelete = async (id: number) => {
    if (!confirm("Delete this problem?")) {
      return;
    }

    try {
      await deleteProblem(id);
      setProblems((currentProblems) => currentProblems.filter((problem) => problem.id !== id));
      alert("Deleted successfully");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to delete problem");
    }
  };

  const filteredProblems = useMemo(
    () =>
      problems.filter((problem) => {
        const matchesSearch = problem.title
          .toLowerCase()
          .includes(search.toLowerCase());
        const matchesDifficulty =
          difficultyFilter === "All" || problem.difficulty === difficultyFilter;

        return matchesSearch && matchesDifficulty;
      }),
    [difficultyFilter, problems, search],
  );

  const difficultyClass = (difficulty: string) => {
    if (difficulty === "Easy") {
      return "admin-dashboard-pill admin-dashboard-pill-easy";
    }

    if (difficulty === "Medium") {
      return "admin-dashboard-pill admin-dashboard-pill-medium";
    }

    return "admin-dashboard-pill admin-dashboard-pill-hard";
  };

  return (
    <div className="admin-dashboard-page">
      <section className="app-card admin-dashboard-filters">
        <div className="admin-dashboard-filter-bar">
          <div className="admin-dashboard-filter-grid">
            <label className="admin-dashboard-search">
              <span className="admin-dashboard-search-icon">
                <Search size={18} />
              </span>
              <input
                type="text"
                placeholder="Search problems"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="app-input admin-dashboard-search-input"
              />
            </label>

            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="app-select"
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          <button
            onClick={() => navigate("/admin/add")}
            className="app-button app-button-success admin-dashboard-add-button"
          >
            <Plus size={18} />
            Add Problem
          </button>

          <button
            onClick={() => navigate("/admin/contests")}
            className="app-button app-button-secondary admin-dashboard-add-button"
          >
            <CalendarRange size={18} />
            Schedule Contest
          </button>
        </div>
      </section>

      <section className="app-card admin-dashboard-table">
        <div className="admin-dashboard-table-header app-muted">
          <span>Title</span>
          <span>Difficulty</span>
          <span className="admin-dashboard-actions-title">Actions</span>
        </div>

        {filteredProblems.length === 0 ? (
          <p className="admin-dashboard-empty app-muted">No problems found.</p>
        ) : (
          filteredProblems.map((problem) => (
            <div key={problem.id} className="admin-dashboard-row">
              <div>
                <p className="admin-dashboard-problem-title">{problem.title}</p>
                <p className="admin-dashboard-problem-tags app-muted">
                  {problem.tags.map((tag) => tag.name).join(" • ") || "No tags"}
                </p>
              </div>

              <div>
                <span className={difficultyClass(problem.difficulty)}>
                  {problem.difficulty}
                </span>
              </div>

              <div className="admin-dashboard-row-actions">
                <button
                  onClick={() => navigate(`/admin/edit/${problem.id}`)}
                  className="app-button app-button-secondary admin-dashboard-action-button"
                >
                  <PencilLine size={16} />
                  Edit
                </button>

                <button
                  onClick={() => handleDelete(problem.id)}
                  className="app-button app-button-danger admin-dashboard-action-button"
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

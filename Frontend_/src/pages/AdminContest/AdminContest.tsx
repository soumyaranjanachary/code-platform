import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { createContest, getProblems } from "../../api";
import { isAdminUser } from "../../session";
import type { ContestPayload, Problem } from "../../types";
import "./AdminContest.css";

type ContestFormState = {
  title: string;
  description: string;
  startTime: string;
  durationMinutes: number;
  problemIds: number[];
};

const initialForm: ContestFormState = {
  title: "",
  description: "",
  startTime: "",
  durationMinutes: 90,
  problemIds: [],
};

export default function AdminContest() {
  const navigate = useNavigate();
  const [problems, setProblems] = useState<Problem[]>([]);
  const [form, setForm] = useState<ContestFormState>(initialForm);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    getProblems().then(setProblems);
  }, []);

  const selectedProblems = useMemo(
    () => problems.filter((problem) => form.problemIds.includes(problem.id)),
    [form.problemIds, problems],
  );

  if (!isAdminUser()) {
    return <Navigate to="/login" />;
  }

  const toggleProblem = (problemId: number) => {
    setForm((currentValue) => ({
      ...currentValue,
      problemIds: currentValue.problemIds.includes(problemId)
        ? currentValue.problemIds.filter((id) => id !== problemId)
        : [...currentValue.problemIds, problemId],
    }));
  };

  const handleSubmit = async () => {
    const payload: ContestPayload = {
      title: form.title,
      description: form.description,
      startTime: form.startTime,
      durationMinutes: Number(form.durationMinutes),
      problemIds: form.problemIds,
    };

    try {
      setIsSaving(true);
      await createContest(payload);
      alert("Contest scheduled successfully");
      setForm(initialForm);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to create contest");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <p className="app-kicker">Admin</p>
          <h1 className="admin-page-title">Schedule contest</h1>
        </div>

        <button
          onClick={() => navigate("/admin")}
          className="app-button app-button-secondary admin-page-back-button"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>
      </div>

      <div className="admin-contest-layout">
        <section className="app-card admin-contest-form-card">
          <h2 className="app-section-title">Contest details</h2>

          <div className="admin-contest-form-grid">
            <input
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              placeholder="Contest name"
              className="app-input"
            />

            <textarea
              value={form.description}
              onChange={(event) =>
                setForm({ ...form, description: event.target.value })
              }
              placeholder="Contest description"
              className="app-textarea admin-contest-description"
            />

            <input
              type="datetime-local"
              value={form.startTime}
              onChange={(event) =>
                setForm({ ...form, startTime: event.target.value })
              }
              className="app-input"
            />

            <input
              type="number"
              min={1}
              value={form.durationMinutes}
              onChange={(event) =>
                setForm({ ...form, durationMinutes: Number(event.target.value) })
              }
              placeholder="Duration in minutes"
              className="app-input"
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={isSaving}
            className="app-button app-button-success admin-contest-submit"
          >
            {isSaving ? "Scheduling..." : "Create Contest"}
          </button>
        </section>

        <section className="app-card admin-contest-problem-card">
          <div className="admin-contest-problem-header">
            <div>
              <h2 className="app-section-title">Select problems</h2>
              <p className="app-muted">
                Choose the problems that should appear in this contest.
              </p>
            </div>
            <span className="app-pill">{selectedProblems.length} selected</span>
          </div>

          <div className="admin-contest-problem-list">
            {problems.map((problem) => {
              const selected = form.problemIds.includes(problem.id);

              return (
                <label
                  key={problem.id}
                  className={`admin-contest-problem-item ${selected ? "selected" : ""}`}
                >
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => toggleProblem(problem.id)}
                  />

                  <div>
                    <p className="admin-contest-problem-title">{problem.title}</p>
                    <p className="app-muted">{problem.difficulty}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

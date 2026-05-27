import type { Problem } from "../../types";

type ProblemDescriptionTabProps = {
  problem: Problem;
};

export default function ProblemDescriptionTab({
  problem,
}: ProblemDescriptionTabProps) {
  const examples = problem.testCases?.filter((testCase) => testCase.sample) || [];

  return (
    <>
      <section className="app-card overflow-hidden p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="app-kicker">Problem</p>
            <h1 className="mt-3 text-2xl font-black tracking-tight">
              {problem.title}
            </h1>
          </div>

          <span
            className={`app-pill ${
              problem.difficulty === "Easy"
                ? "!bg-[var(--success-soft)] !text-green-500"
                : problem.difficulty === "Medium"
                  ? "!bg-[var(--warning-soft)] !text-amber-500"
                  : "!bg-[var(--danger-soft)] !text-red-500"
            }`}
          >
            {problem.difficulty}
          </span>
        </div>

        <p className="mt-5 whitespace-pre-line text-base leading-8 app-muted">
          {problem.description}
        </p>
      </section>

      <section className="app-card p-6">
        <h2 className="app-section-title">Examples</h2>

        {examples.length > 0 ? (
          <div className="mt-4 space-y-4">
            {examples.map((testCase, index) => (
              <div key={index} className="app-card-soft p-5">
                <p className="font-semibold">Example {index + 1}</p>
                <div className="mt-4 space-y-3 text-sm">
                  <div>
                    <p className="mb-2 font-semibold">Input</p>
                    <pre className="whitespace-pre-wrap rounded-2xl bg-[var(--surface-strong)] p-4">
                      {testCase.input}
                    </pre>
                  </div>

                  <div>
                    <p className="mb-2 font-semibold">Output</p>
                    <pre className="whitespace-pre-wrap rounded-2xl bg-[var(--surface-strong)] p-4">
                      {testCase.expectedOutput}
                    </pre>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 app-muted">No examples available.</p>
        )}
      </section>

      <section className="app-card p-6">
        <h2 className="app-section-title">Constraints</h2>
        <p className="mt-4 whitespace-pre-line leading-8 app-muted">
          {problem.constraints || "No constraints"}
        </p>
      </section>

      <section className="app-card p-6">
        <h2 className="app-section-title">Hints</h2>
        {problem.hints?.length ? (
          <ul className="mt-4 space-y-3">
            {problem.hints.map((hint, index) => (
              <li key={index} className="app-card-soft px-4 py-3">
                {hint}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 app-muted">No hints available.</p>
        )}
      </section>

      <section className="app-card p-6">
        <h2 className="app-section-title">Tags</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {problem.tags?.length ? (
            problem.tags.map((tag) => (
              <span
                key={tag.id}
                className="rounded-full border border-[var(--border)] bg-[var(--accent-soft)] px-3 py-2 text-xs font-semibold text-[var(--accent)]"
              >
                {tag.name}
              </span>
            ))
          ) : (
            <p className="app-muted">No tags available.</p>
          )}
        </div>
      </section>
    </>
  );
}

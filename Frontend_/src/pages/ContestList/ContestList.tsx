import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, CalendarDays, Clock3, Sparkles, Trophy } from "lucide-react";
import { getContests } from "../../api";
import type { ContestSummary } from "../../types";
import "./ContestList.css";

export default function ContestList() {
  const navigate = useNavigate();
  const [contests, setContests] = useState<ContestSummary[]>([]);

  useEffect(() => {
    getContests().then(setContests);
  }, []);

  const groupedContests = useMemo(
    () => ({
      live: contests.filter((contest) => contest.status === "Live"),
      upcoming: contests.filter((contest) => contest.status === "Upcoming"),
      ended: contests.filter((contest) => contest.status === "Ended"),
    }),
    [contests],
  );

  const totalProblems = useMemo(
    () => contests.reduce((sum, contest) => sum + contest.problemCount, 0),
    [contests],
  );

  return (
    <div className="contest-list-page">
      <section className="glass-panel contest-list-hero">
        <div className="contest-list-hero-copy">
          <p className="app-kicker">Contests</p>
          <h1 className="contest-list-title">Contest hub.</h1>
          <p className="contest-list-text app-muted">
            Live, upcoming, and past rounds.
          </p>
        </div>

        <div className="contest-list-hero-stats">
          <div className="contest-list-stat-card">
            <span className="contest-list-stat-icon">
              <Sparkles size={18} />
            </span>
            <div>
              <p className="contest-list-stat-value">{groupedContests.live.length}</p>
              <p className="contest-list-stat-label">Live right now</p>
            </div>
          </div>

          <div className="contest-list-stat-card">
            <span className="contest-list-stat-icon">
              <CalendarDays size={18} />
            </span>
            <div>
              <p className="contest-list-stat-value">{groupedContests.upcoming.length}</p>
              <p className="contest-list-stat-label">Coming up</p>
            </div>
          </div>

          <div className="contest-list-stat-card">
            <span className="contest-list-stat-icon">
              <Trophy size={18} />
            </span>
            <div>
              <p className="contest-list-stat-value">{totalProblems}</p>
              <p className="contest-list-stat-label">Problems across rounds</p>
            </div>
          </div>
        </div>
      </section>

      <ContestSection
        title="Live Now"
        subtitle="Active rounds."
        contests={groupedContests.live}
        emptyText="No live contests at the moment."
        actionLabel="Join Contest"
        onOpen={(contestId) => navigate(`/contests/${contestId}`)}
      />

      <ContestSection
        title="Upcoming"
        subtitle="Next rounds."
        contests={groupedContests.upcoming}
        emptyText="No upcoming contests have been scheduled yet."
        actionLabel="View Details"
        onOpen={(contestId) => navigate(`/contests/${contestId}`)}
      />

      <ContestSection
        title="Ended"
        subtitle="Finished rounds."
        contests={groupedContests.ended}
        emptyText="No past contests yet."
        actionLabel="Open Contest"
        onOpen={(contestId) => navigate(`/contests/${contestId}`)}
      />
    </div>
  );
}

type ContestSectionProps = {
  title: string;
  subtitle: string;
  contests: ContestSummary[];
  emptyText: string;
  actionLabel: string;
  onOpen: (contestId: number) => void;
};

function ContestSection({
  title,
  subtitle,
  contests,
  emptyText,
  actionLabel,
  onOpen,
}: ContestSectionProps) {
  return (
    <section className="contest-list-section">
      <div className="contest-list-section-header">
        <div>
          <h2 className="app-section-title">{title}</h2>
          <p className="app-muted">{subtitle}</p>
        </div>
      </div>

      {contests.length === 0 ? (
        <div className="app-card contest-list-empty">
          <span className="contest-list-empty-icon">
            <Clock3 size={18} />
          </span>
          <div>
            <p className="contest-list-empty-title">{title}</p>
            <p className="app-muted">{emptyText}</p>
          </div>
        </div>
      ) : (
        <div className="contest-list-grid">
          {contests.map((contest) => (
            <button
              key={contest.id}
              onClick={() => onOpen(contest.id)}
              className="app-card contest-list-card"
            >
              <div className="contest-list-card-top">
                <span className={`contest-status-pill ${contest.status.toLowerCase()}`}>
                  {contest.status}
                </span>
                <span className="contest-list-problem-count">{contest.problemCount} problems</span>
              </div>

              <h3 className="contest-list-card-title">{contest.title}</h3>
              <p className="contest-list-card-text app-muted">
                {contest.description || "No description provided."}
              </p>

              <div className="contest-list-meta">
                <span>{formatContestDate(contest.startTime)}</span>
                <span>{formatDuration(contest.durationMinutes)}</span>
              </div>

              <div className="contest-list-card-action">
                <span>{actionLabel}</span>
                <ArrowRight size={16} />
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function formatContestDate(value: string) {
  return new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDuration(minutes: number) {
  if (minutes < 60) {
    return `${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (remainingMinutes === 0) {
    return `${hours} hr`;
  }

  return `${hours} hr ${remainingMinutes} min`;
}

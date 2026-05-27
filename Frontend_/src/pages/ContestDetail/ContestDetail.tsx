import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ContestLeaderboard from "../../components/ContestLeaderboard";
import ContestTimer from "../../components/ContestTimer";
import {
  getContestById,
  getContestLeaderboard,
  getContestSubmissionHistory,
} from "../../api";
import { getCurrentUserId } from "../../session";
import type { Contest, LeaderboardEntry, SubmissionHistoryItem } from "../../types";
import "./ContestDetail.css";

export default function ContestDetail() {
  const { id } = useParams();
  const [contest, setContest] = useState<Contest | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [userSubmissions, setUserSubmissions] = useState<
    Record<number, SubmissionHistoryItem[]>
  >({});

  useEffect(() => {
    if (!id) {
      return;
    }

    getContestById(id).then(setContest);
  }, [id]);

  useEffect(() => {
    if (!contest) {
      return;
    }

    const userId = getCurrentUserId();

    if (!userId || contest.problems.length === 0) {
      setUserSubmissions({});
      return;
    }

    Promise.all(
      contest.problems.map((problem) =>
        getContestSubmissionHistory(contest.id, problem.id, userId).then((submissions) => ({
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
  }, [contest]);

  useEffect(() => {
    if (!id) {
      return;
    }

    const numericContestId = Number(id);
    const loadLeaderboard = () => {
      getContestLeaderboard(numericContestId).then(setLeaderboard);
    };

    loadLeaderboard();

    const intervalId = window.setInterval(loadLeaderboard, 15000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [id]);

  if (!contest) {
    return <p className="p-6 text-lg">Loading contest...</p>;
  }

  const canJoin = contest.status === "Live";

  return (
    <div className="contest-detail-page">
      <section className="glass-panel contest-detail-hero">
        <div className="contest-detail-hero-copy">
          <span className={`contest-status-pill ${contest.status.toLowerCase()}`}>
            {contest.status}
          </span>
          <h1 className="contest-detail-title">{contest.title}</h1>
          <p className="contest-detail-text app-muted">
            {contest.description || "No contest description available."}
          </p>
        </div>

        <div className="contest-detail-hero-side">
          <ContestTimer
            startTime={contest.startTime}
            endTime={contest.endTime}
            status={contest.status}
          />

          <div className="contest-detail-meta app-card-soft">
            <p>
              <strong>Starts:</strong> {new Date(contest.startTime).toLocaleString("en-IN")}
            </p>
            <p>
              <strong>Ends:</strong> {new Date(contest.endTime).toLocaleString("en-IN")}
            </p>
            <p>
              <strong>Duration:</strong> {contest.durationMinutes} minutes
            </p>
          </div>
        </div>
      </section>

      <section className="app-card contest-detail-problems">
        <div className="contest-detail-problem-header">
          <div>
            <p className="app-kicker">Problems</p>
            <h2 className="app-section-title">Contest set</h2>
          </div>

          <span className="app-pill">{contest.problems.length} selected</span>
        </div>

        <div className="contest-detail-problem-list">
          {contest.problems.map((problem, index) => {
            const submissions = userSubmissions[problem.id] || [];
            const hasAccepted = submissions.some((submission) => submission.status === "Accepted");

            return (
              <div key={problem.id} className="contest-detail-problem-item">
                <div>
                  <p className="contest-detail-problem-index">Problem {index + 1}</p>
                  <h3 className="contest-detail-problem-title">{problem.title}</h3>
                </div>

                <div className="contest-detail-problem-actions">
                  {canJoin ? (
                    <Link
                      to={`/problems/${problem.id}?contestId=${contest.id}`}
                      className={`app-button ${
                        hasAccepted ? "app-button-secondary contest-detail-solved-button" : "app-button-success"
                      }`}
                    >
                      {hasAccepted ? "Solved" : "Solve Now"}
                    </Link>
                  ) : (
                    <span className="app-muted">
                      {contest.status === "Upcoming"
                        ? "Available when contest goes live"
                        : "Contest ended"}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <ContestLeaderboard entries={leaderboard} />
    </div>
  );
}

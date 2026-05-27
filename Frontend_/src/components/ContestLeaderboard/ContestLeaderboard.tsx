import type { LeaderboardEntry } from "../../types";
import "./ContestLeaderboard.css";

type ContestLeaderboardProps = {
  entries: LeaderboardEntry[];
};

export default function ContestLeaderboard({
  entries,
}: ContestLeaderboardProps) {
  return (
    <section className="app-card contest-leaderboard-card">
      <div className="contest-leaderboard-header">
        <div>
          <p className="app-kicker">Leaderboard</p>
          <h2 className="app-section-title">Contest standings</h2>
        </div>
      </div>

      {entries.length === 0 ? (
        <p className="contest-leaderboard-empty app-muted">
          Leaderboard will appear after contest submissions are wired in Phase 2.
        </p>
      ) : (
        <div className="contest-leaderboard-table">
          <div className="contest-leaderboard-row contest-leaderboard-row-head app-muted">
            <span>Rank</span>
            <span>User</span>
            <span>Solved</span>
            <span>Penalty</span>
          </div>

          {entries.map((entry) => (
            <div
              key={`${entry.rank}-${entry.userId}`}
              className="contest-leaderboard-row"
            >
              <span>{entry.rank}</span>
              <span>{entry.username}</span>
              <span>{entry.solved}</span>
              <span>{entry.penalty}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

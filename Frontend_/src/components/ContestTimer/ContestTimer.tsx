import { useEffect, useMemo, useState } from "react";
import type { ContestStatus } from "../../types";
import "./ContestTimer.css";

type ContestTimerProps = {
  startTime: string;
  endTime: string;
  status: ContestStatus;
};

const SECOND = 1000;

function formatDuration(totalSeconds: number) {
  const clampedSeconds = Math.max(totalSeconds, 0);
  const hours = Math.floor(clampedSeconds / 3600);
  const minutes = Math.floor((clampedSeconds % 3600) / 60);
  const seconds = clampedSeconds % 60;

  return [hours, minutes, seconds]
    .map((value) => value.toString().padStart(2, "0"))
    .join(":");
}

export default function ContestTimer({
  startTime,
  endTime,
  status,
}: ContestTimerProps) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timerId = window.setInterval(() => {
      setNow(Date.now());
    }, SECOND);

    return () => {
      window.clearInterval(timerId);
    };
  }, []);

  const { label, value } = useMemo(() => {
    const start = new Date(startTime).getTime();
    const end = new Date(endTime).getTime();

    if (status === "Upcoming") {
      return {
        label: "Starts In",
        value: formatDuration(Math.floor((start - now) / SECOND)),
      };
    }

    if (status === "Live") {
      return {
        label: "Ends In",
        value: formatDuration(Math.floor((end - now) / SECOND)),
      };
    }

    return {
      label: "Contest Status",
      value: "Finished",
    };
  }, [endTime, now, startTime, status]);

  return (
    <div className="contest-timer-card">
      <p className="contest-timer-label">{label}</p>
      <p className="contest-timer-value">{value}</p>
    </div>
  );
}

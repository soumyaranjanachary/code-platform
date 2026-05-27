type TimerFinishedModalProps = {
  onClose: () => void;
};

export default function TimerFinishedModal({
  onClose,
}: TimerFinishedModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--backdrop)] p-4">
      <div className="glass-panel max-w-md p-6 text-center">
        <h2 className="text-3xl font-black text-red-500">Time Over</h2>
        <p className="mt-3 leading-7 app-muted">
          Your timer has finished. You can still review the solution, run code,
          and submit whenever you are ready.
        </p>
        <button onClick={onClose} className="app-button app-button-danger mt-6">
          Close
        </button>
      </div>
    </div>
  );
}

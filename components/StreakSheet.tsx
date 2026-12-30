type Props = { current: number; best: number; onClose: () => void };

export default function StreakSheet({ current, best, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-10 flex items-end bg-black/60" onClick={onClose}>
      <div
        role="dialog"
        aria-label="Your streak"
        onClick={(e) => e.stopPropagation()}
        className="mx-auto w-full max-w-md rounded-t-[2.5rem] bg-card px-6 pt-3 pb-[calc(env(safe-area-inset-bottom)+2rem)] text-center"
      >
        <button onClick={onClose} aria-label="Close" className="h-11 w-24 text-3xl">⌄</button>
        <div className="mt-2 grid grid-cols-2 divide-x divide-tile">
          {[["Current streak", current], ["Best streak", best]].map(([label, n]) => (
            <div key={label}>
              <p className="text-5xl font-bold">{n} <span className="text-accent">⚡</span></p>
              <p className="mt-1 text-muted">{label}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 font-semibold">Write a little each day to keep your streak growing.</p>
      </div>
    </div>
  );
}

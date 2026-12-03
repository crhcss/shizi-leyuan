const CONFETTI = [
  { id: "a", left: "8%", delay: "0s", color: "#E23B2F", duration: "1.15s" },
  { id: "b", left: "18%", delay: "0.08s", color: "#E8A317", duration: "1.3s" },
  { id: "c", left: "30%", delay: "0.02s", color: "#2F6FED", duration: "1.05s" },
  { id: "d", left: "42%", delay: "0.16s", color: "#1F8A4C", duration: "1.25s" },
  { id: "e", left: "54%", delay: "0.04s", color: "#D63B74", duration: "1.1s" },
  { id: "f", left: "66%", delay: "0.12s", color: "#E25B2A", duration: "1.35s" },
  { id: "g", left: "76%", delay: "0.2s", color: "#E8A317", duration: "1.08s" },
  { id: "h", left: "88%", delay: "0.06s", color: "#2F6FED", duration: "1.22s" },
];

export function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {CONFETTI.map((piece) => (
        <span
          key={piece.id}
          style={{
            left: piece.left,
            background: piece.color,
            animationDelay: piece.delay,
            animationDuration: piece.duration,
          }}
        />
      ))}
    </div>
  );
}


"use client";

export default function MoveCard({
  move,
  onClick,
  disabled = false,
  selected = false,
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`group rounded-2xl border p-5 text-center transition-all duration-300
        ${
          selected
            ? "border-orange-400 bg-orange-500/20 scale-105"
            : "border-white/10 bg-slate-800 hover:border-orange-400 hover:-translate-y-1"
        }
        ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
      `}
    >
      <div className="text-5xl mb-3">{move.emoji}</div>

      <h3 className="text-lg font-bold text-white">
        {move.name}
      </h3>

      <p className="text-xs text-slate-400 mt-1">
        Select Move
      </p>
    </button>
  );
}

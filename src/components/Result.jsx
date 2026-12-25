
"use client";

export default function Result({ result }) {
  if (!result) return null;

  const styles = {
    win: "text-green-400 border-green-500/30",
    lose: "text-red-400 border-red-500/30",
    draw: "text-yellow-400 border-yellow-500/30",
  };

  const messages = {
    win: "YOU WIN! 🎉",
    lose: "YOU LOSE! 😢",
    draw: "IT'S A DRAW! 🤝",
  };

  return (
    <div
      className={`mt-6 rounded-2xl border bg-slate-800 p-6 text-center ${styles[result]}`}
    >
      <h2 className="text-3xl font-black">
        {messages[result]}
      </h2>
    </div>
  );
}


export const defaultMoves = [
  { id: "fire", name: "Fire", emoji: "🔥" },
  { id: "water", name: "Water", emoji: "💧" },
  { id: "earth", name: "Earth", emoji: "🌍" },
  { id: "air", name: "Air", emoji: "🌪️" },
  { id: "lightning", name: "Lightning", emoji: "⚡" },
];

// Determine winner based on move order
export function getWinner(playerIndex, computerIndex, totalMoves) {
  if (playerIndex === computerIndex) return "draw";

  const difference =
    (computerIndex - playerIndex + totalMoves) % totalMoves;

  const half = Math.floor(totalMoves / 2);

  return difference <= half ? "win" : "lose";
}

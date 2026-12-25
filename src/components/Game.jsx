
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import MoveCard from "./MoveCard";
import Result from "./Result";
import BattleChat from "./BattleChat";

import { defaultMoves, getWinner } from "@/lib/gameLogic";
import { verifyHmac } from "@/lib/hmac";

export default function Game() {
  const [moves, setMoves] = useState(defaultMoves);
  const [roundMoves, setRoundMoves] = useState(defaultMoves);

  const [status, setStatus] = useState("idle");
  const [commitment, setCommitment] = useState("");
  const [token, setToken] = useState("");

  const [playerIndex, setPlayerIndex] = useState(null);
  const [computerMove, setComputerMove] = useState(null);
  const [result, setResult] = useState(null);
  const [verified, setVerified] = useState(null);
  const [error, setError] = useState("");

  // Load saved settings
  useEffect(() => {
    try {
      const saved = localStorage.getItem("element-battle-moves");

      if (saved) {
        const parsed = JSON.parse(saved);

        if (
          Array.isArray(parsed) &&
          parsed.length >= 3 &&
          parsed.length % 2 === 1 &&
          parsed.every(
            (move) =>
              move.id &&
              typeof move.name === "string" &&
              move.name.trim() &&
              typeof move.emoji === "string"
          ) &&
          new Set(
            parsed.map((move) => move.name.toLowerCase())
          ).size === parsed.length
        ) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setMoves(parsed);

          // eslint-disable-next-line react-hooks/set-state-in-effect
          setRoundMoves(parsed);
        }
      }
    } catch {
      console.error("Could not load saved game settings");
    }
  }, []);

  // Start a new round
  const startRound = async () => {
    try {
      setError("");
      setStatus("loading");

      setPlayerIndex(null);
      setComputerMove(null);
      setResult(null);
      setVerified(null);
      setCommitment("");
      setToken("");

      const currentMoves = moves.map((move) => ({ ...move }));

      const response = await fetch("/api/game/commit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          moves: currentMoves.map((move) => move.name),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not start round");
      }

      setRoundMoves(currentMoves);
      setCommitment(data.commitment);
      setToken(data.token);
      setStatus("ready");
    } catch (err) {
      setError(err.message || "Something went wrong");
      setStatus("idle");
    }
  };

  // Select player move and reveal computer move
  const selectMove = async (index) => {
    if (status !== "ready") return;

    try {
      setPlayerIndex(index);
      setStatus("revealing");

      const response = await fetch("/api/game/reveal", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token }),
      });

      const computer = await response.json();

      if (!response.ok) {
        throw new Error(
          computer.error || "Could not reveal computer move"
        );
      }

      // Verify HMAC
      const isVerified = await verifyHmac(
        computer.moveIndex,
        computer.moveName,
        computer.nonce,
        commitment
      );

      if (
        !isVerified ||
        !roundMoves[computer.moveIndex] ||
        roundMoves[computer.moveIndex].name !== computer.moveName
      ) {
        setVerified(false);
        setStatus("finished");
        setError("HMAC verification failed!");
        return;
      }

      setVerified(true);

      setComputerMove({
        name: computer.moveName,
        emoji: roundMoves[computer.moveIndex].emoji,
        index: computer.moveIndex,
        nonce: computer.nonce,
      });

      // Calculate game result
      const gameResult = getWinner(
        index,
        computer.moveIndex,
        roundMoves.length
      );

      setResult(gameResult);
      setStatus("finished");
    } catch (err) {
      setError(err.message || "Something went wrong");
      setStatus("idle");
    }
  };

  const playerMove =
    playerIndex !== null ? roundMoves[playerIndex] : null;

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-white">
      <div className="mx-auto max-w-5xl">

        {/* Navbar */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="text-2xl font-black">
            <span className="text-orange-400">ELEMENT</span> BATTLE
          </Link>

          <Link
            href="/settings"
            className="rounded-xl border border-white/10 bg-slate-800 px-5 py-2 transition hover:border-orange-400"
          >
            ⚙️ Settings
          </Link>
        </header>

        {/* Hero Section */}
        <section className="py-12 text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.3em] text-orange-400">
            Choose Your Power
          </p>

          <h1 className="text-4xl font-black sm:text-6xl">
            Element{" "}
            <span className="text-orange-400">Battle</span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-400">
            Challenge the computer. Choose your element and
            discover who rules the battlefield.
          </p>
        </section>

        {/* Game Arena */}
        <section className="rounded-3xl border border-white/10 bg-slate-900 p-5 sm:p-8">

          {/* Arena Header */}
          <div className="mb-7 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">
                Battle Arena ⚔️
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                {roundMoves.length} elements available
              </p>
            </div>

            <span className="rounded-full bg-orange-500/10 px-4 py-2 text-xs font-bold text-orange-400">
              ONE PLAYER
            </span>
          </div>

          {/* Players */}
          <div className="grid grid-cols-2 gap-4">

            {/* Player */}
            <div className="rounded-2xl bg-slate-800 p-5 text-center">
              <div className="text-3xl">🧑‍🚀</div>

              <h3 className="mt-2 font-bold">YOU</h3>

              <p className="mt-2 text-sm text-orange-400">
                {playerMove ? playerMove.name : "Waiting..."}
              </p>

              {playerMove && (
                <p className="mt-2 text-4xl">
                  {playerMove.emoji}
                </p>
              )}
            </div>

            {/* Computer */}
            <div className="rounded-2xl bg-slate-800 p-5 text-center">
              <div className="text-3xl">🤖</div>

              <h3 className="mt-2 font-bold">COMPUTER</h3>

              <p className="mt-2 text-sm text-orange-400">
                {computerMove ? computerMove.name : "Hidden"}
              </p>

              {computerMove && (
                <p className="mt-2 text-4xl">
                  {computerMove.emoji}
                </p>
              )}
            </div>
          </div>

          {/* HMAC Commitment */}
          {commitment && (
            <div className="mt-6 break-all rounded-xl border border-white/10 bg-slate-950 p-4">
              <p className="text-sm font-bold text-orange-400">
                🔐 Computer Commitment (HMAC-SHA256)
              </p>

              <p className="mt-2 font-mono text-xs text-slate-400">
                {commitment}
              </p>

              <p className="mt-2 text-xs text-slate-500">
                Computer committed before your selection.
              </p>
            </div>
          )}

          {/* Move Selection */}
          <div className="mt-8">
            <h3 className="mb-4 text-center text-xl font-bold">
              {status === "ready"
                ? "Choose Your Element"
                : status === "revealing"
                  ? "Revealing Computer Move..."
                  : "Battle Moves"}
            </h3>

            {status === "idle" || status === "loading" ? (
              <div className="text-center">
                <button
                  onClick={startRound}
                  disabled={status === "loading"}
                  className="rounded-xl bg-gradient-to-r from-orange-500 to-red-600 px-8 py-4 font-bold shadow-lg shadow-orange-500/20 transition hover:scale-105 disabled:opacity-50"
                >
                  {status === "loading"
                    ? "Preparing Round..."
                    : "Start New Round ⚔️"}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                {roundMoves.map((move, index) => (
                  <MoveCard
                    key={move.id}
                    move={move}
                    selected={playerIndex === index}
                    disabled={status !== "ready"}
                    onClick={() => selectMove(index)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Game Result */}
          <Result result={result} />

          {/* HMAC Verification */}
          {verified !== null && (
            <div
              className={`mt-5 rounded-xl p-4 text-center ${
                verified
                  ? "bg-green-500/10 text-green-400"
                  : "bg-red-500/10 text-red-400"
              }`}
            >
              {verified
                ? "✓ HMAC Verified — Computer's move was not changed!"
                : "✕ HMAC Verification Failed"}
            </div>
          )}

          {/* Secret Nonce */}
          {computerMove && verified && (
            <div className="mt-4 break-all rounded-xl bg-slate-950 p-4">
              <p className="text-sm font-bold text-green-400">
                Revealed Secret Nonce
              </p>

              <p className="mt-2 font-mono text-xs text-slate-400">
                {computerMove.nonce}
              </p>
            </div>
          )}

          {/* Error */}
          {error && (
            <p className="mt-5 text-center text-sm text-red-400">
              {error}
            </p>
          )}

          {/* Play Again */}
          {status === "finished" && (
            <div className="mt-7 text-center">
              <button
                onClick={startRound}
                className="rounded-xl bg-gradient-to-r from-orange-500 to-red-600 px-8 py-3 font-bold transition hover:scale-105"
              >
                Play Again
              </button>
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="py-8 text-center text-sm text-slate-500">
          Element Battle © 2026 | Play Fair. Play Smart.
        </footer>

      </div>

      {/* AI Chatbot */}
      <BattleChat moves={moves} />

    </main>
  );
}

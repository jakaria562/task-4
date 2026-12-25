
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  DndContext,
  closestCenter,
} from "@dnd-kit/core";

import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";

import { defaultMoves } from "@/lib/gameLogic";

// Random move names
const moveNames = [
  "Osiris",
  "Phoenix",
  "Borg",
  "Shadow",
  "Crystal",
  "Storm",
  "Titan",
  "Nova",
  "Blaze",
  "Frost",
  "Venom",
  "Cosmos",
  "Thunder",
  "Mystic",
  "Inferno",
  "Vortex",
];

const emojis = [
  "🔥",
  "💧",
  "🌍",
  "🌪️",
  "⚡",
  "✨",
  "🌟",
  "❄️",
  "🌙",
  "☄️",
];

// Sortable Move Component
function SortableMove({
  move,
  index,
  onNameChange,
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({
    id: move.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-3 rounded-xl border border-white/10 bg-slate-800 p-3"
    >
      {/* Drag Button */}
      <button
        type="button"
        {...attributes}
        {...listeners}
        className="cursor-grab text-2xl text-slate-400 active:cursor-grabbing"
      >
        ⠿
      </button>

      {/* Emoji */}
      <span className="text-3xl">
        {move.emoji}
      </span>

      {/* Move Name */}
      <input
        type="text"
        value={move.name}
        onChange={(e) =>
          onNameChange(move.id, e.target.value)
        }
        placeholder="Enter move name"
        className="min-w-0 flex-1 rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-white outline-none focus:border-orange-400"
      />

      {/* Position */}
      <span className="text-xs text-slate-500">
        #{index + 1}
      </span>
    </div>
  );
}

// Main Settings Page
export default function SettingsPage() {
  const [moves, setMoves] = useState(defaultMoves);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [loaded, setLoaded] = useState(false);

  // Load saved settings
  useEffect(() => {
    try {
      const saved = localStorage.getItem(
        "element-battle-moves"
      );

      if (saved) {
        const parsed = JSON.parse(saved);

        const valid =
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
            parsed.map((move) =>
              move.name.trim().toLowerCase()
            )
          ).size === parsed.length;

        if (valid) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setMoves(parsed);
        }
      }
    } catch {
      console.error("Could not load saved moves");
    } finally {
      setLoaded(true);
    }
  }, []);

  // Add two moves
  const addMoves = () => {
    const newMoves = [];

    for (let i = 0; i < 2; i++) {
      const usedNames = [
        ...moves.map((move) => move.name.toLowerCase()),
        ...newMoves.map((move) => move.name.toLowerCase()),
      ];

      const availableNames = moveNames.filter(
        (name) =>
          !usedNames.includes(name.toLowerCase())
      );

      let name;

      if (availableNames.length > 0) {
        const randomIndex = Math.floor(
          Math.random() * availableNames.length
        );

        name = availableNames[randomIndex];
      } else {
        name = `Mystic ${i + moves.length + 1}`;
      }

      const randomEmoji =
        emojis[Math.floor(Math.random() * emojis.length)];

      newMoves.push({
        id: crypto.randomUUID(),
        name,
        emoji: randomEmoji,
      });
    }

    setMoves((previous) => [
      ...previous,
      ...newMoves,
    ]);

    setMessage("");
  };

  // Remove two moves
  const removeMoves = () => {
    if (moves.length <= 3) {
      setMessage("Minimum 3 moves are required.");
      setMessageType("error");
      return;
    }

    setMoves((previous) => previous.slice(0, -2));

    setMessage("");
  };

  // Change move name
  const changeName = (id, name) => {
    setMoves((previous) =>
      previous.map((move) =>
        move.id === id
          ? { ...move, name }
          : move
      )
    );

    setMessage("");
  };

  // Drag and Drop
  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    setMoves((previous) => {
      const oldIndex = previous.findIndex(
        (move) => move.id === active.id
      );

      const newIndex = previous.findIndex(
        (move) => move.id === over.id
      );

      return arrayMove(
        previous,
        oldIndex,
        newIndex
      );
    });
  };

  // Save Settings
  const saveSettings = () => {
    if (moves.length < 3 || moves.length % 2 === 0) {
      setMessage(
        "Move count must be an odd number greater than or equal to 3."
      );
      setMessageType("error");
      return;
    }

    if (
      moves.some(
        (move) => !move.name.trim()
      )
    ) {
      setMessage("Every move must have a name.");
      setMessageType("error");
      return;
    }

    const names = moves.map((move) =>
      move.name.trim().toLowerCase()
    );

    if (new Set(names).size !== names.length) {
      setMessage("Move names must be unique.");
      setMessageType("error");
      return;
    }

    try {
      const updatedMoves = moves.map((move) => ({
        ...move,
        name: move.name.trim(),
      }));

      localStorage.setItem(
        "element-battle-moves",
        JSON.stringify(updatedMoves)
      );

      setMoves(updatedMoves);
      setMessage("Settings saved successfully!");
      setMessageType("success");
    } catch {
      setMessage("Could not save settings.");
      setMessageType("error");
    }
  };

  if (!loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Loading Settings...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-white">

      <div className="mx-auto max-w-2xl">

        {/* Back Button */}
        <Link
          href="/"
          className="text-orange-400 transition hover:text-orange-300"
        >
          ← Back to Game
        </Link>

        {/* Heading */}
        <div className="mt-8">
          <p className="text-sm font-bold uppercase tracking-widest text-orange-400">
            Customize Your Game
          </p>

          <h1 className="mt-2 text-4xl font-black">
            Game Settings ⚙️
          </h1>

          <p className="mt-3 text-slate-400">
            Create your own elements and arrange
            their battle order.
          </p>
        </div>

        {/* Move Information */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">

          <div>
            <h2 className="text-xl font-bold">
              Your Moves
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Total Moves: {moves.length}
            </p>
          </div>

          <div className="flex gap-2">

            <button
              onClick={removeMoves}
              disabled={moves.length <= 3}
              className="rounded-lg bg-red-500/20 px-4 py-2 text-sm font-bold text-red-400 transition hover:bg-red-500/30 disabled:cursor-not-allowed disabled:opacity-30"
            >
              - Remove 2
            </button>

            <button
              onClick={addMoves}
              className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-bold text-white transition hover:bg-orange-600"
            >
              + Add 2
            </button>

          </div>
        </div>

        {/* Move List */}
        <div className="mt-5">

          <DndContext
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={moves.map((move) => move.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-3">

                {moves.map((move, index) => (
                  <SortableMove
                    key={move.id}
                    move={move}
                    index={index}
                    onNameChange={changeName}
                  />
                ))}

              </div>
            </SortableContext>
          </DndContext>

        </div>

        {/* Game Rules */}
        <div className="mt-6 rounded-xl border border-white/10 bg-slate-900 p-4">

          <h3 className="font-bold text-orange-400">
            ⚔️ Game Rules
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            The order of moves determines which
            elements beat each other. Each move
            beats half of the other moves.
          </p>

          <p className="mt-2 text-sm text-slate-400">
            Always use an odd number of moves.
          </p>

        </div>

        {/* Message */}
        {message && (
          <div
            className={`mt-5 rounded-xl p-3 text-sm ${
              messageType === "success"
                ? "bg-green-500/10 text-green-400"
                : "bg-red-500/10 text-red-400"
            }`}
          >
            {message}
          </div>
        )}

        {/* Save Button */}
        <button
          onClick={saveSettings}
          className="mt-6 w-full rounded-xl bg-gradient-to-r from-orange-500 to-red-600 py-4 font-bold text-white shadow-lg shadow-orange-500/20 transition hover:scale-[1.01] hover:shadow-orange-500/30"
        >
          Save Settings
        </button>

      </div>
    </main>
  );
}

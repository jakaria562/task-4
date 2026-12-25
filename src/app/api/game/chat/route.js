
import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export async function POST(request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is missing." },
        { status: 500 }
      );
    }

    const { message, moves, history = [] } = await request.json();

    if (typeof message !== "string" || !message.trim()) {
      return NextResponse.json(
        { error: "Please enter a message." },
        { status: 400 }
      );
    }

    if (
      !Array.isArray(moves) ||
      moves.length < 3 ||
      moves.length % 2 === 0 ||
      !moves.every(
        (move) =>
          move &&
          typeof move.name === "string" &&
          move.name.trim()
      )
    ) {
      return NextResponse.json(
        { error: "Invalid game moves." },
        { status: 400 }
      );
    }

    const moveNames = moves.map((move) => move.name);

    const ai = new GoogleGenAI({ apiKey });

    const systemInstruction = `
You are Battle AI, the assistant of Element Battle.

Current moves:
${moveNames.map((name, i) => `${i + 1}. ${name}`).join("\n")}

Rules:
- The number of moves is odd.
- Each move beats the next half of the moves in circular order.
- The remaining half beats that move.
- A move draws against itself.
- Follow the current move order.
- Never invent moves.
- No move guarantees a win against a random opponent.

Answer in friendly, simple English.
`;

    const previousMessages = Array.isArray(history)
      ? history
          .filter(
            (item) =>
              ["user", "model"].includes(item.role) &&
              typeof item.text === "string"
          )
          .slice(-8)
          .map((item) => ({
            role: item.role,
            parts: [{ text: item.text.slice(0, 1000) }],
          }))
      : [];

    const contents = [
      ...previousMessages,
      {
        role: "user",
        parts: [{ text: message.trim().slice(0, 1500) }],
      },
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents,
      config: {
        systemInstruction,
        maxOutputTokens: 500,
      },
    });

    if (!response.text) {
      return NextResponse.json(
        { error: "AI returned an empty response." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      reply: response.text,
    });

  } catch (error) {
    console.error("Battle AI Error:", error);

    return NextResponse.json(
      {
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "AI is temporarily unavailable. Please try again.",
      },
      { status: 500 }
    );
  }
}

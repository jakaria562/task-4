
import { NextResponse } from "next/server";
import {
  createHmac,
  randomBytes,
  randomInt,
  createCipheriv,
  scryptSync,
} from "crypto";

const getKey = () =>
  scryptSync(
    process.env.GAME_SECRET || "development-only-change-this-secret",
    "element-battle-salt",
    32
  );

export async function POST(request) {
  try {
    const { moves } = await request.json();

    if (
      !Array.isArray(moves) ||
      moves.length < 3 ||
      moves.length % 2 === 0 ||
      moves.some((move) => typeof move !== "string" || !move.trim())
    ) {
      return NextResponse.json(
        { error: "Invalid moves configuration" },
        { status: 400 }
      );
    }

    const moveIndex = randomInt(moves.length);
    const moveName = moves[moveIndex];
    const nonce = randomBytes(32).toString("hex");

    const message = `${moveIndex}:${moveName}`;

    const commitment = createHmac("sha256", nonce)
      .update(message)
      .digest("hex");

    // Encrypt the computer's move so the player cannot read it yet.
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", getKey(), iv);

    const payload = JSON.stringify({
      moveIndex,
      moveName,
      nonce,
    });

    const encrypted = Buffer.concat([
      cipher.update(payload, "utf8"),
      cipher.final(),
    ]);

    const tag = cipher.getAuthTag();

    const token = Buffer.concat([iv, tag, encrypted]).toString("base64url");

    return NextResponse.json({
      commitment,
      token,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not create game commitment" },
      { status: 500 }
    );
  }
}

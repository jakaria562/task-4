
import { NextResponse } from "next/server";
import { createDecipheriv, scryptSync } from "crypto";

const getKey = () =>
  scryptSync(
    process.env.GAME_SECRET || "development-only-change-this-secret",
    "element-battle-salt",
    32
  );

export async function POST(request) {
  try {
    const { token } = await request.json();

    if (typeof token !== "string") {
      return NextResponse.json(
        { error: "Invalid token" },
        { status: 400 }
      );
    }

    const data = Buffer.from(token, "base64url");

    if (data.length < 29) {
      return NextResponse.json(
        { error: "Invalid token" },
        { status: 400 }
      );
    }

    const iv = data.subarray(0, 12);
    const tag = data.subarray(12, 28);
    const encrypted = data.subarray(28);

    const decipher = createDecipheriv("aes-256-gcm", getKey(), iv);
    decipher.setAuthTag(tag);

    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]);

    const result = JSON.parse(decrypted.toString("utf8"));

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Could not reveal computer move" },
      { status: 400 }
    );
  }
}

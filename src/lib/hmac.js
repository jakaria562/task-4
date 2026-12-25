
export async function verifyHmac(
  moveIndex,
  moveName,
  nonce,
  commitment
) {
  try {
    const encoder = new TextEncoder();

    // Use nonce as a normal string
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(nonce),
      {
        name: "HMAC",
        hash: "SHA-256",
      },
      false,
      ["sign"]
    );

    // Same message used in commit API
    const message = `${moveIndex}:${moveName}`;

    const signature = await crypto.subtle.sign(
      "HMAC",
      key,
      encoder.encode(message)
    );

    const calculatedHash = Array.from(
      new Uint8Array(signature)
    )
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");

    return calculatedHash === commitment;
  } catch (error) {
    console.error("HMAC verification error:", error);
    return false;
  }
}

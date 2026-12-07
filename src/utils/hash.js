// =====================================================================
//  src/utils/hash.js
//  MEMBER 3 WILL PROVIDE OR CONFIRM THE FINAL HASHING IMPLEMENTATION HERE.
//
//  This is a working first version that uses the browser's built-in
//  Web Crypto API. Member 3 can replace the body of calculateFileHash()
//  and compareHashes() later. Keep the function names and what they
//  return the same and the website will keep working untouched.
//
//  Contract of this file:
//    calculateFileHash(file) -> Promise<string>
//        64 lowercase hex characters, no "0x" prefix.
//    compareHashes(a, b)     -> boolean
//        true only when both are valid SHA-256 hashes and equal.
// =====================================================================

function bufferToHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Calculate the SHA-256 hash of a File (PDF).
 * @param {File} file - the file chosen by the user
 * @returns {Promise<string>} lowercase hexadecimal hash (64 characters)
 */
export async function calculateFileHash(file) {
  if (!(file instanceof Blob)) {
    throw new Error("No file was provided to calculate the hash.");
  }
  if (!globalThis.crypto || !globalThis.crypto.subtle) {
    // crypto.subtle only works on https:// or http://localhost
    throw new Error(
      "This browser cannot calculate SHA-256 on this address. Open the site at http://localhost:5173."
    );
  }

  let buffer;
  try {
    buffer = await file.arrayBuffer();
  } catch {
    throw new Error("The file could not be read. Please select it again.");
  }

  const digest = await globalThis.crypto.subtle.digest("SHA-256", buffer);
  return bufferToHex(digest);
}

/** Make a hash comparable: trim, lowercase, remove a leading 0x. */
export function normalizeHash(hash) {
  return String(hash || "").trim().toLowerCase().replace(/^0x/, "");
}

/**
 * Compare two hashes. Returns true only if both are valid 64-character
 * SHA-256 hashes and they are identical.
 */
export function compareHashes(first, second) {
  const a = normalizeHash(first);
  const b = normalizeHash(second);
  return /^[0-9a-f]{64}$/.test(a) && a === b;
}

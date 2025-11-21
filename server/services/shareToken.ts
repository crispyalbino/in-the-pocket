import { randomBytes } from "crypto";

/**
 * Generates a cryptographically strong, URL-safe random token
 * for sharing proposals publicly.
 * 
 * @returns A 48-character hex string (192 bits of entropy)
 */
export function generateShareToken(): string {
  return randomBytes(24).toString("hex");
}

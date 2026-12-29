const HEX = 16
const BYTE_LENGTH = 2

export async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(digest)].map((byte) => byte.toString(HEX).padStart(BYTE_LENGTH, '0')).join('')
}

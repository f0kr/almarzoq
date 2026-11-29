/**
 * Pixel dimensions and format from an image's header bytes — PNG, JPEG, GIF and WebP,
 * which covers what UploadThing hands back for article covers.
 *
 * The story card (app/api/og/journal) needs them to frame a cover at its own
 * proportions instead of cropping it: satori can only size an <img> to an
 * explicit box. A full decoder would be overkill for reading a few header
 * fields, and sharp is not a direct dependency here.
 *
 * Returns null for anything unrecognised; callers fall back to a fixed frame.
 */
export type ImageFormat = "png" | "jpeg" | "gif" | "webp"

export function imageSize(
  buf: Buffer
): { width: number; height: number; format: ImageFormat } | null {
  try {
    // PNG: IHDR is always the first chunk.
    if (buf.length >= 24 && buf.readUInt32BE(0) === 0x89504e47) {
      return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), format: "png" }
    }

    // GIF: logical screen size, little-endian.
    if (buf.length >= 10 && buf.toString("ascii", 0, 3) === "GIF") {
      return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8), format: "gif" }
    }

    // WebP: three container variants.
    if (buf.length >= 30 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
      const chunk = buf.toString("ascii", 12, 16)
      if (chunk === "VP8 ") {
        return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff, format: "webp" }
      }
      if (chunk === "VP8L") {
        const bits = buf.readUInt32LE(21)
        return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1, format: "webp" }
      }
      if (chunk === "VP8X") {
        return { width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1, format: "webp" }
      }
    }

    // JPEG: walk the segments to the first start-of-frame marker.
    if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
      let offset = 2
      while (offset + 9 < buf.length) {
        if (buf[offset] !== 0xff) return null
        const marker = buf[offset + 1]
        // SOF0–SOF15, excluding DHT (C4), JPG (C8) and DAC (CC).
        if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
          return { height: buf.readUInt16BE(offset + 5), width: buf.readUInt16BE(offset + 7), format: "jpeg" }
        }
        offset += 2 + buf.readUInt16BE(offset + 2)
      }
    }
  } catch {
    // Truncated or malformed header.
  }
  return null
}

import { getCache } from "@vercel/functions"

/**
 * Rendered share cards, kept in the Vercel Runtime Cache.
 *
 * Drawing a card in satori costs 1.5-3 s of Active CPU. The CDN caches the
 * response too, but only per region and only until the next deploy purges it;
 * the Runtime Cache survives deploys, so each version of a card is drawn once.
 * Reads and writes fail open: a cache problem only costs a re-render.
 *
 * On Hobby the cache is shared by every project on the team, so keys must
 * start with "almarzoq:".
 */
const TTL = 60 * 60 * 24 * 30

/**
 * Cache items have a size limit, and a card with a photo can come close to it
 * once base64-encoded, so large cards are stored in parts. The first part
 * is prefixed "<count>|"; a value without the prefix is a single part
 * ("|" never occurs in base64).
 */
const PART_SIZE = 1_000_000

const partKey = (key: string, index: number) => (index === 0 ? key : `${key}:part${index}`)

export async function readCachedPng(key: string): Promise<Buffer | null> {
  try {
    const cache = getCache()
    const first = await cache.get(key)
    if (typeof first !== "string") return null

    const bar = first.indexOf("|")
    if (bar === -1) return Buffer.from(first, "base64")

    const count = Number(first.slice(0, bar))
    const rest = await Promise.all(
      Array.from({ length: count - 1 }, (_, i) => cache.get(partKey(key, i + 1)))
    )
    // Parts can be evicted separately; an incomplete card is a miss.
    if (!rest.every((part) => typeof part === "string")) return null
    return Buffer.from(first.slice(bar + 1) + rest.join(""), "base64")
  } catch {
    return null
  }
}

export async function writeCachedPng(key: string, tag: string, png: Buffer) {
  try {
    const cache = getCache()
    const data = png.toString("base64")
    const count = Math.ceil(data.length / PART_SIZE)
    await Promise.all(
      Array.from({ length: count }, (_, i) => {
        const part = data.slice(i * PART_SIZE, (i + 1) * PART_SIZE)
        return cache.set(partKey(key, i), i === 0 ? `${count}|${part}` : part, {
          ttl: TTL,
          tags: [tag],
        })
      })
    )
  } catch {
    // Only costs the next request a re-render.
  }
}

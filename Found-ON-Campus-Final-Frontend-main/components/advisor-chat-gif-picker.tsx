"use client"

import { useEffect, useMemo, useState } from "react"
import { GiphyFetch } from "@giphy/js-fetch-api"
import type { IGif } from "@giphy/js-types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Loader2, XCircle, Search } from "lucide-react"

function gifSendUrl(gif: IGif): string {
  const im = gif.images
  return (
    im?.original?.url ||
    im?.downsized_large?.url ||
    im?.downsized_medium?.url ||
    im?.fixed_height?.url ||
    ""
  )
}

function gifPreviewUrl(gif: IGif): string {
  const im = gif.images
  return (
    im?.fixed_height_still?.url ||
    im?.downsized_still?.url ||
    im?.fixed_height?.url ||
    gifSendUrl(gif)
  )
}

/** Short Giphy file IDs — direct `i.giphy.com` URLs work when the old media.giphy.com paths 404 */
const FALLBACK_GIF_IDS = [
  "3o7abldj0b3rxg3Di",
  "l0MYC0LajboDPRCyu",
  "xT9IgzoKnwFNmISR8I",
  "26u4cqiYI30juCOGY",
  "3oEjI6SIIHBdRxXI40",
  "l0HlBO7eyXzSZkJri",
  "3o7TKIqxwBVialyx7i",
  "3o7aCTPPm4OHfRLSH6",
  "l3V0j3ytFyGHqiV7W",
  "3oz8mYgiTAcGEDjqTe",
  "3o7abKhOpu0NwenH3o",
  "d3mmT16AnpT4cRS",
]

export interface AdvisorChatGifPickerProps {
  onSelect: (url: string) => void
  onClose: () => void
}

export function AdvisorChatGifPicker({ onSelect, onClose }: AdvisorChatGifPickerProps) {
  const apiKey = (process.env.NEXT_PUBLIC_GIPHY_API_KEY || "").trim()
  const gf = useMemo(() => (apiKey ? new GiphyFetch(apiKey) : null), [apiKey])

  const [query, setQuery] = useState("")
  const [gifs, setGifs] = useState<IGif[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!gf) {
      setGifs([])
      setLoading(false)
      setError(null)
      return
    }

    let cancelled = false
    setLoading(true)
    setError(null)

    const timer = setTimeout(async () => {
      try {
        const q = query.trim()
        const { data } = q
          ? await gf.search(q, { limit: 24, rating: "g", sort: "relevant" })
          : await gf.trending({ limit: 24, rating: "g" })
        if (!cancelled) setGifs(data)
      } catch {
        if (!cancelled) {
          setError("Could not load GIFs. Check your Giphy API key.")
          setGifs([])
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }, 320)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [query, gf])

  const fallbackUrls = FALLBACK_GIF_IDS.map((id) => `https://i.giphy.com/${id}.gif`)

  return (
    <div className="absolute bottom-16 right-0 z-50 w-80 rounded-2xl border-2 border-border bg-card p-4 shadow-2xl">
      <div className="mb-3 flex items-center justify-between px-1">
        <h4 className="text-[10px] font-black uppercase tracking-widest opacity-40">GIF library</h4>
        <Button variant="ghost" size="icon" className="h-5 w-5" onClick={onClose} type="button">
          <XCircle className="h-3 w-3" />
        </Button>
      </div>

      {gf ? (
        <div className="relative mb-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search GIPHY…"
            className="h-9 border-border/80 pl-9 text-xs font-semibold"
          />
        </div>
      ) : (
        <p className="mb-3 rounded-lg bg-muted/50 px-2 py-2 text-[10px] font-semibold leading-snug text-muted-foreground">
          Add <span className="font-mono text-foreground">NEXT_PUBLIC_GIPHY_API_KEY</span> in{" "}
          <code className="rounded bg-muted px-1">.env</code> for full search (
          <a
            href="https://developers.giphy.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline"
          >
            Giphy Developers
          </a>
          ). Showing a small set of GIFs below.
        </p>
      )}

      {error && gf && (
        <p className="mb-2 text-center text-[10px] font-semibold text-destructive">{error}</p>
      )}

      <div className="custom-scrollbar grid max-h-72 grid-cols-2 gap-2 overflow-y-auto">
        {gf && loading && gifs.length === 0 ? (
          <div className="col-span-2 flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : gf && gifs.length > 0 ? (
          gifs.map((gif) => {
            const send = gifSendUrl(gif)
            const prev = gifPreviewUrl(gif)
            if (!send) return null
            return (
              <button
                key={gif.id}
                type="button"
                className="aspect-square cursor-pointer overflow-hidden rounded-lg bg-muted transition-all hover:ring-2 hover:ring-primary"
                onClick={() => onSelect(send)}
              >
                <img
                  src={prev}
                  alt={gif.title || "GIF"}
                  className="h-full w-full object-cover"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              </button>
            )
          })
        ) : gf && !loading && gifs.length === 0 ? (
          <div className="col-span-2 py-8 text-center text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            No GIFs found
          </div>
        ) : (
          fallbackUrls.map((url) => (
            <button
              key={url}
              type="button"
              className="aspect-square cursor-pointer overflow-hidden rounded-lg bg-muted transition-all hover:ring-2 hover:ring-primary"
              onClick={() => onSelect(url)}
            >
              <img
                src={url}
                alt=""
                className="h-full w-full object-cover"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
            </button>
          ))
        )}
      </div>

      <p className="mt-3 text-center text-[8px] font-black uppercase tracking-widest opacity-30">
        Powered by GIPHY
      </p>
    </div>
  )
}

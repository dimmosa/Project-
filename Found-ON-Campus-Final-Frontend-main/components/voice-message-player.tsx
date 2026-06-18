"use client"

import { useEffect, useRef, useState } from "react"
import { Pause, Play } from "lucide-react"
import { toast } from "sonner"

/** Only one voice note plays at a time (WhatsApp-like). */
let lastPlayingAudio: HTMLAudioElement | null = null

function registerPlay(el: HTMLAudioElement) {
  if (lastPlayingAudio && lastPlayingAudio !== el) {
    lastPlayingAudio.pause()
    lastPlayingAudio.currentTime = 0
  }
  lastPlayingAudio = el
}

function clearIfCurrent(el: HTMLAudioElement) {
  if (lastPlayingAudio === el) lastPlayingAudio = null
}

export type VoiceMessageVariant = "sent" | "received"

export interface VoiceMessagePlayerProps {
  src: string
  variant: VoiceMessageVariant
  className?: string
}

function formatDuration(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00"
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, "0")}`
}

export function VoiceMessagePlayer({ src, variant, className = "" }: VoiceMessagePlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const barRef = useRef<HTMLDivElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [duration, setDuration] = useState(0)
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const el = audioRef.current
    if (!el) return

    const onLoaded = () => {
      const d = el.duration
      setDuration(Number.isFinite(d) && d > 0 ? d : 0)
    }
    const onTime = () => setCurrent(el.currentTime)
    const onEnded = () => {
      setPlaying(false)
      setCurrent(0)
      clearIfCurrent(el)
    }
    const onPause = () => {
      setPlaying(false)
      clearIfCurrent(el)
    }
    const onPlay = () => setPlaying(true)
    el.addEventListener("loadedmetadata", onLoaded)
    el.addEventListener("durationchange", onLoaded)
    el.addEventListener("timeupdate", onTime)
    el.addEventListener("ended", onEnded)
    el.addEventListener("pause", onPause)
    el.addEventListener("play", onPlay)
    el.load()

    return () => {
      el.removeEventListener("loadedmetadata", onLoaded)
      el.removeEventListener("durationchange", onLoaded)
      el.removeEventListener("timeupdate", onTime)
      el.removeEventListener("ended", onEnded)
      el.removeEventListener("pause", onPause)
      el.removeEventListener("play", onPlay)
      if (lastPlayingAudio === el) lastPlayingAudio = null
    }
  }, [src])

  const toggle = async () => {
    const el = audioRef.current
    if (!el) return
    try {
      if (el.paused) {
        registerPlay(el)
        await el.play()
      } else {
        el.pause()
        clearIfCurrent(el)
      }
    } catch {
      toast.error("Could not play voice message")
    }
  }

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = audioRef.current
    const bar = barRef.current
    if (!el || !bar || !duration) return
    const rect = bar.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
    el.currentTime = ratio * duration
    setCurrent(el.currentTime)
  }

  const progressPct = duration > 0 ? Math.min(100, (current / duration) * 100) : 0

  const sent = variant === "sent"

  return (
    <div
      className={[
        "flex min-w-[220px] max-w-[min(100%,320px)] items-center gap-3 rounded-[1.25rem] border px-3 py-2.5 shadow-sm",
        sent
          ? "rounded-tr-md border-[#FFD8C4] bg-[#FFF5F0]"
          : "rounded-tl-md border-border/60 bg-muted/50",
        className,
      ].join(" ")}
    >
      <audio ref={audioRef} src={src} preload="metadata" className="hidden" />

      <button
        type="button"
        onClick={() => void toggle()}
        className={[
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-transform active:scale-95",
          sent ? "bg-[#FFE8DC] text-[#EA580C]" : "bg-background text-primary",
        ].join(" ")}
        aria-label={playing ? "Pause voice message" : "Play voice message"}
      >
        {playing ? <Pause className="h-5 w-5 fill-current" /> : <Play className="ml-0.5 h-5 w-5 fill-current" />}
      </button>

      <div className="min-w-0 flex-1 space-y-1.5">
        <div
          ref={barRef}
          role="slider"
          tabIndex={0}
          aria-valuenow={Math.round(current)}
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          className={[
            "h-1.5 w-full cursor-pointer rounded-full",
            sent ? "bg-[#FFD8C4]/60" : "bg-muted",
          ].join(" ")}
          onClick={seek}
          onKeyDown={(e) => {
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
            const el = audioRef.current
            if (!el || !duration) return
            const step = duration * 0.05
            el.currentTime = e.key === "ArrowRight" ? Math.min(duration, el.currentTime + step) : Math.max(0, el.currentTime - step)
            setCurrent(el.currentTime)
          }}
        >
          <div
            className={["h-full rounded-full transition-[width] duration-150 ease-linear", sent ? "bg-[#EA580C]" : "bg-primary"].join(" ")}
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <p
          className={[
            "text-[10px] font-black uppercase tracking-widest",
            sent ? "text-[#8D817A]" : "text-muted-foreground",
          ].join(" ")}
        >
          Voice message
        </p>
      </div>

      <span
        className={["shrink-0 tabular-nums text-xs font-bold", sent ? "text-[#8D817A]" : "text-muted-foreground"].join(" ")}
      >
        {formatDuration(duration || 0)}
      </span>
    </div>
  )
}

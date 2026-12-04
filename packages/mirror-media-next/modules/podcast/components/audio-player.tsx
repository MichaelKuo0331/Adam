import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'

import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { Z_INDEX } from '@/constants'

import { type Podcast, PODCAST_PLAYER_SLOT } from '../podcast-types'

import PlayPauseButton from './play-pause-button'

type AudioPlayerProps = {
  listeningPodcast: Podcast
  isDescriptionOpen: boolean
  playRequest: number
}

function formatTime(seconds: number) {
  const value = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`
}

export default function AudioPlayer({
  listeningPodcast,
  isDescriptionOpen,
  playRequest,
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [duration, setDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [volume, setVolume] = useState(100)
  const [isMuted, setIsMuted] = useState(false)
  const [audioLoadError, setAudioLoadError] = useState(false)
  const audioURL = listeningPodcast.enclosures[0]?.url
  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !audioURL) return
    let active = true
    void audio.play().catch(() => {
      if (active) setIsPlaying(false)
    })
    return () => {
      active = false
    }
  }, [audioURL, playRequest])

  useEffect(() => {
    const audio = audioRef.current
    return () => audio?.pause()
  }, [])
  const togglePlayPause = () => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      void audio.play().catch(() => setIsPlaying(false))
    } else {
      audio.pause()
    }
  }

  return (
    <section
      data-slot={PODCAST_PLAYER_SLOT}
      aria-label={`Podcast 播放器：${listeningPodcast.title}`}
      className="fixed bottom-0 left-0 flex h-29 w-full flex-col items-center justify-center bg-black/[0.87] pt-1 text-white legacy-md:h-22"
      style={{
        zIndex: isDescriptionOpen
          ? 'var(--mm-z-shell-overlay-content)'
          : Z_INDEX.header,
      }}
    >
      {audioLoadError || !audioURL ? (
        <p
          className="px-8 text-center text-[13px] text-mm-error-300"
          role="status"
        >
          這集節目暫時無法播放，請重新整理頁面或檢查您的網路環境
        </p>
      ) : (
        <div className="h-11 w-69.5 overflow-hidden text-center text-sm legacy-md:h-9 legacy-md:w-139.25">
          <span className="mt-3.5 inline-block min-w-full animate-podcast-marquee whitespace-nowrap hover:[animation-play-state:paused] legacy-md:mt-2.5">
            {listeningPodcast.title}
          </span>
        </div>
      )}
      <div className="h-13 w-69.5 text-sm legacy-md:w-139.25">
        {/* Captions are unavailable from the podcast RSS enclosure payload. */}
        {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
        <audio
          autoPlay
          onEnded={() => setIsPlaying(false)}
          onError={() => {
            setAudioLoadError(true)
            setIsPlaying(false)
          }}
          onLoadedMetadata={(event) => {
            const seconds = event.currentTarget.duration
            setDuration(Number.isFinite(seconds) ? seconds : 0)
          }}
          onPause={() => setIsPlaying(false)}
          onPlay={() => setIsPlaying(true)}
          onTimeUpdate={(event) =>
            setCurrentTime(event.currentTarget.currentTime)
          }
          ref={audioRef}
          src={audioURL}
        />
        <div className="flex items-center justify-center">
          <PlayPauseButton
            isPlaying={isPlaying}
            togglePlayPause={togglePlayPause}
          />
          <span className="whitespace-nowrap">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
          <div className="flex w-34 items-center legacy-md:w-105">
            <Slider
              aria-label="節目播放進度"
              className="ml-3 flex-1"
              trackClassName="bg-[#d9d9d9]"
              rangeClassName="bg-mm-second-500"
              thumbClassName="size-2.5 border-0 bg-mm-second-500 hover:ring-0"
              disabled={duration <= 0}
              getAriaValueText={(_, seconds) =>
                `${formatTime(seconds)} / ${formatTime(duration)}`
              }
              max={Math.max(duration, 1)}
              min={0}
              onValueChange={([seconds = 0]) => {
                const audio = audioRef.current
                if (audio) {
                  audio.currentTime = Math.min(duration, seconds)
                  setCurrentTime(audio.currentTime)
                }
              }}
              step={1}
              value={[Math.max(0, Math.min(currentTime, duration))]}
            />
            <div className="group ml-3 flex flex-row-reverse items-center rounded-[22px] py-2 legacy-md:hover:bg-[#767676] legacy-md:hover:px-3 legacy-md:hover:transition-all legacy-md:hover:duration-300">
              <Button
                aria-label={isMuted || volume === 0 ? '取消靜音' : '靜音'}
                className="size-5.5 rounded-none p-0 text-white hover:bg-transparent"
                onClick={() => {
                  const audio = audioRef.current
                  if (!audio) return
                  const muted = !(isMuted || volume === 0)
                  audio.muted = muted
                  if (!muted && volume === 0) {
                    audio.volume = 1
                    setVolume(100)
                  }
                  setIsMuted(muted)
                }}
                type="button"
                variant="ghost"
              >
                <Image
                  alt=""
                  height={22}
                  src={
                    isMuted || volume === 0
                      ? '/images-next/muted.svg'
                      : '/images-next/volume.svg'
                  }
                  width={22}
                />
              </Button>
              <Slider
                aria-label="節目音量"
                className="mr-2 hidden shrink-0 data-[orientation=horizontal]:w-15 legacy-md:group-focus-within:block legacy-md:group-hover:block"
                trackClassName="bg-black"
                rangeClassName="bg-white"
                thumbClassName="border-0 bg-white hover:ring-0"
                getAriaValueText={(_, value) => `${value}%`}
                max={100}
                min={0}
                onValueChange={([value = 0]) => {
                  const audio = audioRef.current
                  if (audio) {
                    audio.volume = value / 100
                    audio.muted = false
                  }
                  setVolume(value)
                  setIsMuted(false)
                }}
                step={1}
                value={[isMuted ? 0 : volume]}
              />
            </div>
          </div>
          <Button
            aria-label={`播放速度 ${speed} 倍，按下切換`}
            className="ml-1 h-7 w-10 rounded-none p-0 text-white hover:bg-transparent"
            onClick={() => {
              const nextSpeed = speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1
              if (audioRef.current) audioRef.current.playbackRate = nextSpeed
              setSpeed(nextSpeed)
            }}
            type="button"
            variant="ghost"
          >
            {speed}X
          </Button>
        </div>
      </div>
    </section>
  )
}

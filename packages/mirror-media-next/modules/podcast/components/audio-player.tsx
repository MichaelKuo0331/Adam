import { type CSSProperties, useEffect, useRef, useState } from 'react'
import Image from 'next/image'

import { Button } from '@/components/ui/button'
import { Z_INDEX } from '@/constants'

import type { Podcast } from '../podcast-types'

import PlayPauseButton from './play-pause-button'
import styles from './podcast.module.css'

type AudioPlayerProps = {
  listeningPodcast: Podcast
  playRequest: number
}

function formatTime(seconds: number) {
  const value = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`
}

export default function AudioPlayer({
  listeningPodcast,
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
  const seekStyle: CSSProperties & { '--progress': string } = {
    '--progress': `${duration > 0 ? (currentTime / duration) * 100 : 0}%`,
  }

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
      aria-label={`Podcast 播放器：${listeningPodcast.title}`}
      className="fixed bottom-0 left-0 flex h-29 w-full flex-col items-center justify-center bg-black/90 pt-1 text-white legacy-md:h-22"
      style={{ zIndex: Z_INDEX.header }}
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
          <span className={`${styles.marquee} mt-3.5 legacy-md:mt-2.5`}>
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
          <div className="ml-3 flex w-34 items-center legacy-md:w-105">
            <input
              aria-label="節目播放進度"
              className={`${styles.range} min-w-0 flex-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white`}
              disabled={duration === 0}
              max={duration}
              min={0}
              onChange={(event) => {
                const audio = audioRef.current
                if (audio) {
                  audio.currentTime = Number(event.currentTarget.value)
                  setCurrentTime(audio.currentTime)
                }
              }}
              step={1}
              style={seekStyle}
              type="range"
              value={Math.min(currentTime, duration)}
            />
            <div className="group ml-3 flex flex-row-reverse items-center rounded-[22px] py-2 legacy-md:focus-within:bg-mm-neutral-600 legacy-md:hover:bg-mm-neutral-600">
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
              <input
                aria-label="節目音量"
                className="mr-2 hidden h-1 w-15 accent-white legacy-md:group-focus-within:block legacy-md:group-hover:block"
                max={100}
                min={0}
                onChange={(event) => {
                  const audio = audioRef.current
                  const value = Number(event.currentTarget.value)
                  if (audio) {
                    audio.volume = value / 100
                    audio.muted = false
                  }
                  setVolume(value)
                  setIsMuted(false)
                }}
                type="range"
                value={isMuted ? 0 : volume}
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

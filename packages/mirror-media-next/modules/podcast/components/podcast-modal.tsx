import { type RefObject, useEffect, useRef } from 'react'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import { type Podcast, PODCAST_PLAYER_SLOT } from '../podcast-types'

type PodcastModalProps = {
  portalContainer: RefObject<HTMLDivElement | null>
  podcast: Podcast
  onClose: () => void
}

export default function PodcastModal({
  podcast,
  onClose,
  portalContainer,
}: PodcastModalProps) {
  const titleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [])

  return (
    <Dialog
      modal={false}
      open
      onOpenChange={(open, details) => {
        if (open) return
        // Keep the player above the backdrop until its control receives the click.
        if (
          details.reason === 'focus-out' &&
          details.event instanceof FocusEvent &&
          details.event.relatedTarget instanceof Element &&
          details.event.relatedTarget.closest(
            `[data-slot="${PODCAST_PLAYER_SLOT}"]`
          )
        ) {
          details.cancel()
          return
        }
        onClose()
      }}
    >
      <DialogContent
        initialFocus={titleRef}
        portalContainer={portalContainer}
        className="top-[calc((100dvh-116px)/2)] flex max-h-[min(458px,calc(100dvh-148px))] w-70 flex-col gap-0 overflow-hidden rounded-lg border-0 p-0 legacy-md:top-[calc((100dvh-88px)/2)] legacy-md:h-125 legacy-md:max-h-[min(472px,calc(100dvh-120px))] legacy-md:w-120 [&>button]:right-5"
        overlayClassName="touch-none bg-black/70 supports-backdrop-filter:backdrop-blur-none"
        closeLabel="關閉節目介紹"
      >
        <div className="min-h-0 flex-1 [scrollbar-gutter:stable] overflow-y-auto overscroll-contain py-7 pr-14 pl-5 legacy-md:pr-16 legacy-md:pl-10">
          <DialogHeader className="pb-3">
            <DialogTitle
              ref={titleRef}
              className="text-sm leading-[1.8] font-medium text-black legacy-md:text-lg"
              tabIndex={-1}
            >
              {podcast.title}
            </DialogTitle>
          </DialogHeader>
          <DialogDescription
            className="space-y-3 text-sm leading-[1.8] font-medium wrap-anywhere text-black legacy-md:text-lg"
            render={<div />}
          >
            {podcast.description
              .replace(/\n+/g, '\n')
              .split('\n')
              .map((line, index) => (
                <p key={index}>
                  {line.split(/(https?:\/\/\S+)/).map((part, partIndex) =>
                    /^https?:\/\//.test(part) ? (
                      <a
                        className="text-mm-second-500 underline-offset-2 hover:underline"
                        href={part}
                        key={partIndex}
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        {part}
                      </a>
                    ) : (
                      part
                    )
                  )}
                </p>
              ))}
          </DialogDescription>
        </div>
      </DialogContent>
    </Dialog>
  )
}

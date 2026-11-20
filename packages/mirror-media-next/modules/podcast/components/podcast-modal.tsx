import { useEffect } from 'react'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import type { Podcast } from '../podcast-types'

type PodcastModalProps = {
  podcast: Podcast
  onClose: () => void
}

export default function PodcastModal({ podcast, onClose }: PodcastModalProps) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [])

  return (
    <Dialog modal={false} open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="top-[calc((100dvh-116px)/2)] flex max-h-[min(458px,calc(100dvh-148px))] w-70 flex-col gap-0 overflow-hidden rounded-lg border-0 p-0 legacy-md:top-[calc((100dvh-88px)/2)] legacy-md:h-125 legacy-md:max-h-[min(472px,calc(100dvh-120px))] legacy-md:w-120"
        overlayClassName="bottom-29 touch-none bg-black/70 supports-backdrop-filter:backdrop-blur-none legacy-md:bottom-22"
        closeLabel="關閉節目介紹"
      >
        <DialogHeader className="shrink-0 px-5 pt-7 pb-3 legacy-md:px-10">
          <DialogTitle className="pr-8 text-sm leading-[1.8] font-medium text-black legacy-md:text-lg">
            {podcast.title}
          </DialogTitle>
        </DialogHeader>
        <div className="min-h-0 overflow-y-auto overscroll-contain px-5 pb-7 legacy-md:px-10">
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

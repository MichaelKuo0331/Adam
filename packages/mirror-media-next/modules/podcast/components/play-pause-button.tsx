import { Button } from '@/components/ui/button'

type PlayPauseButtonProps = {
  isPlaying: boolean
  togglePlayPause: () => void
}

export default function PlayPauseButton({
  isPlaying,
  togglePlayPause,
}: PlayPauseButtonProps) {
  return (
    <Button
      aria-label={isPlaying ? '暫停節目' : '播放節目'}
      className="-mt-px mr-2.5 size-7.5 shrink-0 rounded-none bg-transparent p-0 hover:bg-transparent"
      onClick={togglePlayPause}
      type="button"
      variant="ghost"
    >
      <span
        aria-hidden="true"
        className={
          isPlaying
            ? 'h-4 w-3 border-x-4 border-mm-second-500'
            : 'size-0 border-y-8 border-l-12 border-y-transparent border-l-mm-second-500'
        }
      />
    </Button>
  )
}

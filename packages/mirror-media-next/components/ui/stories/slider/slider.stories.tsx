import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Slider } from '../../slider'

const meta = {
  title: 'UI/Slider',
  component: Slider,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="w-80 max-w-full">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    disabled: { control: 'boolean' },
    min: { control: 'number' },
    max: { control: 'number' },
    step: { control: 'number' },
    'aria-label': {
      control: 'text',
      description: '滑塊的螢幕閱讀器朗讀名稱。',
    },
  },
} satisfies Meta<typeof Slider>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { 'aria-label': '滑桿數值', defaultValue: [40], max: 100, step: 1 },
}

export const Disabled: Story = {
  args: { 'aria-label': '停用滑桿', defaultValue: [40], disabled: true },
}

function MediaControlsDemo() {
  const [progress, setProgress] = useState([30])
  const [volume, setVolume] = useState([80])
  const duration = 180

  return (
    <div className="grid gap-mm-xl rounded-mm-m bg-black/[0.87] p-mm-xl text-white">
      <div className="grid gap-mm-m">
        <p id="slider-media-progress-label">
          播放進度：{progress[0]} / {duration} 秒
        </p>
        <Slider
          aria-labelledby="slider-media-progress-label"
          trackClassName="bg-[#d9d9d9]"
          rangeClassName="bg-mm-second-500"
          thumbClassName="size-2.5 border-0 bg-mm-second-500 hover:ring-0"
          getAriaValueText={(_, seconds) => `${seconds} / ${duration} 秒`}
          max={duration}
          onValueChange={setProgress}
          value={progress}
        />
      </div>
      <div className="grid gap-mm-m">
        <p id="slider-media-volume-label">音量：{volume[0]}%</p>
        <Slider
          aria-labelledby="slider-media-volume-label"
          trackClassName="bg-black"
          rangeClassName="bg-white"
          thumbClassName="border-0 bg-white hover:ring-0"
          getAriaValueText={(_, value) => `${value}%`}
          onValueChange={setVolume}
          value={volume}
        />
      </div>
    </div>
  )
}

export const MediaControls: Story = { render: () => <MediaControlsDemo /> }

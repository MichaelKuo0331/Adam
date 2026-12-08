import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Input } from '../../input'
import { Label } from '../../label'

const meta = {
  title: 'UI/Input',
  component: Input,
  tags: ['autodocs'],
  args: { size: 'default' },
  render: (args) => (
    <div className="grid w-full max-w-sm gap-mm-s">
      <Label htmlFor={args.id}>搜尋關鍵字</Label>
      <Input {...args} />
    </div>
  ),
  argTypes: {
    type: {
      control: 'select',
      options: ['text', 'email', 'password', 'number', 'tel', 'url', 'search'],
    },
    disabled: {
      control: 'boolean',
    },
    hasError: {
      control: 'boolean',
    },
    size: {
      control: 'select',
      options: ['default', 'lg'],
    },
  },
} satisfies Meta<typeof Input>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { id: 'input-default-story', placeholder: '請輸入關鍵字' },
}

export const Filled: Story = {
  args: { id: 'input-filled-story', defaultValue: '已輸入的搜尋字串' },
}

export const Error: Story = {
  args: { id: 'input-error-story', defaultValue: '錯誤狀態', hasError: true },
}

export const Large: Story = {
  args: { id: 'input-large-story', placeholder: '請輸入姓名', size: 'lg' },
  render: (args) => (
    <div className="grid w-full max-w-sm gap-mm-s">
      <Label htmlFor={args.id}>姓名</Label>
      <Input {...args} />
    </div>
  ),
}

export const Disabled: Story = {
  args: { id: 'input-disabled-story', placeholder: 'Disabled', disabled: true },
}

export const Types: Story = {
  render: (args) => (
    <div className="grid w-full max-w-sm gap-mm-l">
      <div className="grid gap-mm-s">
        <Label htmlFor="input-types-text-story">文字輸入</Label>
        <Input
          {...args}
          id="input-types-text-story"
          placeholder="文字輸入"
          type="text"
        />
      </div>
      <div className="grid gap-mm-s">
        <Label htmlFor="input-types-email-story">電子信箱</Label>
        <Input
          {...args}
          id="input-types-email-story"
          placeholder="email@example.com"
          type="email"
        />
      </div>
      <div className="grid gap-mm-s">
        <Label htmlFor="input-types-password-story">密碼</Label>
        <Input
          {...args}
          id="input-types-password-story"
          placeholder="請輸入密碼"
          type="password"
        />
      </div>
      <div className="grid gap-mm-s">
        <Label htmlFor="input-types-search-story">搜尋文章</Label>
        <Input
          {...args}
          id="input-types-search-story"
          placeholder="搜尋文章"
          type="search"
        />
      </div>
      <div className="grid gap-mm-s">
        <Label htmlFor="input-types-number-story">數字</Label>
        <Input
          {...args}
          id="input-types-number-story"
          placeholder="123"
          type="number"
        />
      </div>
      <div className="grid gap-mm-s">
        <Label htmlFor="input-types-tel-story">電話</Label>
        <Input
          {...args}
          id="input-types-tel-story"
          placeholder="0912-345-678"
          type="tel"
        />
      </div>
      <div className="grid gap-mm-s">
        <Label htmlFor="input-types-url-story">網址</Label>
        <Input
          {...args}
          id="input-types-url-story"
          placeholder="https://www.mirrormedia.mg"
          type="url"
        />
      </div>
    </div>
  ),
}

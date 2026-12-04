import { useState } from 'react'
import { ChevronDownIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuPopup,
  DropdownMenuPortal,
  DropdownMenuPositioner,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

type AuthorSelectDropdownProps = {
  authors: string[]
  displayPodcastsByAuthor: (author: string) => void
}

export default function AuthorSelectDropdown({
  authors,
  displayPodcastsByAuthor,
}: AuthorSelectDropdownProps) {
  const [selectedAuthor, setSelectedAuthor] = useState(authors[0] ?? '全部')

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            aria-label={`選擇 Podcast 作者：${selectedAuthor}`}
            className="h-7 w-46 justify-between rounded border border-mm-neutral-400 bg-white px-2 py-0 text-sm leading-7 font-medium text-black hover:bg-white"
            variant="ghost"
          />
        }
      >
        {selectedAuthor}
        <ChevronDownIcon aria-hidden="true" className="size-3" />
      </DropdownMenuTrigger>
      <DropdownMenuPortal>
        <DropdownMenuPositioner align="start" sideOffset={0}>
          <DropdownMenuPopup className="max-h-[70dvh] w-46 overflow-y-auto rounded border-mm-neutral-400 p-0 text-sm font-medium">
            {authors.map((author) => (
              <DropdownMenuItem
                className="min-h-9 rounded-none px-2 py-1"
                key={author}
                onClick={() => {
                  setSelectedAuthor(author)
                  displayPodcastsByAuthor(author)
                }}
              >
                {author}
              </DropdownMenuItem>
            ))}
          </DropdownMenuPopup>
        </DropdownMenuPositioner>
      </DropdownMenuPortal>
    </DropdownMenu>
  )
}

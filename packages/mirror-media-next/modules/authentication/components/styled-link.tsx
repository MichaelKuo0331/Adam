import { cn } from '@/components/cn'
import { Link, type LinkProps } from '@/components/ui/link'

type StyledLinkProps = LinkProps

export default function StyledLink({ className, ...props }: StyledLinkProps) {
  return (
    <Link
      variant="plain"
      className={cn(
        'text-mm-second-500 underline-offset-1 active:underline',
        className
      )}
      {...props}
    />
  )
}

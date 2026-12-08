import { Input as InputPrimitive } from '@base-ui/react/input'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/components/cn'

const inputVariants = cva(
  'w-full min-w-0 border border-mm-neutral-300 bg-white px-mm-l py-mm-m font-mm-sans text-mm-neutral-800 transition-colors outline-none placeholder:text-mm-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mm-all-black focus-visible:outline-solid disabled:cursor-not-allowed disabled:bg-mm-neutral-100 disabled:text-mm-neutral-500 disabled:opacity-70',
  {
    variants: {
      size: {
        default: 'h-10 rounded-mm-s text-mm-body2',
        // 48px form fields with 18px text, as on the membership and order forms.
        lg: 'h-12 rounded-mm-m text-mm-body-l leading-normal',
      },
    },
    defaultVariants: {
      size: 'default',
    },
  }
)

type InputSize = NonNullable<VariantProps<typeof inputVariants>['size']>

// `size` names the visual size here; the native character-width attribute is unused.
type InputProps = Omit<InputPrimitive.Props, 'size'> & {
  hasError?: boolean
  size?: InputSize
}

function Input({ className, hasError = false, size, ...props }: InputProps) {
  return (
    <InputPrimitive
      {...props}
      data-slot="input"
      data-size={size ?? 'default'}
      aria-invalid={hasError || props['aria-invalid'] || undefined}
      className={cn(
        inputVariants({ size }),
        hasError &&
          'border-mm-error-500 bg-mm-error-100 focus-visible:outline-mm-error-500',
        className
      )}
    />
  )
}

export { Input, inputVariants }
export type { InputProps, InputSize }

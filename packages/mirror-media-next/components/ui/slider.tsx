import { Slider as SliderPrimitive } from '@base-ui/react/slider'

import { cn } from '@/components/cn'

type SliderProps = SliderPrimitive.Root.Props<number[]> &
  Pick<SliderPrimitive.Thumb.Props, 'getAriaLabel' | 'getAriaValueText'> & {
    trackClassName?: string
    rangeClassName?: string
    thumbClassName?: string
  }

function Slider({
  className,
  defaultValue,
  value,
  onValueChange,
  onValueCommitted,
  trackClassName,
  rangeClassName,
  thumbClassName,
  min = 0,
  max = 100,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  getAriaLabel,
  getAriaValueText,
  ...props
}: SliderProps) {
  const initialValue = defaultValue ?? [min]
  const values = value ?? initialValue
  const primitiveValue = value?.length === 1 ? value[0] : value
  const primitiveDefaultValue =
    initialValue.length === 1 ? initialValue[0] : initialValue

  return (
    <SliderPrimitive.Root
      className={cn(
        'group/slider min-w-0 data-disabled:pointer-events-none data-disabled:opacity-50 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full',
        className
      )}
      data-slot="slider"
      defaultValue={primitiveDefaultValue}
      value={primitiveValue}
      onValueChange={(nextValue, details) =>
        onValueChange?.(
          typeof nextValue === 'number' ? [nextValue] : [...nextValue],
          details
        )
      }
      onValueCommitted={(nextValue, details) =>
        onValueCommitted?.(
          typeof nextValue === 'number' ? [nextValue] : [...nextValue],
          details
        )
      }
      min={min}
      max={max}
      thumbAlignment="edge"
      {...props}
    >
      <SliderPrimitive.Control
        data-slot="slider-control"
        className="relative flex min-h-5 w-full cursor-pointer touch-none items-center select-none data-disabled:cursor-default data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-40 data-[orientation=vertical]:w-5 data-[orientation=vertical]:flex-col"
      >
        <SliderPrimitive.Track
          data-slot="slider-track"
          className={cn(
            'relative grow overflow-hidden rounded-full bg-mm-neutral-300 select-none data-[orientation=horizontal]:h-1 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1',
            trackClassName
          )}
        >
          <SliderPrimitive.Indicator
            data-slot="slider-range"
            className={cn(
              'bg-mm-second-500 select-none data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full',
              rangeClassName
            )}
          />
        </SliderPrimitive.Track>
        {values.map((_, index) => (
          <SliderPrimitive.Thumb
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={ariaDescribedBy}
            data-slot="slider-thumb"
            getAriaLabel={getAriaLabel}
            getAriaValueText={getAriaValueText}
            index={index}
            key={index}
            className={cn(
              'relative block size-3 shrink-0 cursor-pointer rounded-full border border-mm-second-500 bg-white select-none after:absolute after:-inset-2 hover:ring-2 hover:ring-mm-second-200 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-current has-[input:focus-visible]:outline-solid data-disabled:cursor-default',
              thumbClassName
            )}
          />
        ))}
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

export { Slider }
export type { SliderProps }

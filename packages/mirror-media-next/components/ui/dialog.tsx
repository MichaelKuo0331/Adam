import type { ComponentProps } from 'react'
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { XIcon } from 'lucide-react'

import { cn } from '@/components/cn'
import { Button } from '@/components/ui/button'

function Dialog(props: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger(props: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal(props: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose(props: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  ...props
}: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      className={cn(
        'fixed inset-0 isolate z-(--mm-z-shell-overlay) bg-mm-all-black/40 supports-backdrop-filter:backdrop-blur-xs',
        className
      )}
      data-slot="dialog-overlay"
      {...props}
    />
  )
}

type DialogContentProps = DialogPrimitive.Popup.Props & {
  closeLabel?: string
  overlayClassName?: string
  portalContainer?: DialogPrimitive.Portal.Props['container']
  showCloseButton?: boolean
}

function DialogContent({
  children,
  className,
  closeLabel = '關閉對話框',
  overlayClassName,
  portalContainer,
  showCloseButton = true,
  ...props
}: DialogContentProps) {
  return (
    <DialogPortal container={portalContainer}>
      <DialogOverlay className={overlayClassName} />
      <DialogPrimitive.Popup
        className={cn(
          'fixed top-1/2 left-1/2 z-(--mm-z-shell-overlay-content) grid max-h-[calc(100dvh-2rem)] w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-mm-xl overflow-y-auto rounded-mm-l border border-mm-neutral-300 bg-white p-mm-xl font-mm-sans text-mm-body2 text-mm-all-black shadow-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mm-all-black focus-visible:outline-solid sm:max-w-120',
          className
        )}
        data-slot="dialog-content"
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            render={
              <Button
                aria-label={closeLabel}
                className="absolute top-mm-m right-mm-m"
                size="icon-sm"
                variant="ghost"
              />
            }
          >
            <XIcon aria-hidden="true" />
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn('flex flex-col gap-mm-m', className)}
      data-slot="dialog-header"
      {...props}
    />
  )
}

type DialogFooterProps = ComponentProps<'div'> & {
  showCloseButton?: boolean
}

function DialogFooter({
  children,
  className,
  showCloseButton = false,
  ...props
}: DialogFooterProps) {
  return (
    <div
      className={cn(
        '-mx-mm-xl -mb-mm-xl flex flex-col-reverse gap-mm-m rounded-b-mm-l border-t border-mm-neutral-300 bg-mm-off-white p-mm-xl sm:flex-row sm:justify-end',
        className
      )}
      data-slot="dialog-footer"
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close render={<Button variant="outline" />}>
          關閉
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      className={cn('font-mm-sans text-mm-h6 text-mm-all-black', className)}
      data-slot="dialog-title"
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      className={cn(
        'font-mm-sans text-mm-body2 text-mm-neutral-600 *:[a]:underline *:[a]:underline-offset-4 *:[a]:hover:text-mm-base-700',
        className
      )}
      data-slot="dialog-description"
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
export type { DialogContentProps, DialogFooterProps }

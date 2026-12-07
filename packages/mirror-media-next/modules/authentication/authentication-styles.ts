/**
 * Legacy sizes the authentication pages keep on top of the shared primitives.
 * Colors come from the design tokens; focus, disabled and loading behavior
 * stay with components/ui.
 */

// 48px fields with 18px text. An invalid field keeps the white fill and only
// turns its border red.
export const authenticationInputClassName =
  'h-12 rounded-mm-m border-mm-neutral-400 bg-white text-mm-body-l leading-normal text-mm-neutral-800 placeholder:text-mm-neutral-400 focus:border-mm-neutral-800 active:border-mm-neutral-800 aria-invalid:border-mm-error-500'

// 18px button text that does not sink when pressed.
export const authenticationButtonClassName =
  'text-mm-body-l leading-normal font-medium active:not-aria-[haspopup]:translate-y-0'

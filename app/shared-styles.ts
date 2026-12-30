/** Tailwind classes that several pages use */

export const containerStyles = "mx-auto w-full max-w-6xl px-5 sm:px-8";

const buttonStyles =
  "inline-flex min-h-12 items-center justify-center rounded-[10px] px-4 sm:px-6 font-medium transition-colors";

export const primaryButtonStyles = `${buttonStyles} bg-accent text-background hover:bg-accent/90`;

export const secondaryButtonStyles = `${buttonStyles} border border-white/20 text-foreground hover:border-accent hover:text-accent`;

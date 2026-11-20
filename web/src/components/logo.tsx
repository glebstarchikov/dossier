import type { ComponentProps } from "react";

/**
 * The Dossier mark: a folder. Gleb's artwork (public/logo.svg), drawn inline so it takes
 * the accent colour from the theme and its stripe shows whatever surface it sits on.
 */
export function Logo(props: ComponentProps<"svg">) {
  return (
    <svg viewBox="96 96 320 320" aria-hidden="true" {...props}>
      <path
        className="fill-primary"
        d="M104 162A26 26 0 0 1 130 136H214L246 168H376A32 32 0 0 1 408 200V344A32 32 0 0 1 376 376H136A32 32 0 0 1 104 344Z"
      />
      <rect x="104" y="206" width="304" height="10" className="fill-sidebar" />
    </svg>
  );
}

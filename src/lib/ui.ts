/** Shared pill button and field styles matching the landing page aesthetic. */
const base =
  "inline-flex items-center justify-center gap-2 rounded-full text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50";

export const btn = {
  primary: `${base} bg-accent px-5 py-2.5 text-white shadow-sm hover:bg-accent-hover`,
  dark: `${base} bg-ink px-5 py-2.5 text-white hover:opacity-90`,
  secondary: `${base} border border-line-strong bg-white px-5 py-2.5 text-ink hover:bg-sunken`,
  outlineAccent: `${base} border border-accent bg-white px-5 py-2.5 text-accent hover:bg-accent hover:text-white`,
  accent: `${base} bg-accent px-5 py-2.5 text-white shadow-sm hover:bg-accent-hover`,
  nightPrimary: `${base} bg-accent px-4 py-2 text-white hover:bg-accent-bright`,
  nightSecondary: `${base} border border-night-line bg-night-2 px-4 py-2 text-night-ink hover:bg-night-3`,
};

export const field =
  "w-full rounded-xl border border-line-strong bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-3 transition-colors focus:border-accent focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent";

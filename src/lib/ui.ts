/** Shared Sketch-style glossy dark & crisp white button and field styles. */
const base =
  "inline-flex items-center justify-center gap-2 rounded-2xl text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50";

export const btn = {
  primary: `${base} sketch-btn-dark px-5 py-2.5 text-white`,
  dark: `${base} sketch-btn-dark px-5 py-2.5 text-white`,
  secondary: `${base} border border-black/10 bg-white px-5 py-2.5 text-ink shadow-[0_1px_2px_rgba(0,0,0,0.06)] hover:bg-[#fafaf9]`,
  outlineAccent: `${base} border border-accent/40 bg-white px-5 py-2.5 text-accent hover:bg-accent-soft`,
  accent: `${base} bg-accent px-5 py-2.5 text-white shadow-sm hover:bg-accent-hover`,
  nightPrimary: `${base} bg-white px-4 py-2 text-[#151515] shadow-sm hover:bg-[#ececef]`,
  nightSecondary: `${base} border border-night-line bg-night-2 px-4 py-2 text-night-ink hover:bg-night-3`,
};

export const field =
  "w-full rounded-xl border border-black/12 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-3 shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)] transition-colors focus:border-accent focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent";

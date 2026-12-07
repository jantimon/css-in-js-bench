import React from "react";

// Map a lane dirname to its technology logo (mirrored into assets/logos/ by report.tsx).
// A mark belongs to the library, not the lane, so every yak-react* and yak-solid* lane shares
// the yak mark, the cn / tailwind-merge lanes share the Tailwind mark, the Panda
// lanes share the Panda mark, and both vanilla baselines share the vanilla mark. Anything
// unmapped renders label-only.
export function logoFor(tech: string): string | null {
  if (tech.startsWith("yak-react") || tech.startsWith("yak-solid")) return "assets/logos/yak.svg";
  if (tech === "tailwind-merge" || tech === "cn" || tech === "cn-solid") return "assets/logos/tailwind.avif";
  if (tech === "panda" || tech === "panda-props" || tech === "panda-recipe") return "assets/logos/panda.avif";
  if (tech === "bamboo" || tech === "bamboo-solid") return "assets/logos/bamboo.png";
  if (tech.startsWith("stylex")) return "assets/logos/stylex.avif";
  if (tech === "emotion") return "assets/logos/emotion.avif";
  if (tech === "goober") return "assets/logos/goober.avif";
  if (tech === "vanilla" || tech === "vanilla-solid") return "assets/logos/vanilla.avif";
  if (tech === "styled-components") return "assets/logos/styled-components.avif";
  if (tech.startsWith("plumeria")) return "assets/logos/plumeria.avif";
  if (tech === "coulis" || tech === "coulis-solid") return "assets/logos/coulis.svg";
  return null;
}

// Map a lane dirname to its library's website, so a reader can discover it by clicking its
// name. Keyed by library like logoFor; anything unmapped (the vanilla baselines) renders as
// plain text.
export function homepageFor(tech: string): string | null {
  if (tech.startsWith("yak-react") || tech.startsWith("yak-solid")) return "https://yak.style/";
  if (tech === "tailwind-merge") return "https://github.com/dcastil/tailwind-merge";
  if (tech === "cn" || tech === "cn-solid") return "https://github.com/shadcn-ui/cn";
  if (tech === "panda" || tech === "panda-props" || tech === "panda-recipe") return "https://panda-css.com/";
  if (tech === "bamboo" || tech === "bamboo-solid") return "https://bamboocss.com/";
  if (tech.startsWith("stylex")) return "https://stylexjs.com/";
  if (tech === "emotion") return "https://emotion.sh/";
  if (tech === "goober") return "https://goober.js.org/";
  if (tech === "styled-components") return "https://styled-components.com/";
  if (tech.startsWith("plumeria")) return "https://plumeria.dev/";
  if (tech === "coulis" || tech === "coulis-solid") return "https://adbayb.github.io/coulis/";
  return null;
}

// Names a technology may go by in analysis prose → lane dirname (for logoFor). Whole-word
// matched by Prose; longest alias wins. Deliberately no bare "yak"/"styled"/"tailwind" — too
// collision-prone in running text.
export const TECH_ALIASES: Record<string, string> = {
  "styled-components": "styled-components",
  "@yak/react": "yak-react",
  "yak-react": "yak-react",
  "tailwind-merge": "tailwind-merge",
  cn: "cn",
  stylex: "stylex",
  StyleX: "stylex",
  emotion: "emotion",
  Emotion: "emotion",
  goober: "goober",
  Goober: "goober",
  panda: "panda",
  Panda: "panda",
  bamboo: "bamboo",
  Bamboo: "bamboo",
  plumeria: "plumeria",
  Plumeria: "plumeria",
  vanilla: "vanilla",
  "@yak/solid": "yak-solid",
  "vanilla-solid": "vanilla-solid",
  "yak-solid": "yak-solid",
  "yak-solid-nofold": "yak-solid-nofold",
  "stylex-solid": "stylex-solid",
  "cn-solid": "cn-solid",
  "plumeria-solid": "plumeria-solid",
  "bamboo-solid": "bamboo-solid",
  "coulis-solid": "coulis-solid",
};

// A technology's logo (when one is mapped) followed by its label text. The <img> is decorative
// — the label carries the name — so alt is empty. Rendered inline so it drops into a bar label,
// pill, or sidebar button without breaking text-ellipsis or alignment. The label links to the
// library's website when one is mapped; pass link={false} inside a <button> (nested interactive
// content is invalid HTML and would steal the button's click).
export function TechLabel({ tech, label, link = true }: { tech: string; label: string; link?: boolean }) {
  const logo = logoFor(tech);
  const href = link ? homepageFor(tech) : null;
  return (
    <>
      {logo ? <img className="tech-logo" src={logo} alt="" loading="lazy" /> : null}
      {href ? (
        <a className="tl-text tl-link" href={href} title={`${label} website`} target="_blank" rel="noopener noreferrer">{label}</a>
      ) : (
        <span className="tl-text" title={label}>{label}</span>
      )}
    </>
  );
}

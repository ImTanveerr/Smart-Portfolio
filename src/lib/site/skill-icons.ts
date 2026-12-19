import * as simpleIcons from "simple-icons";

// Server only: this loads every logo in the package, and the page passes just
// the matching ones to the browser.
export type SkillIcon = { path: string; color: string | null };

const normalize = (name: string) =>
  name
    .toLowerCase()
    .replace(/\+/g, "plus")
    .replace(/#/g, "sharp")
    .replace(/[^a-z0-9]/g, "");

const iconsByName = new Map(
  Object.values(simpleIcons)
    // Some loaders add an extra "default" entry that isn't an icon.
    .filter((icon) => "title" in icon)
    .map((icon) => [normalize(icon.title), icon] as const)
);

// Common names that differ from the logo's official title.
const ALIASES: Record<string, string> = {
  postgres: "postgresql",
  tailwind: "tailwindcss",
  html: "html5",
  css3: "css",
  mongo: "mongodb",
  reduxtoolkit: "redux",
  rtkquery: "redux",
  tanstackquery: "reactquery",
  shadcn: "shadcnui",
  nextauth: "authjs",
};

// Near-black and near-white logos would vanish in one of the two themes, so
// those return no color and are drawn in the text color instead.
function brandColor(hex: string): string | null {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness < 70 || brightness > 225 ? null : `#${hex}`;
}

export function getSkillIcon(name: string): SkillIcon | null {
  const key = normalize(name);
  const icon = [ALIASES[key], key, `${key}js`, key.replace(/js$/, "")]
    .map((candidate) => candidate && iconsByName.get(candidate))
    .find(Boolean);

  return icon ? { path: icon.path, color: brandColor(icon.hex) } : null;
}

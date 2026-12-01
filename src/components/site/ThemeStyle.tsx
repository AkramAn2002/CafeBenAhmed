import type { SettingsDTO } from "@/lib/types";

const isHex = (v: string) => /^#[0-9a-fA-F]{6}$/.test(v);

/** Injecte les couleurs choisies dans l'espace admin sous forme de variables CSS. */
export function ThemeStyle({ theme }: { theme: SettingsDTO["theme"] }) {
  const vars = [
    isHex(theme.primary) && `--brand:${theme.primary}`,
    isHex(theme.accent) && `--accent:${theme.accent}`,
    isHex(theme.background) && `--bg:${theme.background}`,
    isHex(theme.foreground) && `--fg:${theme.foreground}`,
  ]
    .filter(Boolean)
    .join(";");
  return <style>{`:root{${vars}}`}</style>;
}

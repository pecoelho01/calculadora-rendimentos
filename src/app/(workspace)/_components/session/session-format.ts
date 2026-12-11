/** "ana.silva@…" gives "AS"; a single-word local part gives its first two letters. */
export function emailInitials(email: string | undefined): string {
  const localPart = email?.split("@")[0] ?? "";
  const words = localPart.split(/[._+-]+/).filter(Boolean);

  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();

  return localPart.slice(0, 2).toUpperCase() || "?";
}

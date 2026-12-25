/**
 * A guess, from 0 to 1, that text was typed in an old Sinhala font.
 * It counts words with symbols or capitals in places English does not put them.
 */
export function looksLegacy(text: string): number {
  const words = text.split(/\s+/).filter((w) => /[^\d.,:;()/%+-]/.test(w));
  if (words.length === 0) return 0;
  const odd = words.filter((w) => {
    if (/[\u0d80-\u0dff]/.test(w)) return false;
    if (/^(?:https?:|www\.)|@[a-z0-9-]+\.[a-z]/i.test(w)) return false;
    return (
      /[\u00a1-\u00ff\u0152-\u0192\u02c6\u02dc\u2020-\u203a]/.test(w.replace(/[’“”‘–—…•]/g, "")) ||
      /[A-Za-z][;<>|[\]{}=~`@#$^&*_+\\%][A-Za-z;,.]?/.test(w) ||
      /^[;<>|[\]{}~`^\\,.][A-Za-z]/.test(w) ||
      /[a-z][A-Z](?![a-z]{2})/.test(w)
    );
  });
  return odd.length / words.length;
}

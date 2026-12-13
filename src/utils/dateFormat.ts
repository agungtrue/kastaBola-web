export function formatMatchDateWib(rawDate?: string | Date | null): string {
  if (!rawDate) return "";

  if (typeof rawDate === "string") {
    const dateOnlyMatch = rawDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (dateOnlyMatch) {
      const [, y, m, d] = dateOnlyMatch;
      return new Date(
        Number(y),
        Number(m) - 1,
        Number(d),
        12,
        0,
        0,
      ).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    }
  }

  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return "";

  return parsed.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
}

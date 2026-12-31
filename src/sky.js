export function skyFor(code) {
  if (code == null) return "neutral";
  if (code <= 1) return "clear";
  if (code <= 3) return "cloud";
  if (code < 50) return "fog";
  if (code >= 95) return "storm";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  return "rain";
}
export function isNewYear(day) {
  return day.endsWith("-01-01");
}

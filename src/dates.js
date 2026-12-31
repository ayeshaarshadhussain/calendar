export const iso = (d) =>
  [d.getFullYear(), d.getMonth() + 1, d.getDate()]
    .map((x) => String(x).padStart(2, "0"))
    .join("-");
export const format = (date, options = { month: "long", day: "numeric" }) =>
  new Date(date + "T12:00").toLocaleDateString("en-US", options);
export const initial = (now) =>
  now.getFullYear() < 2027 ? "2027-01-01" : iso(now);

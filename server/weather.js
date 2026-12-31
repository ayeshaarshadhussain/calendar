const identification =
  "Daybloom/1.0 https://daybloom-2027.ayesha-arsha-3589.chatgpt.site";
const memo = new Map();
async function get(url, ttl) {
  const known = memo.get(url);
  if (known && known.until > Date.now()) return known.value;
  const result = await fetch(url, {
    headers: { "User-Agent": identification, Accept: "application/json" },
    signal: AbortSignal.timeout(8500),
  });
  if (!result.ok || result.status === 204) throw Error(String(result.status));
  const value = await result.json();
  if (memo.size > 30) memo.clear();
  memo.set(url, {
    value,
    until: Math.max(
      Date.now() + ttl,
      Date.parse(result.headers.get("expires")) || 0,
    ),
  });
  return value;
}
export async function weather(query) {
  const q = new URLSearchParams(query);
  if (!q.get("lat") || !q.get("lon")) return { error: "Missing location" };
  const lat = +q.get("lat"),
    lon = +q.get("lon");
  if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180))
    return { error: "Invalid location" };
  const series = await get(
    "https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=" +
      lat.toFixed(2) +
      "&lon=" +
      lon.toFixed(2),
    600000,
  )
    .then((r) =>
      r.properties.timeseries.slice(0, 130).map(({ time, data }) => {
        let x = data.instant.details;
        return [
          time,
          x.air_temperature,
          x.relative_humidity,
          x.wind_speed,
          (data.next_1_hours || data.next_6_hours)?.summary.symbol_code,
        ];
      }),
    )
    .catch((e) => {
      console.error("Weather fetch", e.message.slice(0, 90));
      return null;
    });
  return { series };
}

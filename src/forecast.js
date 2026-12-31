import tz from "tz-lookup";
function code(s = "") {
  if (!s) return 3;
  if (s.includes("thunder")) return 95;
  if (/snow|sleet/.test(s)) return 71;
  if (s.includes("rain")) return 61;
  if (s.includes("fog")) return 45;
  if (s.includes("clearsky")) return 0;
  if (s.includes("fair")) return 1;
  if (s.includes("partly")) return 2;
  return 3;
}
export function prepare({ series }, city) {
  const timezone = tz(city.latitude, city.longitude);
  const fmt = new Intl.DateTimeFormat("sv-SE", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const when = (t) => fmt.format(new Date(t));
  const now = Date.now();
  const samples = (series || []).filter((x) => Number.isFinite(x[1]));
  const point = samples.reduce(
    (a, x) =>
      !a || Math.abs(Date.parse(x[0]) - now) < Math.abs(Date.parse(a[0]) - now)
        ? x
        : a,
    null,
  );
  if (!point || Math.abs(Date.parse(point[0]) - now) > 5400000) {
    throw Error();
  }
  const [time, temp, rh, speed, symbol] = point;
  const current = {
    time: when(time),
    temperature_2m: temp,
    relative_humidity_2m: Math.round(rh),
    wind_speed_10m: Math.round(speed * 3.6),
    weather_code: code(symbol),
    is_day: !symbol?.endsWith("_night"),
  };
  let vapor = (rh / 100) * 6.105 * Math.exp((17.27 * temp) / (237.7 + temp));
  current.apparent_temperature = Math.round(
    temp + 0.33 * vapor - 0.7 * speed - 4,
  );
  const daily = {};
  for (let [at, t, , , s] of samples) {
    const day = when(at).slice(0, 10);
    if (day < when(now).slice(0, 10) || Date.parse(at) < Date.parse(time))
      continue;
    let d = (daily[day] ??= { day, high: t, low: t, weather: 0 });
    d.high = Math.max(d.high, t);
    d.low = Math.min(d.low, t);
    if (s) d.weather = Math.max(d.weather, code(s));
  }
  return {
    timezone,
    current,
    daily: Object.values(daily).slice(0, 5),
  };
}

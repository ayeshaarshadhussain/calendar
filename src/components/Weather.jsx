import { prepare } from "../forecast";
import React, { useState, useEffect, useRef } from "react";
import {
  Sun,
  Moon,
  CloudSun,
  Cloud,
  CloudRain,
  CloudLightning,
  Snowflake,
  CloudFog,
  MapPin,
  RefreshCw,
  X,
  Search,
} from "lucide-react";
import "./Weather.css";
const cities = [
  ["Karachi", 24.86, 67.01],
  ["Lahore", 31.55, 74.34],
  ["Islamabad", 33.69, 73.04],
  ["Peshawar", 34.01, 71.58],
  ["Quetta", 30.18, 66.98],
  ["Hyderabad", 25.4, 68.37],
].map(([name, latitude, longitude]) => ({
  name,
  latitude,
  longitude,
  country: "Pakistan",
}));
function condition({ weather_code: c, is_day }) {
  if (c === 0) return [is_day ? Sun : Moon, "Clear"];
  if (c < 3) return [is_day ? CloudSun : Cloud, "Partly cloudy"];
  if (c === 3) return [Cloud, "Overcast"];
  if (c < 50) return [CloudFog, "Fog"];
  if (c >= 95) return [CloudLightning, "Thunderstorms"];
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return [Snowflake, "Snow"];
  return [CloudRain, c < 60 ? "Drizzle" : "Rain"];
}
async function request(url, signal) {
  let res = await fetch(url, { signal, cache: "no-store" });
  if (!res.ok) throw Error();
  return res.json();
}
export default function Weather({
  city: savedCity = cities[0],
  report,
  choose,
}) {
  const [nearby, locate] = useState(null),
    city = nearby || savedCity;
  const [info, show] = useState(null),
    [attempt, retry] = useState(0),
    [matches, list] = useState(cities),
    [message, tell] = useState(""),
    [waiting, wait] = useState(false),
    [refreshing, loading] = useState(false),
    [failed, fail] = useState(false);
  const modal = useRef(),
    search = useRef(),
    details = useRef(),
    gps = useRef(0);
  function local() {
    if (!navigator.geolocation) {
      tell("Location unavailable. Search your area instead.");
      return;
    }
    let id = ++gps.current;
    wait(true);
    tell("Waiting for location…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (id !== gps.current) return;
        locate({
          name: "My area",
          latitude: +coords.latitude.toFixed(2),
          longitude: +coords.longitude.toFixed(2),
        });
        modal.current.close();
      },
      () => {
        if (id === gps.current) {
          wait(false);
          tell("Location unavailable. Allow location or search your area.");
        }
      },
      { timeout: 12000, maximumAge: 60000 },
    );
  }
  useEffect(() => {
    show(null);
    report(null);
  }, [city, report]);
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    loading(true);
    fail(false);
    const timer = setTimeout(() => controller.abort(), 16000);
    const query = new URLSearchParams({
      lat: city.latitude.toFixed(2),
      lon: city.longitude.toFixed(2),
    });
    request("/api/weather?" + query, controller.signal)
      .catch(() => ({}))
      .then(async (raw) => {
        if (!raw.series?.length) {
          try {
            const resp = await fetch(
              "https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=" +
                query.get("lat") +
                "&lon=" +
                query.get("lon"),
              { signal: controller.signal },
            );
            const data = await resp.json();
            raw.series = data.properties.timeseries.map(({ time, data }) => {
              const x = data.instant.details;
              return [
                time,
                x.air_temperature,
                x.relative_humidity,
                x.wind_speed,
                (data.next_1_hours || data.next_6_hours)?.summary.symbol_code,
              ];
            });
          } catch {}
        }
        const result = prepare(raw, city);
        if (active) {
          show(result);
          report(result.current || null);
        }
      })
      .catch(() => {
        if (active) fail(true);
      })
      .finally(() => {
        clearTimeout(timer);
        if (active) loading(false);
      });
    let interval = setInterval(() => retry((x) => x + 1), 900000);
    const focus = () => {
      if (!document.hidden) retry((x) => x + 1);
    };
    document.addEventListener("visibilitychange", focus);
    return () => {
      active = false;
      clearTimeout(timer);
      clearInterval(interval);
      controller.abort();
      document.removeEventListener("visibilitychange", focus);
    };
  }, [city, attempt, report]);
  async function find(e) {
    e.preventDefault();
    let q = new FormData(e.target).get("q").trim();
    search.current?.abort();
    if (q.length < 2) {
      list(cities);
      tell("Enter at least two letters.");
      return;
    }
    let controller = (search.current = new AbortController());
    let timer = setTimeout(() => controller.abort(), 10000);
    tell("Searching…");
    try {
      let { features } = await request(
        "https://photon.komoot.io/api/?limit=6&lang=en&q=" +
          encodeURIComponent(q),
        controller.signal,
      );
      if (search.current === controller) {
        const results = features.length
          ? features.map(({ properties: p, geometry: g }) => ({
              name: p.name || p.city,
              admin1: p.state,
              country: p.country,
              latitude: g.coordinates[1],
              longitude: g.coordinates[0],
            }))
          : null;
        list(results || cities);
        tell(results ? "" : "No matches. Try another city.");
      }
    } catch {
      if (search.current === controller) {
        list(cities);
        tell("Search unavailable. Choose a city below.");
      }
    } finally {
      clearTimeout(timer);
    }
  }
  let c = info?.current,
    d = info?.daily,
    [Icon, label] = c ? condition(c) : [CloudSun, ""];
  return (
    <section className="weather">
      <button
        onClick={() => {
          list(cities);
          tell("");
          modal.current.showModal();
        }}
        title="Change city"
      >
        <MapPin />
        {city.name}
        <Search />
      </button>
      <button
        className="reading"
        aria-label="Weather details"
        onClick={() => details.current.showModal()}
      >
        <Icon />
        {c ? (
          <>
            <b>{c.temperature_2m.toFixed(1)}°C</b>
            {label}
          </>
        ) : failed ? (
          "Weather unavailable"
        ) : (
          "Checking weather…"
        )}
      </button>
      {c && (
        <span>
          Feels like {c.apparent_temperature}° · Humidity{" "}
          {c.relative_humidity_2m}%
        </span>
      )}
      <button
        className="forecastBtn"
        onClick={() => details.current.showModal()}
      >
        5-day forecast
      </button>
      <button
        aria-label="Refresh weather"
        disabled={refreshing}
        onClick={() => retry((x) => x + 1)}
      >
        <RefreshCw />
        {refreshing ? "Updating" : failed ? "Retry" : ""}
      </button>
      {failed && c && <small>Last available · {c.time}</small>}
      <dialog ref={details} className="forecast">
        <div className="row">
          <h2>{city.name}</h2>
          <button
            className="add"
            aria-label="Close forecast"
            onClick={() => details.current.close()}
          >
            <X />
          </button>
        </div>
        {c ? (
          <>
            <p>
              {failed ? "Last available · " : ""}
              Area estimate · {c.time} · {info.timezone}
            </p>
            <div className="reading">
              <Icon />
              <b>{c.temperature_2m.toFixed(1)}°C</b>
              {label}
            </div>
            <p>
              Feels like {c.apparent_temperature}°C · Wind {c.wind_speed_10m}{" "}
              km/h · Humidity {c.relative_humidity_2m}%
            </p>
            <h3>5-day forecast</h3>
            {d.map(({ day, high, low, weather }, i) => {
              const [Symbol, desc] = condition({
                weather_code: weather,
                is_day: 1,
              });
              return (
                <div className="forecastDay" key={day}>
                  <strong>
                    {new Date(day + "T12:00").toLocaleDateString("en-GB", {
                      month: "short",
                      day: "numeric",
                    })}
                  </strong>
                  <Symbol />
                  <span>{desc}</span>
                  <b>
                    {Math.round(high)}° / {Math.round(low)}°
                  </b>
                </div>
              );
            })}
            <p>
              Today’s range covers the remaining hours. The other days use
              forecast samples. Temperatures can vary across neighbourhoods.
            </p>
            <details>
              <summary>Data credits</summary>
              <p>
                Adapted from MET Norway Locationforecast under{" "}
                <a
                  href="https://creativecommons.org/licenses/by/4.0/"
                  target="_blank"
                  rel="noreferrer"
                >
                  CC BY 4.0
                </a>
                . Daybloom calculates daily ranges and apparent temperature.
                Place search by Photon, © OpenStreetMap contributors.
              </p>
            </details>
            <p></p>
          </>
        ) : (
          <p>
            {failed
              ? "Forecast unavailable. Check your connection and retry."
              : "Loading forecast…"}
          </p>
        )}
        <button
          className="primary"
          disabled={refreshing}
          onClick={() => retry((x) => x + 1)}
        >
          <RefreshCw />
          {refreshing ? "Updating…" : "Refresh"}
        </button>
      </dialog>
      <dialog
        ref={modal}
        onClose={() => {
          gps.current++;
          wait(false);
          search.current?.abort();
          modal.current.querySelector("form").reset();
        }}
      >
        <div className="row">
          <h2>Weather location</h2>
          <button
            className="add"
            aria-label="Close"
            onClick={() => modal.current.close()}
          >
            <X />
          </button>
        </div>
        <button className="nearby" disabled={waiting} onClick={local}>
          <MapPin />
          Use my location
        </button>
        <p>
          Shares rounded coordinates with MET Norway for this session only. Or
          search by city.
        </p>
        <form onSubmit={find} className="row">
          <input placeholder="Search any city" name="q" />
          <button className="primary" aria-label="Search">
            <Search />
          </button>
        </form>
        <p>{message}</p>
        {matches.map(({ name, admin1, country, latitude, longitude }) => (
          <button
            key={name + latitude + "," + longitude}
            onClick={() => {
              locate(null);
              choose({ name, latitude, longitude, country });
              modal.current.close();
            }}
          >
            {[name, admin1, country].filter(Boolean).join(", ")}
          </button>
        ))}
      </dialog>
    </section>
  );
}

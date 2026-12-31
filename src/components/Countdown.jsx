import { MonthPicker } from "./Season";
import React from "react";
import "./Countdown.css";
export default function Countdown({
  now,
  month,
  year: selectedYear,
  set,
  sky,
  night,
  preview,
}) {
  let year = now.getFullYear(),
    first = now.getMonth() === 0 && now.getDate() === 1;
  let t = Math.ceil((new Date(year + 1, 0, 1) - now) / 1000);
  return (
    <section className="hero">
      <div
        className="photo"
        style={{
          backgroundPosition:
            (month % 2 ? 99 : 1) +
            "% " +
            ((Math.floor(month / 2) * 105 + 2.5) / 530) * 100 +
            "%",
        }}
      />
      <div className="drops" aria-hidden>
        {["rain", "storm", "snow"].includes(sky) &&
          Array.from({ length: 100 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 37) % 100) + "%",
                animationDelay: -i * 0.317 + "s",
              }}
            />
          ))}
      </div>
      <div className="intro">
        <h1>{first ? "Happy New Year!" : "Hello, " + (year + 1) + "!"}</h1>
        {first ? (
          <strong>Welcome to {year} ✨</strong>
        ) : (
          <>
            <div className="caption">NEW YEAR COUNTDOWN</div>
            <div className="time">
              {[
                Math.floor(t / 86400),
                Math.floor(t / 3600) % 24,
                Math.floor(t / 60) % 60,
                t % 60,
              ].map((n, i) => (
                <div key={i}>
                  {String(n).padStart(2, "0")}
                  <small>{["Days", "Hours", "Minutes", "Seconds"][i]}</small>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      <MonthPicker month={month} year={selectedYear} set={set} />
      <button className="previewWish" onClick={preview}>
        {first ? "See wish again" : "Preview New Year wish"} ✨
      </button>
    </section>
  );
}

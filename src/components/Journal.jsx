import React, { useState } from "react";
import { Lock, MailOpen, ChartColumn } from "lucide-react";
import { format } from "../dates";
import "./Journal.css";
const moods = ["Great", "Good", "Okay", "Low", "Rough"],
  faces = ["😄", "🙂", "😐", "😔", "😢"],
  habits = ["Coding", "Reading", "Exercise"];
export function Tracker({ data, set, today }) {
  const [day, pick] = useState(today);
  let entries = data.entries || {},
    entry = entries[day] || {},
    month = day.slice(0, 7);
  function edit(values) {
    set({ entries: { ...entries, [day]: { ...entry, ...values } } });
  }
  let records = Object.entries(entries)
    .filter(([key]) => key.startsWith(month))
    .map(([, v]) => v);
  let days = new Date(+day.slice(0, 4), +day.slice(5, 7), 0).getDate();
  return (
    <div className="journal panel">
      <div className="row">
        <h2>Daily check-in</h2>
        <input
          type="date"
          aria-label="Check-in date"
          max={today}
          value={day}
          onChange={(e) => {
            let d = e.target.value;
            if (d && d <= today) pick(d);
          }}
        />
        <button onClick={() => pick(today)}>Today</button>
      </div>
      <p>{format(day, { weekday: "long", month: "long", day: "numeric" })}</p>
      <h3>How are you feeling?</h3>
      <div className="feel">
        {moods.map((name, i) => (
          <button
            key={name}
            aria-pressed={entry.mood === name}
            onClick={() => edit({ mood: entry.mood === name ? null : name })}
          >
            <span>{faces[i]}</span>
            {name}
          </button>
        ))}
      </div>
      <h3>Habits · {format(day, { month: "long", year: "numeric" })}</h3>
      {habits.map((h) => {
        let count = records.filter((r) => r[h]).length;
        return (
          <label key={h} className="habit">
            <input
              type="checkbox"
              checked={!!entry[h]}
              onChange={() => edit({ [h]: !entry[h] })}
            />
            {h}
            <progress max={days} value={count} />
            <small>
              {count}/{days} days
            </small>
          </label>
        );
      })}
      <label>
        One thing I achieved
        <textarea
          placeholder="A small win counts too…"
          value={entry.win || ""}
          onChange={(e) => edit({ win: e.target.value })}
        />
      </label>
    </div>
  );
}
export function Capsule({ data, set, today }) {
  let [draft, write] = useState(""),
    unlocked = today >= "2027-12-31";
  return (
    <section className="journal panel">
      <h2>{unlocked ? <MailOpen /> : <Lock />} Time capsule</h2>
      <p>31 December 2027</p>
      {unlocked ? (
        <div className="letter">
          {data.letter || "No letter was sealed for this date."}
        </div>
      ) : data.letter ? (
        <>
          <h3>Your letter is sealed.</h3>
          <p>
            Open this site in the same browser on 31 December 2027. Clearing
            site data will erase your letter.
          </p>
        </>
      ) : (
        <>
          <label>
            Dear future me,
            <textarea
              placeholder="What do you hope you’ll remember?"
              value={draft}
              onChange={(e) => write(e.target.value)}
            />
          </label>
          <p>
            The planner will hide your letter until the date above. This is a
            visual lock. The text remains in browser storage on this device.
          </p>
          <button
            className="primary"
            disabled={!draft.trim()}
            onClick={() => {
              if (
                confirm(
                  "Seal this letter until 31 December 2027? You cannot edit it in the planner once sealed.",
                )
              )
                set({ letter: draft });
            }}
          >
            Seal my letter
          </button>
        </>
      )}
    </section>
  );
}
export function Review({ data, today }) {
  let [year, change] = useState("2027");
  let entries = Object.entries(data.entries || {})
    .filter(([d]) => d.startsWith(year + "-"))
    .sort(([a], [b]) => b.localeCompare(a));
  let wins = entries.filter(([, v]) => v.win?.trim());
  return (
    <section className="panel journal">
      <div className="row">
        <h2>
          <ChartColumn /> Year in review
        </h2>
        <select
          aria-label="Review year"
          value={year}
          onChange={(e) => change(e.target.value)}
        >
          {[
            ...new Set([
              "2027",
              "2026",
              today.slice(0, 4),
              ...Object.keys(data.entries || {}).map((d) => d.slice(0, 4)),
            ]),
          ].map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
      </div>
      <p>
        {
          Object.keys(data.notes).filter(
            (d) => d.startsWith(year + "-") && data.notes[d].trim(),
          ).length
        }{" "}
        days with work notes · {wins.length} achievements
      </p>
      <div className="feel">
        {habits.map((h) => (
          <article key={h}>
            <h2>{entries.filter(([, v]) => v[h]).length}</h2>
            {h} days
          </article>
        ))}
      </div>
      <h3>Mood history</h3>
      <div className="feel">
        {moods.map((m, i) => (
          <article key={m}>
            {faces[i]} {m}
            <strong>{entries.filter(([, v]) => v.mood === m).length}</strong>
          </article>
        ))}
      </div>
      <h3>My achievements</h3>
      {wins.length ? (
        wins.map(([d, e]) => (
          <div className="letter" key={d}>
            <b>{format(d)}</b>
            <p>{e.win}</p>
          </div>
        ))
      ) : (
        <p>Record a win in Daily check-in to see it here.</p>
      )}
    </section>
  );
}

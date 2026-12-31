import React from "react";
import {
  ChevronLeft,
  ChevronRight,
  Grid2X2,
  List,
  Cake,
  Plus,
} from "lucide-react";
import { iso, format } from "../dates";
import "./Calendar.css";
export default function Calendar({ data, set, open, today }) {
  let { selected, list, notes, birthdays } = data,
    d = new Date(selected + "T12:00"),
    y = d.getFullYear(),
    m = d.getMonth(),
    start = new Date(y, m, 1).getDay(),
    count = new Date(y, m + 1, 0).getDate();
  function move(n) {
    set({ selected: iso(new Date(y, m + n, 1)) });
  }
  return (
    <section className="panel calendar">
      <div className="row controls">
        <h2>{format(selected, { month: "long", year: "numeric" })}</h2>
        <button aria-label="Previous month" onClick={() => move(-1)}>
          <ChevronLeft />
        </button>
        <button aria-label="Next month" onClick={() => move(1)}>
          <ChevronRight />
        </button>
        <button className="today" onClick={() => set({ selected: today })}>
          Today
        </button>
        <div className="toggle">
          <button
            aria-label="Month grid"
            className={!list ? "on" : ""}
            onClick={() => set({ list: false })}
          >
            <Grid2X2 />
          </button>
          <button
            aria-label="Diary list"
            className={list ? "on" : ""}
            onClick={() => set({ list: true })}
          >
            <List />
          </button>
        </div>
      </div>
      <div className={list ? "diary" : "grid"}>
        {!list &&
          "Sun Mon Tue Wed Thu Fri Sat"
            .split(" ")
            .map((s) => <strong key={s}>{s}</strong>)}
        {Array.from(
          { length: list ? count : Math.ceil((count + start) / 7) * 7 },
          (_, i) => {
            let date = new Date(y, m, i + 1 - (list ? 0 : start)),
              key = iso(date),
              names = birthdays
                .filter((b) => b.date.slice(5) === key.slice(5))
                .map((b) => b.name),
              holiday = key.endsWith("01-01");
            return (
              <button
                key={key}
                className={
                  "day " +
                  (key === selected ? "chosen " : "") +
                  (m !== date.getMonth() ? "other " : "") +
                  (key === today ? "current" : "")
                }
                onClick={() => {
                  set({ selected: key });
                  open("Work notes", key);
                }}
              >
                <b>{date.getDate()}</b>
                {list && <span>{format(key, { weekday: "short" })}</span>}
                {holiday && <em>New Year</em>}
                {names.length > 0 && (
                  <em className="pink">
                    <Cake />
                    {names.join(", ")}
                  </em>
                )}
                {notes[key] && <em>{notes[key]}</em>}
                {list && <Plus />}
              </button>
            );
          },
        )}
      </div>
    </section>
  );
}

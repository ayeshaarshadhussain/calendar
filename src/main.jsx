import { Tracker, Capsule, Review } from "./components/Journal";
import { Heart, Mail, ChartColumn } from "lucide-react";
import Weather from "./components/Weather";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  CalendarDays,
  StickyNote,
  Cake,
  Music2,
  Pause,
  Save,
  Gift,
  Plus,
} from "lucide-react";
import "@fontsource-variable/nunito-sans/index.css";
import "@fontsource/dancing-script/latin-700.css";
import "./style.css";
import Calendar from "./components/Calendar";
import StickyNotes from "./components/StickyNotes";
import Birthdays from "./components/Birthdays";
import Countdown from "./components/Countdown";
import Editor from "./components/Editor";
import { iso, initial } from "./dates";
const bg = new Audio("/30.mp3"),
  song = new Audio("/9.mp3");
bg.loop = true;
bg.volume = 0.28;
song.volume = 0.6;
const key = "daybloom-v1";
function getData() {
  try {
    return JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    return {};
  }
}
import { themes, NewYear } from "./components/Season";
import { skyFor, isNewYear } from "./sky";
function App() {
  let [now, tick] = useState(new Date()),
    today = iso(now);
  let [data, update] = useState(() => ({
    notes: {},
    birthdays: [],
    sticky: [],
    ...getData(),
    selected: initial(now),
  }));
  let [saved, status] = useState(true),
    [tab, go] = useState(0),
    [editor, show] = useState(null),
    [music, playing] = useState(false),
    [wished, dismiss] = useState(""),
    [sound, audible] = useState(false);
  function set(patch) {
    let next = { ...data, ...patch };
    update(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      status(true);
    } catch {
      status(false);
    }
  }
  useEffect(() => {
    let t = setInterval(() => tick(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const [conditions, report] = useState(null),
    [preview, previewWish] = useState(false);
  const month = Number(data.selected.slice(5, 7)) - 1,
    sky = skyFor(conditions?.weather_code);
  const first = isNewYear(today),
    year = now.getFullYear();
  const open = (kind, id) => show({ kind, id });
  let props = { data, set, open, today };
  let names = data.birthdays
    .filter((b) => b.date.slice(5) === today.slice(5))
    .map((b) => b.name)
    .join(" & ");
  let token = today + names,
    wish = !!names && !editor && token !== wished;
  function sing() {
    song.currentTime = 0;
    song
      .play()
      .then(() => audible(true))
      .catch(() => audible(false));
  }
  useEffect(() => {
    if (wish) {
      bg.pause();
      sing();
    } else {
      song.pause();
      audible(false);
      if (music) bg.play().catch(() => playing(false));
    }
  }, [wish]);
  function toggle() {
    if (music) {
      bg.pause();
      playing(false);
    } else
      bg.play()
        .then(() => playing(true))
        .catch(() => alert("Allow audio in this browser to play music."));
  }
  return (
    <div
      className={"planner " + (conditions?.is_day === 0 ? "night" : "")}
      data-sky={sky}
      style={{ "--h": themes[month][1] }}
    >
      <header>
        <div className="wrap bar">
          <button className="logo" onClick={() => go(0)}>
            <svg viewBox="0 0 40 40">
              {[0, 60, 120, 180, 240, 300].map((a) => (
                <ellipse
                  key={a}
                  cx="20"
                  cy="10"
                  rx="6.3"
                  ry="10"
                  fill="#916de6"
                  transform={"rotate(" + a + " 20 20)"}
                />
              ))}
              <circle cx="20" cy="20" r="6" fill="#ffe693" />
            </svg>
            Daybloom
          </button>
          <nav>
            {[CalendarDays, StickyNote, Cake].map((Icon, i) => (
              <button
                key={i}
                className={tab === i ? "active" : ""}
                onClick={() => go(i)}
              >
                <Icon />
                {["Calendar", "Sticky notes", "Birthdays"][i]}
              </button>
            ))}
          </nav>
          <button className="music" onClick={toggle}>
            {music ? <Pause /> : <Music2 />}
            {music ? "Pause music" : "Play music"}
          </button>
        </div>
      </header>
      <main className="wrap">
        <Countdown
          now={now}
          month={month}
          year={Number(data.selected.slice(0, 4))}
          set={set}
          sky={sky}
          night={conditions?.is_day === 0}
          preview={() => previewWish(true)}
        />
        {!editor && !wish && (preview || (first && data.greeted !== today)) && (
          <NewYear
            year={first ? year : year + 1}
            close={() => {
              previewWish(false);
              if (first) set({ greeted: today });
            }}
          />
        )}
        <Weather
          report={report}
          city={data.city}
          choose={(city) => set({ city })}
        />
        <div className="tools">
          {[Heart, Mail, ChartColumn].map((Icon, i) => (
            <button
              key={i}
              className={tab === 3 + i ? "active" : ""}
              onClick={() => go(3 + i)}
            >
              <Icon />
              {["Daily check-in", "Time capsule", "Year in review"][i]}
            </button>
          ))}
        </div>
        {!saved && (
          <p role="alert">
            Storage unavailable. Changes will be lost when you leave.
          </p>
        )}
        {tab === 0 ? (
          <div className="layout">
            <Calendar {...props} />
            <aside>
              <StickyNotes {...props} />
              <Birthdays {...props} />
              <button
                className="work"
                onClick={() => open("Work notes", data.selected)}
              >
                <Plus />
                Work notes · {data.selected}
              </button>
            </aside>
          </div>
        ) : tab === 1 ? (
          <StickyNotes {...props} full />
        ) : tab === 2 ? (
          <Birthdays {...props} />
        ) : tab === 3 ? (
          <Tracker {...props} />
        ) : tab === 4 ? (
          <Capsule {...props} />
        ) : (
          <Review {...props} />
        )}
        {saved && (
          <footer>
            <Save />
            Autosave on · This browser only
          </footer>
        )}
      </main>
      {editor && <Editor {...props} editor={editor} close={() => show(null)} />}
      {wish && (
        <dialog
          className="wish"
          ref={(n) => {
            if (n && !n.open) n.showModal();
          }}
          onCancel={() => dismiss(token)}
        >
          <Gift />
          <h2>Happy birthday, {names}!</h2>
          <p>
            May this year bring you good friends, big dreams and plenty of
            reasons to smile.
          </p>
          <button onClick={sing}>
            <Music2 />
            {sound ? "Replay" : "Play birthday music"}
          </button>
          <button className="primary" onClick={() => dismiss(token)}>
            Thank you!
          </button>
        </dialog>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);

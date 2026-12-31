import React, { useRef } from "react";
import {
  Snowflake,
  Heart,
  Leaf,
  Flower2,
  Sun,
  Waves,
  Umbrella,
  Palmtree,
  Wheat,
  CloudMoon,
  Stars,
  ChevronDown,
} from "lucide-react";
import "./Season.css";
export const themes = [
  ["Frosted lake", 211, Snowflake],
  ["Rose garden", 335, Heart],
  ["Mint meadow", 152, Leaf],
  ["Cherry blossom", 305, Flower2],
  ["Golden hour", 37, Sun],
  ["Turquoise coast", 184, Waves],
  ["Monsoon", 235, Umbrella],
  ["Palm grove", 112, Palmtree],
  ["Honey harvest", 24, Wheat],
  ["Copper leaves", 9, Leaf],
  ["Plum twilight", 275, CloudMoon],
  ["Starry night", 250, Stars],
];
export function MonthPicker({ month, year, set }) {
  let ref = useRef();
  let [title, , Icon] = themes[month];
  return (
    <>
      <button className="seasonTag" onClick={() => ref.current.showModal()}>
        <Icon />
        {title}
        <ChevronDown />
      </button>
      <dialog className="palette" ref={ref}>
        <h2>Explore {year}</h2>
        <p>Choose a month to see its theme.</p>
        <div>
          {themes.map(([name, hue, Mark], i) => (
            <button
              key={name}
              style={{ "--h": hue }}
              onClick={() => {
                set({
                  selected: year + "-" + String(i + 1).padStart(2, "0") + "-01",
                });
                ref.current.close();
              }}
            >
              <Mark />
              <strong>
                {new Date(year, i, 1).toLocaleString("en", { month: "long" })}
              </strong>
              {name}
            </button>
          ))}
        </div>
        <button onClick={() => ref.current.close()}>Close</button>
      </dialog>
    </>
  );
}
export function NewYear({ close, year }) {
  return (
    <dialog
      className="celebrate"
      ref={(n) => {
        if (n && !n.open) n.showModal();
      }}
      onCancel={close}
    >
      <div aria-hidden>
        {Array.from({ length: 44 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 47) % 100) + "%",
              background: "hsl(" + i * 73 + " 80% 65%)",
              animationDelay: -i * 0.27 + "s",
            }}
          />
        ))}
      </div>
      <Stars />
      <h1>Happy New Year!</h1>
      <h2>{year}</h2>
      <p>
        May this be the year you look back at something you once called a dream
        and say, “I did it.”
      </p>
      <button className="primary" onClick={close}>
        Open my planner
      </button>
    </dialog>
  );
}

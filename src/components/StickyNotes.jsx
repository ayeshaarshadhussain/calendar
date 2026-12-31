import React from "react";
import { StickyNote, Plus, Pencil } from "lucide-react";
import "./StickyNotes.css";
export default function StickyNotes({ data, open, full }) {
  return (
    <section className="panel">
      <div className="row">
        <StickyNote />
        <h2>Sticky notes</h2>
        <button
          className="add"
          aria-label="New sticky note"
          onClick={() => open("Sticky note")}
        >
          <Plus />
        </button>
      </div>
      <div className={"papers " + (full ? "full" : "")}>
        {data.sticky.map((n) => (
          <button
            key={n.id}
            style={{ background: n.color }}
            className="paper"
            onClick={() => open("Sticky note", n.id)}
          >
            <Pencil />
            {n.text}
          </button>
        ))}
        {!data.sticky.length && (
          <button className="paper" onClick={() => open("Sticky note")}>
            <Pencil />
            Write a quick note…
          </button>
        )}
      </div>
    </section>
  );
}

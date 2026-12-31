import React from "react";
import { X, Trash2, Check } from "lucide-react";
import { format } from "../dates";
import "./Editor.css";
export default function Editor({ editor, data, set, close }) {
  let { kind, id } = editor,
    work = kind === "Work notes",
    birth = kind === "Birthday",
    group = birth ? "birthdays" : "sticky",
    item = data[group].find((n) => n.id === id);
  let [draft, change] = React.useState(
    item || {
      id: id || crypto.randomUUID(),
      name: "",
      date: data.selected,
      color: "#fff0ae",
      text: work ? data.notes[id] || "" : "",
    },
  );
  function edit(fields) {
    let obj = { ...draft, ...fields };
    change(obj);
    if (work) set({ notes: { ...data.notes, [id]: obj.text } });
    else
      set({
        [group]: [...data[group].filter((n) => n.id !== obj.id), obj].filter(
          (n) => (birth ? n.name.trim() && n.date : n.text.trim()),
        ),
      });
  }
  function remove() {
    if (confirm("Delete this entry?")) {
      edit({ text: "", name: "" });
      close();
    }
  }
  return (
    <dialog
      ref={(n) => {
        if (n && !n.open) n.showModal();
      }}
      onCancel={close}
    >
      <div className="row">
        <h2>{kind}</h2>
        <button className="add" aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {work && (
        <p>
          {format(id, {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      )}
      {birth ? (
        <>
          <label>
            Name
            <input
              autoFocus
              placeholder="Your name or a friend's"
              value={draft.name}
              onChange={(e) => edit({ name: e.target.value })}
            />
          </label>
          <label>
            Birthday date
            <input
              type="date"
              value={draft.date}
              onChange={(e) => edit({ date: e.target.value })}
            />
          </label>
          <p>
            Repeats every year. Open Daybloom on the day for a musical wish.
          </p>
        </>
      ) : (
        <>
          <textarea
            autoFocus
            style={{ background: work ? "#faf9ff" : draft.color }}
            placeholder={
              work ? "What are you working on?" : "Write a quick note…"
            }
            value={draft.text}
            onChange={(e) => edit({ text: e.target.value })}
          />
          {!work && (
            <div className="row">
              {["#fff0ae", "#ffdae8", "#d9f6e1", "#dfd6ff", "#cceaff"].map(
                (color, i) => (
                  <button
                    aria-label={["Yellow", "Pink", "Green", "Lilac", "Blue"][i]}
                    key={color}
                    style={{ background: color, width: 32, height: 32 }}
                    onClick={() => edit({ color })}
                  >
                    {color === draft.color && <Check />}
                  </button>
                ),
              )}
            </div>
          )}
        </>
      )}
      <div className="row foot">
        <button aria-label="Delete" onClick={remove}>
          <Trash2 />
        </button>
        <button
          className="primary"
          disabled={birth && (!draft.name.trim() || !draft.date)}
          onClick={close}
        >
          Done
        </button>
      </div>
    </dialog>
  );
}

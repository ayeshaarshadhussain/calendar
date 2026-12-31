import React from "react";
import { Cake, Plus, Gift } from "lucide-react";
import { format } from "../dates";
export default function Birthdays({ data, open, today }) {
  let order = (b) =>
    (b.date.slice(5) < today.slice(5) ? "1" : "0") + b.date.slice(5);
  return (
    <section className="panel">
      <div className="row">
        <Cake />
        <h2>Birthdays</h2>
        <button
          className="add"
          aria-label="Add birthday"
          onClick={() => open("Birthday")}
        >
          <Plus />
        </button>
      </div>
      {!data.birthdays.length && (
        <button className="empty" onClick={() => open("Birthday")}>
          <Gift />
          Add your first birthday
        </button>
      )}
      {[...data.birthdays]
        .sort((a, b) => order(a).localeCompare(order(b)))
        .map((b) => (
          <button
            className="person"
            key={b.id}
            onClick={() => open("Birthday", b.id)}
          >
            {b.name}
            <span>
              {b.date.slice(5) === today.slice(5) ? "Today" : format(b.date)}
            </span>
          </button>
        ))}
    </section>
  );
}

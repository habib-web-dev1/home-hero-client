import { useState } from "react";
import { Link } from "react-router";
import { FiChevronLeft, FiChevronRight, FiCheck, FiPlus } from "react-icons/fi";
import { usePlanner } from "../usePlanner";
import { dayKey, shiftMonth } from "../planner";

const repeats = new Map([[0, "Once"], [1, "Monthly"], [3, "Every 3 months"], [6, "Every 6 months"], [12, "Yearly"]]);
const monthName = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

export default function Calendar() {
  const { tasks, busy, save } = usePlanner();
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Dhaka" }).format(new Date());
  const [day, setDay] = useState(today);
  const [title, setTitle] = useState("");
  const [interval, setInterval] = useState(0);
  const [message, setMessage] = useState("");
  const first = day.slice(0, 7) + "-01";
  const start = new Date(first);
  const last = new Date(start);
  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  const sorted = [...tasks].sort((a, b) => a.day.localeCompare(b.day));
  const due = tasks.filter(item => item.day <= today).length;

  function add(event) {
    event.preventDefault();
    if (!title.trim() || tasks.length >= 100) return;
    const task = { id: crypto.randomUUID(), title: title.trim(), day, interval, anchor: Number(day.slice(-2)) };
    save({ tasks: [...tasks, task] }, () => {
      setTitle("");
      setMessage("Added " + task.title + " for " + task.day + ".");
    });
  }

  function complete(item) {
    const next = item.interval ? shiftMonth(item.day, item.interval, item.anchor) : null;
    const remaining = tasks.filter(task => task.id !== item.id);
    if (next) remaining.push({ ...item, anchor: item.anchor || Number(item.day.slice(-2)), day: next });
    save({ tasks: remaining }, () => setMessage(next ? "Next due on " + next + "." : "Task completed."));
  }

  return <>
    <div className="plan-split">
      <section className="db-panel">
        <div className="db-row">
          <button className="hh-icon" aria-label="Previous month" onClick={() => setDay(shiftMonth(day, -1))}><FiChevronLeft /></button>
          <h2>{monthName.format(start)}</h2>
          <button className="hh-icon" aria-label="Next month" onClick={() => setDay(shiftMonth(day, 1))}><FiChevronRight /></button>
        </div>
        <div className="plan-days">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(label => <span key={label}>{label}</span>)}
          {Array.from({ length: last.getUTCDate() }, (_, i) => {
            const date = new Date(start);
            date.setUTCDate(i + 1);
            const value = dayKey(date);
            const count = tasks.filter(task => task.day === value).length;
            return <button key={value} aria-pressed={value === day} aria-label={i + 1 + " " + monthName.format(date) + ", " + count + " tasks"}
              className={count ? "has-task" : ""} style={i === 0 ? { gridColumnStart: start.getUTCDay() + 1 } : {}}
              onClick={() => setDay(value)}>{i + 1}</button>;
          })}
        </div>
        <button className="db-link mt-4" onClick={() => setDay(today)}>Today</button>
        <p className="mt-2">{tasks.filter(task => task.day === day).map(t => t.title).join(" · ") || "No tasks on this date."}</p>
      </section>
      <form className="db-panel db-stack" onSubmit={add}>
        <h2>Plan home care</h2>
        <label>Task<input className="db-control w-full mt-2" placeholder="Clean AC filters" maxLength={100} required
          value={title} onChange={e => setTitle(e.target.value)} /></label>
        <label>Due date<input className="db-control block w-full mt-2" type="date" value={day} required
          onChange={e => { if (e.target.value && e.target.value.length === 10) setDay(e.target.value); }} /></label>
        <label>Repeat<select className="db-control block w-full mt-2" value={interval} onChange={e => setInterval(Number(e.target.value))}>
          {[...repeats].map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select></label>
        <button className="hh-primary" disabled={busy || !title.trim() || tasks.length >= 100}><FiPlus />Add task</button>
        <p>{tasks.length >= 100 ? "Complete or remove a task before adding another." : "Tasks appear here only. Mark a repeating task done to schedule its next date."}</p>
        <span role="status">{message}</span>
      </form>
    </div>
    <section className="db-panel">
      <div className="db-row"><h2>All tasks</h2><span className="visit-badge">{due} due now</span></div>
      {!tasks.length && <p className="mt-3">Choose a date to plan your first task.</p>}
      {sorted.map(item => <div className="db-row db-item" key={item.id}>
        <div><strong>{item.title}</strong>
          <p><button className="underline" onClick={() => setDay(item.day)}>{item.day}</button> · {repeats.get(item.interval)}
            {item.day < today && " · Overdue"}</p></div>
        <div className="flex items-center gap-4 flex-wrap">
          <Link className="db-link" to={"/planner/finder?task=" + encodeURIComponent(item.title)}>Find help</Link>
          <button className="db-link" disabled={busy} onClick={() => complete(item)}><FiCheck />Done</button>
          <button className="underline" disabled={busy} onClick={() => save({ tasks: tasks.filter(t => t.id !== item.id) }, () => setMessage("Task removed."))}>Remove</button>
        </div>
      </div>)}
    </section>
  </>;
}

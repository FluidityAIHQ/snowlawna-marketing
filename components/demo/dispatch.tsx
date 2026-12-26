import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, ChevronRight, LayoutGrid, List, Map, MapPin, Route, Search, Send, Truck, X } from "lucide-react";
import { drivers, useDemo, type Stop } from "./model";
import "./dispatch.css";

type Action = "choose" | "stop" | "route" | "all";
const actions = [
  ["stop", "Send a driver", "Assign one stop or arrange a return visit.", Truck],
  ["route", "Cover a route", "Assign one driver to the remaining stops.", Route],
  ["all", "Full dispatch", "Assign all pending stops to route drivers.", Send],
] as const;

function Assignment({ initial, close }: { initial: string; close: (saved?: boolean) => void }) {
  const { stops, routes, updateStop, toast, selectStop, go } = useDemo();
  const [action, setAction] = useState<Action>(initial ? "stop" : "choose");
  const [id, setId] = useState(initial || stops[0].id);
  const stop = stops.find(item => item.id === id)!;
  const [route, setRoute] = useState(stop.route);
  const [driver, setDriver] = useState(stop.driver || drivers[routes.indexOf(route)]);
  const [note, setNote] = useState(stop.note);
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => { closeButton.current?.focus({ preventScroll: true }); }, [action]);
  const single = action === "stop";
  const full = action === "all";
  const jobs = single ? [stop] : stops.filter(item => item.contract === "Active" &&
    (full ? item.status === "Pending" : item.route === route && item.status !== "Completed"));

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!jobs.length) return;
    for (const job of jobs) {
      updateStop(job.id, {
        driver: full ? drivers[routes.indexOf(job.route)] : driver, status: "Assigned",
        work: "callback", note: single ? note : job.note,
      });
    }
    selectStop(jobs[0].id);
    close(true);
    toast(single ? stop.address + " assigned to " + driver : jobs.length + " stops assigned");
  }

  return (
    <div className="ds-overlay" onKeyDown={e => {
      if (e.key === "Escape") { e.preventDefault(); close(); }
    }} onClick={e => { if (e.currentTarget === e.target) close(); }}>
      <form className="ds-form" onSubmit={submit} aria-labelledby="ds-form-title">
        <div className="demo-heading">
          <h4 id="ds-form-title">{actions.find(([key]) => key === action)?.[1] ?? "Dispatch"}</h4>
          <button type="button" aria-label="Close dispatch" onClick={() => close()}
            ref={closeButton}><X size={18} /></button>
        </div>
        {action === "choose" ? actions.map(([key, label, text, Icon]) =>
          <button className="ds-choice" type="button" key={key} onClick={() => setAction(key)}>
            <Icon size={18}/><span><strong>{label}</strong><small>{text}</small></span><ChevronRight size={16}/>
          </button>) : <>
          {single && <label>Property
            <select className="demo-input" value={id} onChange={e => {
              const next = stops.find(s => s.id === e.target.value)!;
              setId(next.id); setNote(next.note); setDriver(next.driver || drivers[routes.indexOf(next.route)]);
            }}>{stops.map(item => <option key={item.id} value={item.id}>{item.address}</option>)}</select>
          </label>}
          {action === "route" && <label>Route
            <select className="demo-input" value={route} onChange={e => setRoute(e.target.value)}>
              {routes.map(name => <option key={name}>{name}</option>)}
            </select>
          </label>}
          {!full && <label>Driver<select className="demo-input" value={driver} onChange={e => setDriver(e.target.value)}>
            {drivers.map(name => <option key={name}>{name}</option>)}
          </select></label>}
          {single ? <label>Driver notes<textarea className="demo-input" rows={2} value={note}
            maxLength={280} onChange={e => setNote(e.target.value)} /></label> :
            <div className="ds-jobs">
              {jobs.length ? jobs.map(job => <p key={job.id}>{job.address}
                <small>{full ? drivers[routes.indexOf(job.route)] : driver}</small></p>) :
                "No remaining stops with active contracts."}
            </div>}
          <div className="ds-actions">
            {single && <button type="button" className="demo-btn" onClick={() => go("map", stop.id)}><MapPin size={14}/>Map</button>}
            <button type="submit" className="demo-btn primary" disabled={!jobs.length}><Send size={14}/>
              {single ? "Assign driver" : "Assign " + jobs.length + (jobs.length === 1 ? " stop" : " stops")}
            </button>
          </div>
        </>}
        <p>Sample data only. No messages will be sent.</p>
      </form>
    </div>
  );
}

function WorkCard({ stop, open }: {stop: Stop; open: () => void}) {
  const { season, updateStop, go, toast } = useDemo();
  const done = stop.status === "Completed";
  const issue = stop.work === "issue";
  const snow = stop.service === "Snow" || (stop.service !== "Lawn" && season === "snow");
  const tone = done ? "success" : stop.driver ? "info" : issue ? "danger" : "warning";
  const reason = issue ? "Missed area" : stop.id === "00001" ? "Car moved" : "Return visit";
  return (
    <article className="ds-card" data-tone={tone}>
      <div className="ds-badges"><span>{issue ? "High" : "Normal"}</span><b>{stop.status === "Pending" ? "Open" : stop.status}</b></div>
      <h5><button onClick={open}>{stop.address}</button></h5>
      <dl>
        <div><dt>Reason</dt><dd>{reason}</dd></div>
        <div><dt>Window</dt><dd>{stop.time} – {String(Number(stop.time.slice(0, 2)) + 1).padStart(2,"0") + stop.time.slice(2)}</dd></div>
        <div><dt>Service</dt><dd>{snow ? issue ? "Walkway" : "Snow clearing" : "Lawn care"}</dd></div>
        <div><dt>Driver</dt><dd>{stop.driver || "Unassigned"}</dd></div>
      </dl>
      {stop.note && <p>{stop.note}</p>}
      <div className="ds-actions">
        <button className="demo-btn" onClick={open}>
          <Truck size={14}/>{done ? "Send again" : stop.driver ? "Reassign" : "Assign driver"}
        </button>
        {!done && (issue || stop.driver) && <button className="demo-btn" onClick={() => {
          updateStop(stop.id, {status:"Completed"}); toast(issue ? "Complaint resolved" : "Job moved to history");
        }}><Check size={14}/>{issue ? "Resolve" : "Complete"}</button>}
        <button className="demo-btn icon" title="View on map" aria-label={"Show " + stop.address + " on map"} onClick={() => go("map",stop.id)}><MapPin size={15} /></button>
      </div>
    </article>
  );
}

export function Dispatch({ focusId }: {focusId?: string}) {
  const { stops, go } = useDemo();
  const [query, setQuery] = useState("");
  const [history, setHistory] = useState(false);
  const [list, setList] = useState(false);
  const [assign, setAssign] = useState<string | null>(focusId ?? null);
  const board = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  function open(id = "") {
    opener.current = document.activeElement as HTMLElement;
    setAssign(id);
  }
  const matching = stops.filter(item => item.work !== "regular" && (item.status === "Completed") === history &&
    [item.address,item.name,item.driver,item.route,item.note].some(value => value.toLowerCase().includes(query.trim().toLowerCase())));
  return (
    <div className="ds-container">
      <div className="demo-page ds-board" ref={board} inert={assign !== null} data-list={list}>
        <div className="demo-heading">
          <div>
            <p>Operations</p>
            <h3 className="demo-title">Dispatch <span>Live</span></h3>
          </div>
          <div className="ds-toggle">
            {[LayoutGrid,List].map((Icon,i) => <button key={i} aria-label={i ? "List view" : "Grid view"}
              title={i ? "List view" : "Grid view"} aria-pressed={list === !!i} onClick={() => setList(!!i)}>
              <Icon size={16} />
            </button>)}
          </div>
          <div className="ds-actions">
            <button className="demo-btn" aria-label="Map" onClick={() => go("map")}><Map size={15}/><span>Map</span></button>
            <button className="demo-btn primary" onClick={() => open()}><Send size={14}/>Dispatch</button>
          </div>
        </div>
        <label className="ds-search"><Search size={15} />
          <input className="demo-input" type="search" aria-label="Search dispatch" placeholder="Search stops or drivers"
            value={query} onChange={e => setQuery(e.target.value)} />
        </label>
        <div className="ds-queues">
          {(["callback","issue"] as const).map(type => {
            const cards = matching.filter(item => item.work === type);
            const callback = type === "callback";
            return <div key={type}>
              <div className="ds-group">
                <h4>{callback ? history ? "Callback history" : "Callbacks & extra work" : history ? "Resolved complaints" : "Complaints awaiting action"} <small>{cards.length}</small></h4>
                {callback && <select value={history ? "history" : "active"} aria-label="Filter work"
                  onChange={e => setHistory(e.target.value === "history")}>
                  <option value="active">Active work</option><option value="history">History</option>
                </select>}
              </div>
              <div className="ds-cards">
                {cards.map(stop => <WorkCard stop={stop} key={stop.id} open={() => open(stop.id)} />)}
                {!cards.length && <p>{query ? "No matching work." : history ? "No completed work yet." : "All caught up."}</p>}
              </div>
            </div>;
          })}
        </div>
      </div>
      {assign !== null && <Assignment initial={assign} close={saved => {
        setAssign(null);
        if (saved) {
          setQuery(""); setHistory(false);
          if (board.current) board.current.scrollTop = 0;
        }
        requestAnimationFrame(() => opener.current?.focus({preventScroll:true}));
      }} />}
    </div>
  );
}

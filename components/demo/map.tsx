"use client";

import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { ArrowLeft, ArrowUpRight, Car, Check, Headset, LocateFixed, MapPin, Minus, Navigation, Plus, Route, Search, Truck, X } from "lucide-react";
import { useDemo } from "./model";
import "./map.css";

// These are illustrative streets. The static map and interactive overlays use
// the same coordinates, so panning never requests third-party tiles or GPS.
type Point = [number, number];
type Plan = { colour: string; road: string; approach: string; points: Point[]; truck: Point; km: string };
const plans: Plan[] = [
  {
    colour: "#2563eb", road: "M156 263V162Q156 142 176 142H292Q317 142 317 167V264",
    approach: "M434 343L411 264H317", km: "8.4", truck: [237, 142],
    points: [[156, 263], [156, 162], [292, 142], [317, 264]],
  },
  {
    colour: "#008b83", road: "M506 253V156Q506 134 528 134H687Q710 134 710 157V262",
    approach: "M434 343L506 334V253", km: "6.7", truck: [607, 134],
    points: [[506, 253], [506, 156], [687, 134], [710, 262]],
  },
  {
    colour: "#d9480f", road: "M174 454H314Q335 454 335 475V526Q335 546 355 546H580Q605 546 605 521V442H682",
    approach: "M434 343L460 407L605 407V442", km: "9.2", truck: [456, 546],
    points: [[174, 454], [335, 505], [554, 546], [682, 442]],
  },
];

const localRoads = `
  M-400 16H114C216 16 132 142 239 142V262H411
  M-400 91H54Q85 91 85 122V840M85 196H156M85 262H239M156 263V379M317 264V450
  M210 -140H550M239 -140V142M317 -260V142M284 75H501M239 206H647
  M-300 520H230Q265 520 265 555V1100M-200 605H505M-200 683H505M-200 746H1100
  M265 520V376M174 454V605M335 475H460M398 475V728M505 407V900M580 546H760
  M-300 454H174M461 407H708M605 407V442M605 521V675M682 408V710M605 611H818
  M-400 -230H1490M-400 -67H1550M-200 -230V850M-58 -230V900M90 -250V60
  M506 134V-240M593 -260V259M710 -320V134M655 135V263M506 259H710V366
  M655 259V336M868 -200L804 162Q802 218 710 216M710 262H838M710 134H806M500 23H820
  M1053 -90V820M1160 -90V820M946 74H1340M926 283H1400M926 440H1400M880 520H1400M900 631H1400
  M-120 856H1200M-120 986H1200
  ${plans.map(plan => plan.road).join(" ")}`;
const arterial = "M-350 420Q153 377 434 343T808 366Q880 405 958 338L1280 0 M217 -410L434 343L460 407L565 546L776 932";

function Neighbourhood({ traffic }: { traffic: boolean }) {
  const id = useId();
  return (
    <svg className="dtm-streets" viewBox="-360 -272 1620 1224" preserveAspectRatio="none" aria-hidden>
      <defs>
        <pattern id={id} width="126" height="94" patternUnits="userSpaceOnUse">
          <rect width="126" height="94" fill="#efefe9" />
          <path d="M0 47H126M4 0V94M32 0V94M63 0V94M94 0V94" stroke="#dedfd6" />
          <path d="M0 0H126M0 94H126M0 0V94H126" fill="none" stroke="white" strokeWidth="6" />
          <path fill="#dcdcd5" d="M12 17h14v20H12zM38 10h17v24H38zM72 14h14v15H72zM100 12h16v23h-16zM10 55h14v18H10zM42 59h13v22H42zM71 60h17v17H71zM102 53h14v18h-14z" />
          <path d="M9 40h19M38 38h20M99 39h21M68 56h20M12 78h15" stroke="#cee3c4" strokeWidth="5" strokeLinecap="round" />
        </pattern>
      </defs>
      <rect x="-360" y="-272" width="1620" height="1224" fill={`url(#${id})`} />
      <path fill="#bdddb0" d="M-100 55H76V300Q68 342 2 342H-100ZM169 154H229V252H169ZM518 147H580V196H518ZM185 530H255V596H185ZM279 558H379V771H279ZM711 445L797 456V711H700Z" />
      <path d="M991 -280C1178 133 735 184 867 358S685 735 899 980" fill="none" stroke="#bedfb7" strokeWidth="161" />
      <path d="M991 -280C1178 133 735 184 867 358S685 735 899 980" fill="none" stroke="#9ccbea" strokeWidth="102" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={localRoads} stroke="#c9cbd0" strokeWidth="13" />
        <path d={localRoads} stroke="white" strokeWidth="10" />
        <path d={arterial} stroke="#d6bf8d" strokeWidth="20" />
        <path d={arterial} stroke="#fff7d4" strokeWidth="16" />
        <path d={arterial} stroke="#edcf82" strokeWidth="2" />
        {traffic && <>
          <path d={arterial} stroke="#21995a" strokeWidth="9" />
          <path d="M257 362L434 343L506 335M460 407L565 546" stroke="#efa41f" strokeWidth="9" />
          <path d="M347 42L397 213M614 329Q739 333 808 366" stroke="#e75549" strokeWidth="9" />
        </>}
      </g>
      <g fontSize="19" fontWeight="550" fill="#5e6873" stroke="white" strokeWidth="4" paintOrder="stroke">
        <text x="99" y="308">Juniper Cres</text>
        <text x="282" y="340">Queensway</text>
        <text x="534" y="309">Aspen Row</text>
        <text x="482" y="93">Harbour Rd</text>
        <text x="363" y="593">Maple Hollow</text>
        <text x="142" y="423">Birchwood Ln</text>
        <text x="725" y="536" fill="#467d4b" transform="rotate(-70 725 536)">Park</text>
        <text x="869" y="160" fill="#4181ab" transform="rotate(-50 869 160)">Rideau River</text>
      </g>
    </svg>
  );
}

const home = { x: 50, y: 50, zoom: 1 };
const percent = ([x, y]: Point) => ({ x: x / 9, y: y / 6.8 });
const position = (p: Point) => ({ left: percent(p).x + "%", top: percent(p).y + "%" });
const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));
function camera(x: number, y: number, zoom: number) {
  // Keep the viewport within the illustrated margins even after zooming out.
  const margin = 50 / zoom - 38;
  return { x: clamp(x, margin, 100 - margin), y: clamp(y, margin, 100 - margin), zoom };
}
function centre(point: Point) {
  const { x, y } = percent(point);
  return camera(x, y + 6, 1.55);
}

export function LiveMap({ focusId }: { focusId?: string }) {
  const { routes, stops, selectStop, go } = useDemo();
  const groups = routes.map((route, i) => {
    const plan = plans[i];
    const properties = stops.filter(stop => stop.route === route)
      .map((stop, n) => ({ ...stop, point: plan.points[n] }));
    return { ...plan, route, properties };
  });
  const target = groups.flatMap(g => g.properties).find(s => s.id === focusId);
  const [route, setRoute] = useState(target?.route);
  const [id, setId] = useState(target?.id);
  const [view, setView] = useState(target ? centre(target.point) : home);
  const [search, setSearch] = useState("");
  const [traffic, setTraffic] = useState(false);
  const [vehicles, setVehicles] = useState(true);
  const drag = useRef<{ x: number; y: number; view: typeof home } | null>(null);
  const query = search.trim().toLowerCase();
  const active = groups.find(g => g.route === route);
  const selected = active?.properties.find(s => s.id === id);
  const visible = active ? [active] : groups.filter(g =>
    [g.route, ...g.properties.flatMap(s => [s.driver, s.address, s.name])].some(v => v.toLowerCase().includes(query))
  );

  function reset(value = "") {
    setRoute(undefined);
    setId(undefined);
    setView(home);
    setSearch(value);
  }
  function choose(g: typeof groups[number]) {
    setRoute(g.route);
    setId(undefined);
    const { x, y } = percent(g.truck);
    setView(camera(x, clamp(y, 31, 58), 1.45));
  }
  function focus(stop: typeof groups[number]["properties"][number]) {
    selectStop(stop.id);
    setId(stop.id);
    setRoute(stop.route);
    setView(centre(stop.point));
  }
  function zoom(amount: number) {
    setView(v => camera(v.x, v.y, clamp(v.zoom + amount, 1, 3.5)));
  }
  function pan(v: typeof home, dx: number, dy: number) {
    setId(undefined);
    setView(camera(v.x + dx, v.y + dy, v.zoom));
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    const { x, y, view: start } = drag.current;
    const bounds = event.currentTarget.getBoundingClientRect();
    pan(start, (x - event.clientX) * 100 / bounds.width / start.zoom, (y - event.clientY) * 100 / bounds.height / start.zoom);
  }
  function keys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    const delta: Record<string, Point> = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] };
    if (delta[event.key]) pan(view, ...delta[event.key]);
    else if (event.key === "+" || event.key === "=") zoom(.5);
    else if (event.key === "-") zoom(-.5);
    else return;
    event.preventDefault();
  }

  return (
    <div className="demo-page dtm">
      <header className="demo-heading">
        <h3 className="demo-title">Routes</h3>
        <button className="demo-btn primary" onClick={() => go("dispatch", selected?.id)}>
          <Headset size={15} aria-hidden /> Dispatch
        </button>
      </header>
      <label className="dtm-search">
        <Search size={15} aria-hidden />
        <input className="demo-input" type="search" placeholder="Search routes or drivers" aria-label="Search routes or drivers"
          value={search} onChange={event => reset(event.target.value)}
          onKeyDown={event => { if (event.key === "Enter" && visible[0]) choose(visible[0]); }} />
      </label>
      <div className="dtm-canvas">
        <div className="dtm-pan" role="group" aria-label="Route map. Drag or use arrow keys to pan. Use plus and minus to zoom."
          tabIndex={0} onKeyDown={keys}
          onPointerDown={event => {
            if (event.button !== 0 || !event.isPrimary || (event.target as Element).closest("button")) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { x: event.clientX, y: event.clientY, view };
          }}
          onPointerMove={move} onLostPointerCapture={() => { drag.current = null; }}>
          <div className="dtm-plane" style={{
            left: (50 - view.x * view.zoom) + "%", top: (50 - view.y * view.zoom) + "%",
            width: view.zoom * 100 + "%", height: view.zoom * 100 + "%",
          }}>
            <Neighbourhood traffic={traffic} />
            <svg className="dtm-lines" viewBox="0 0 900 680" preserveAspectRatio="none" aria-hidden>
              {visible.map(g => <g key={g.route} fill="none" stroke={g.colour} strokeLinecap="round">
                <path d={g.approach} strokeDasharray="5 5" strokeWidth={2} vectorEffect="non-scaling-stroke" />
                <path d={g.road} strokeWidth={8} strokeOpacity={.18} vectorEffect="non-scaling-stroke" />
                <path d={g.road} strokeWidth={3.5} vectorEffect="non-scaling-stroke" />
              </g>)}
            </svg>
            <span className="dtm-hq" style={position([434, 343])}>HQ</span>
            {visible.map(g => <div key={g.route} style={{ "--route": g.colour } as CSSProperties}>
              {g.properties.map(s => (
                <button key={s.id} className="dtm-pin" aria-pressed={selected?.id === s.id} style={position(s.point)}
                  aria-label={s.address + ", " + s.status} title={s.address + " · " + s.status} onClick={() => focus(s)}>
                  <i>{s.status === "Completed" && <Check size={12} strokeWidth={3} aria-hidden />}</i>
                </button>
              ))}
              {vehicles && <button className="dtm-truck" aria-label={"Show " + g.route} title={g.route}
                style={position(g.truck)} onClick={() => choose(g)}><Truck size={15} aria-hidden /></button>}
            </div>)}
          </div>
        </div>
        <div className="dtm-glass dtm-tools">
          <button title="Show all routes" aria-label="Show all routes" onClick={() => reset()}><Route size={15} /></button>
          <button title="Traffic" aria-label="Traffic" aria-pressed={traffic} onClick={() => setTraffic(!traffic)}><Car size={15} /> Traffic</button>
          <button title="Show vehicles" aria-label="Show vehicles" aria-pressed={vehicles} onClick={() => setVehicles(!vehicles)}><Truck size={15} /></button>
        </div>
        <div className="dtm-glass dtm-zoom">
          <button aria-label="Zoom in" disabled={view.zoom >= 3.5} onClick={() => zoom(.5)}><Plus size={16} /></button>
          <button aria-label="Zoom out" disabled={view.zoom <= 1} onClick={() => zoom(-.5)}><Minus size={16} /></button>
          <button aria-label="Recenter map" onClick={() => { setView(home); setId(undefined); }}><LocateFixed size={16} /></button>
        </div>
        {selected && <div className="dtm-popup dtm-glass" aria-live="polite">
          <button className="dtm-close" aria-label="Close property" onClick={() => setId(undefined)}><X size={15} /></button>
          <strong>{selected.address}</strong>
          <p>{selected.driver || "Unassigned"} · {selected.status}</p>
          <button className="dtm-open" onClick={() => go("dispatch", selected.id)}>View in dispatch <ArrowUpRight size={13} aria-hidden /></button>
        </div>}
      </div>
      <aside className="dtm-panel" aria-label={active ? "Route properties" : "Saved routes"}>
        {active && <button className="dtm-back" onClick={() => reset()}><ArrowLeft size={14} aria-hidden /> Back to routes</button>}
        <h4>{active?.route ?? "Saved routes"} <span>{active ? active.properties.length : visible.length}</span></h4>
        <div className="dtm-list" key={active?.route ?? "overview"}>
          {active ? active.properties.map(s => (
            <button className="dtm-stop" key={s.id} aria-pressed={selected?.id === s.id} onClick={() => focus(s)}>
              <MapPin size={15} color={active.colour} aria-hidden />
              <span><strong>{s.address}</strong><small>{s.name} · {s.status}</small></span>
            </button>
          )) : visible.map(g => (
            <button className="dtm-route" key={g.route} onClick={() => choose(g)}>
              <strong><i style={{ background: g.colour }} />{g.route}<Navigation size={13} aria-hidden /></strong>
              <span>{[...new Set(g.properties.map(s => s.driver).filter(Boolean))].join(", ") || "Unassigned"}</span>
              <small><MapPin size={12} aria-hidden />{g.properties.length} stops <span>{g.km} km</span></small>
            </button>
          ))}
          {!visible.length && <div className="dtm-empty">No matching routes<button onClick={() => reset()}>Reset filters</button></div>}
        </div>
      </aside>
    </div>
  );
}

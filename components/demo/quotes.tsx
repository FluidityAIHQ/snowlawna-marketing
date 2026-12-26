"use client";

import { memo, useId, useState, type KeyboardEvent, type PointerEvent } from "react";
import {
  Car, Check, Eraser, Eye, Footprints, Leaf, MapPin, PenLine, RotateCcw,
  Snowflake, Undo2, X,
} from "lucide-react";
import { PropertyAerial } from "@/components/illustrations/property-aerial";
import {
  LAWN_ZONES, SNOW_ZONES, polygonArea, zonePoints, type Point,
} from "@/components/illustrations/property-scene";
import { useDemo } from "./model";
import { estimate } from "./pricing";
import "./quotes.css";

const Aerial = memo(PropertyAerial);
const tools = [
  { kind: "lawn", label: "Lawn", Icon: Leaf },
  { kind: "driveway", label: "Driveway", Icon: Car },
  { kind: "walkway", label: "Walkway", Icon: Footprints },
  { kind: "other", label: "Other", Icon: Snowflake },
] as const;
type Surface = (typeof tools)[number]["kind"];
type Areas = Partial<Record<Surface, readonly (readonly Point[])[]>>;
const preset: Areas = {
  lawn: LAWN_ZONES.map(zonePoints),
  driveway: [zonePoints(SNOW_ZONES[0])],
  walkway: [zonePoints(SNOW_ZONES[1])],
};
const cad = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" });
const money = (cents: number) => cad.format(cents / 100);

// One square metre covers 100 square units on this illustrative aerial.
function measure(areas: Areas) {
  return Object.fromEntries(tools.map(({ kind }) => [
    kind, (areas[kind]?.reduce((sum, points) => sum + polygonArea(points), 0) ?? 0) / 100,
  ]));
}

function validOutline(points: readonly Point[]) {
  if (points.length < 3 || polygonArea(points) < 1) return false;
  // Crossing two sides would give a misleading area.
  const side = ([x, y]: Point, [a, b]: Point, [c, d]: Point) => (a - x) * (d - y) - (b - y) * (c - x);
  return !points.some((a, i) => points.some((c, j) => {
    if (j <= i + 1 || (i === 0 && j === points.length - 1)) return false;
    const b = points[(i + 1) % points.length];
    const d = points[(j + 1) % points.length];
    return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
  }));
}

function mapPoint(e: PointerEvent<SVGSVGElement>): Point {
  const box = e.currentTarget.getBoundingClientRect();
  const unit = (offset: number, length: number, extent: number) =>
    Math.round(Math.min(1, Math.max(0, offset / length)) * extent);
  return [unit(e.clientX - box.left, box.width, 600), unit(e.clientY - box.top, box.height, 520)];
}

function nudge([x, y]: Point, e: KeyboardEvent): Point | undefined {
  const step = e.shiftKey ? 20 : 5;
  switch (e.key) {
    case "ArrowUp": return [x, Math.max(0, y - step)];
    case "ArrowDown": return [x, Math.min(520, y + step)];
    case "ArrowLeft": return [Math.max(0, x - step), y];
    case "ArrowRight": return [Math.min(600, x + step), y];
  }
}

export function Quotes() {
  const { stops, selectedId } = useDemo();
  const stop = stops.find(s => s.id === selectedId) ?? stops[0];
  return <Measure key={stop.id} service={stop.service} name={stop.name} />;
}

function Measure({ service, name }: { service: string; name: string }) {
  const { stops, selectedId, selectStop, toast, go } = useDemo();
  const id = useId();
  const initial: Areas = service === "Lawn" ? { lawn: preset.lawn } :
    service === "Snow" ? { driveway: preset.driveway, walkway: preset.walkway } : preset;
  const [surfaces, setSurfaces] = useState(initial);
  const [history, setHistory] = useState<Areas[]>([]);
  const [active, setActive] = useState<Surface>(service === "Lawn" ? "lawn" : "driveway");
  const [draft, setDraft] = useState<Point[] | null>(null);
  const [drag, setDrag] = useState<{ area: number; point: number; start: Areas } | null>(null);
  const [cursor, setCursor] = useState<Point>([300, 260]);
  const [perPush, setPerPush] = useState(false);
  const [preview, setPreview] = useState(false);
  const bill = estimate(measure(surfaces), perPush);
  const tool = tools.find(item => item.kind === active)!;

  function remember(previous: Areas) {
    setHistory(old => [...old.slice(-29), previous]);
  }

  function change(next: Areas) {
    remember(surfaces);
    setSurfaces(next);
    setDraft(null);
  }

  function select(kind: Surface) {
    setActive(kind);
    if (surfaces[kind]) setDraft(null);
    else if (preset[kind]) change({ ...surfaces, [kind]: preset[kind] });
    else setDraft([]);
  }

  function finish() {
    if (!draft || !validOutline(draft)) {
      toast("Trace at least three corners without crossing the outline.");
      return;
    }
    change({ ...surfaces, [active]: [draft] });
  }

  function adjust(areaIndex: number, corner: number, point: Point, save: boolean) {
    const next = surfaces[active]!.map((area, i) => i !== areaIndex ? area :
      area.map((p, j) => j === corner ? point : p));
    if (!validOutline(next[areaIndex])) return;
    const updated = { ...surfaces, [active]: next };
    if (save) change(updated);
    else setSurfaces(updated);
  }

  function move(e: PointerEvent<SVGSVGElement>) {
    if (drag) adjust(drag.area, drag.point, mapPoint(e), false);
  }

  function undo() {
    if (draft) return setDraft(draft.length ? draft.slice(0, -1) : null);
    if (!history.length) return;
    setSurfaces(history[history.length - 1]);
    setHistory(history.slice(0, -1));
  }

  const after = draft ? "Tap the property to trace " + tool.label.toLowerCase() + ". Finish with 3+ corners."
    : surfaces[active] ? "Drag a corner to adjust the " + tool.label.toLowerCase() + "."
    : "Choose a surface to add it to the estimate.";

  return (
    <section className="demo-page dq" data-preview={preview}>
      <div className="demo-heading">
        <h3 className="demo-title">{preview ? "Quote preview" : "New measure"}</h3>
        <label className="dq-address">
          <MapPin size={14} aria-hidden />
          <select aria-label="Quote property" value={selectedId} onChange={e => selectStop(e.target.value)}>
            {stops.map(s => <option key={s.id} value={s.id}>{s.address}</option>)}
          </select>
        </label>
        <button type="button" className="demo-btn primary" disabled={!bill.total || !!draft}
          onClick={() => setPreview(!preview)}>
          {preview ? <PenLine size={14} /> : <Eye size={14} />}{preview ? "Edit" : "Preview"}
        </button>
      </div>
      <div className="dq-layout">
        <div className="dq-editor">
          {!preview && (
            <div className="dq-tools" role="group" aria-label="Measure a surface">
              {tools.map(({ kind, Icon, label }) => (
                <button key={kind} type="button" data-kind={kind} aria-pressed={active === kind}
                  onClick={() => select(kind)} title={surfaces[kind] ? "Edit " + label : "Add " + label}>
                  <Icon size={14} aria-hidden />{label}
                </button>
              ))}
            </div>
          )}
          <div className="dq-map">
            <Aerial idPrefix={id} season="summer" className="dq-aerial" />
            <span hidden id={id + "-keys"}>{draft
              ? "Move with the arrow keys. Space adds a corner. Enter finishes the outline."
              : "Use arrow keys to move. Hold Shift for larger steps. Press Enter to trace a new outline."}</span>
            <svg viewBox="0 0 600 520" className="dq-outlines" aria-label="Sample property measurements"
              role="group" data-drawing={!!draft} tabIndex={draft ? 0 : undefined}
              aria-describedby={draft ? id + "-keys" : undefined}
              onKeyDown={e => {
                if (!draft) return;
                const next = nudge(cursor, e);
                if (next) setCursor(next);
                else if (e.key === " ") setDraft([...draft, cursor]);
                else if (e.key === "Enter") finish();
                else if (e.key === "Escape") setDraft(null);
                else return;
                e.preventDefault();
              }}
              onPointerDown={e => {
                if (!draft || !e.isPrimary || e.button !== 0) return;
                const point = mapPoint(e);
                if (draft.length >= 3 && Math.hypot(draft[0][0] - point[0], draft[0][1] - point[1]) < 17) finish();
                else setDraft([...draft, point]);
              }}
              onPointerMove={move}
              onPointerUp={() => {
                if (drag && drag.start !== surfaces) remember(drag.start);
                setDrag(null);
              }}
              onPointerCancel={() => { if (drag) setSurfaces(drag.start); setDrag(null); }}>
              {tools.map(({ kind }) => (
                <g key={kind} data-kind={kind} opacity={draft && kind === active ? 0.25 : 1}>
                  {surfaces[kind]?.map((area, i) => (
                    <polygon key={i} points={area.join(" ")}
                      onClick={() => { if (!draft && !preview) select(kind); }}/>
                  ))}
                </g>
              ))}
              {!preview && !draft && surfaces[active]?.map((area, i) => area.map(([x,y], j) => (
                <circle key={i + "-" + j} cx={x} cy={y} r={8}
                  tabIndex={0} role="button" aria-label={tool.label + " outline " + (i + 1) + ", corner " + (j + 1)}
                  aria-describedby={id + "-keys"}
                  onKeyDown={e => {
                    const next = nudge([x, y], e);
                    if (next) adjust(i, j, next, true);
                    else if (e.key === "Enter" || e.key === " ") {
                      setCursor([x, y]);
                      setDraft([]);
                      const map = e.currentTarget.ownerSVGElement;
                      requestAnimationFrame(() => map?.focus({ preventScroll: true }));
                    } else return;
                    e.preventDefault();
                  }}
                  onPointerDown={e => {
                    if (!e.isPrimary || e.button !== 0) return;
                    e.currentTarget.ownerSVGElement!.setPointerCapture(e.pointerId);
                    setDrag({ area: i, point: j, start: surfaces });
                  }} />
              )))}
              {draft && (
                <g data-kind={active}>
                  <polygon points={draft.join(" ")} strokeDasharray="8 4"/>
                  <path className="dq-cursor" transform={"translate(" + cursor.join(" ") + ")"} d="M-14 0h28M0-14v28" />
                  {draft.map(([x,y], i) => <circle key={i} cx={x} cy={y} r={i ? 6 : 9} />)}
                </g>
              )}
            </svg>
          </div>
          {!preview && (
            <>
              <div className="dq-tools dq-edit">
                {draft ? (
                  <>
                    <button type="button" disabled={draft.length < 3} onClick={finish}><Check size={14} />Finish</button>
                    <button type="button" onClick={() => setDraft(null)}><X size={14} />Cancel</button>
                  </>
                ) : (
                  <>
                    <button type="button" onClick={() => setDraft([])}><PenLine size={14} />Trace</button>
                    <button type="button" disabled={!surfaces[active]} onClick={() => change({ ...surfaces, [active]: undefined })}>
                      <Eraser size={14} />Erase
                    </button>
                  </>
                )}
                <button type="button" disabled={!draft && !history.length} onClick={undo}><Undo2 size={14} />Undo</button>
                <button type="button" aria-label="Reset measurements" title="Reset measurements"
                  onClick={() => { change(initial); setPerPush(false); setActive(service === "Lawn" ? "lawn" : "driveway"); }}>
                  <RotateCcw size={14} />
                </button>
              </div>
              <p className="dq-help" aria-live="polite">{after}</p>
              <div className="dq-mobile-total">{bill.label}<strong>{money(bill.total)}</strong></div>
            </>
          )}
        </div>
        <aside className="dq-receipt" aria-label="Quote estimate">
          <div className="dq-receipt-head">
            <h4>Estimate</h4>
            {bill.hasSnow && !preview && (
              <div className="dq-mode" role="group" aria-label="Snow clearing billing mode">
                <button type="button" aria-pressed={!perPush} onClick={() => setPerPush(false)}>Season</button>
                <button type="button" aria-pressed={perPush} onClick={() => setPerPush(true)}>Per push</button>
              </div>
            )}
          </div>
          {preview && <strong>{name}</strong>}
          <p>CAD · Before tax</p>
          <table>
            <thead><tr><th>Item</th><th>Area / qty</th><th>Amount</th></tr></thead>
            <tbody>
              {bill.lines.map(({ label, quantity, amount }) => (
                <tr key={label}><th scope="row">{label}</th><td>{quantity || "—"}</td><td>{money(amount)}</td></tr>
              ))}
            </tbody>
          </table>
          {!bill.total && <p>Add a surface to start an estimate.</p>}
          {!!bill.discount && (
            <>
              <div>Subtotal <span>{money(bill.subtotal)}</span></div>
              <div>Combo discount <span>−{money(bill.discount)}</span></div>
            </>
          )}
          <div className="dq-total">{bill.label}<output aria-live="polite">{money(bill.total)}</output></div>
          {preview && !(perPush && bill.hasSnow) &&
            <button type="button" className="demo-btn dq-transfer" onClick={() => go("contracts", selectedId, {
              price: bill.total / 100,
              service: bill.discount ? "Snow & lawn" : bill.hasSnow ? "Snow" : "Lawn",
            })}>Review in contracts</button>}
          <p className="dq-note">{preview ? "Sample quote only. Nothing has been sent." : "Sample rates. Check boundaries before quoting."}</p>
        </aside>
      </div>
    </section>
  );
}

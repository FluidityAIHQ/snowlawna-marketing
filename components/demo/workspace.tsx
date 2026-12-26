"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import {
  ChevronRight, ChevronsUpDown, CloudSnow, FilePenLine, Headset, Leaf, Map as MapIcon,
  Maximize2, Menu, Moon, RotateCcw, Ruler, Snowflake, Sun, X,
} from "lucide-react";
import { Mark } from "@/components/brand/logo";
import { createStops, DemoContext, routes, type Screen, type Season, type Stop, type Estimate } from "./model";
import { Dispatch } from "./dispatch";
import "./workspace.css";

const loading = () => <p role="status" className="demo-page">Opening workspace…</p>;
const LiveMap = dynamic(() => import("./map").then(m => m.LiveMap), { loading });
const Contracts = dynamic(() => import("./contracts").then(m => m.Contracts), { loading });
const Quotes = dynamic(() => import("./quotes").then(m => m.Quotes), { loading });

const views = {
  dispatch: { name: "Dispatch", section: "Operations", Icon: Headset },
  map: { name: "Routes", section: "Operations", Icon: MapIcon },
  contracts: { name: "Contracts", section: "Sales", Icon: FilePenLine },
  quotes: { name: "Quotations", section: "Sales", Icon: Ruler },
};
const order: Screen[] = ["dispatch", "map", "contracts", "quotes"];

type Props = {
  active: Screen;
  visited: Screen[];
  onSwitch: (view: Screen) => void;
  onInteract: () => void;
};

export function Workspace({ active, visited, onSwitch, onInteract }: Props) {
  const [mode, setMode] = useState<"dark" | "light">("dark");
  const [season, setSeason] = useState<Season>("snow");
  const [stops, setStops] = useState(createStops);
  const [selectedId, selectStop] = useState(stops[0].id);
  const [targets, setTargets] = useState<Partial<Record<Screen, { id: string; serial: number; estimate?: Estimate }>>>({});
  const [reset, setReset] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [message, setMessage] = useState("");
  const timer = useRef<number | undefined>(undefined);
  const dialog = useRef<HTMLDialogElement>(null);
  const expand = useRef<HTMLButtonElement>(null);
  const panels = useRef<Partial<Record<Screen, HTMLDivElement | null>>>({});
  const snow = season === "snow";
  const dark = mode === "dark";
  const themeAction = dark ? "Light theme" : "Dark theme";
  const zoomAction = expanded ? "Close expanded demo" : "Expand demo";

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function toast(text: string) {
    window.clearTimeout(timer.current);
    setMessage(text);
    timer.current = window.setTimeout(() => setMessage(""), 3000);
  }

  function updateStop(id: string, patch: Partial<Stop>) {
    setStops(previous => previous.map(item => item.id === id ? { ...item, ...patch } : item));
  }

  function go(view: Screen, id?: string, estimate?: Estimate) {
    if (id) {
      selectStop(id);
      setTargets(prev => ({ ...prev, [view]: { id, estimate, serial: (prev[view]?.serial ?? 0) + 1 } }));
      if (panels.current[view]) panels.current[view]!.scrollTop = 0;
    }
    setMobileNav(false);
    setMessage("");
    onSwitch(view);
  }

  function toggleSize() {
    const screen = dialog.current;
    if (!screen) return;
    // Promote the same workspace to the top layer, preserving every in-progress edit.
    screen.close();
    if (expanded) screen.show();
    else screen.showModal();
    setExpanded(!expanded);
    setMobileNav(false);
    expand.current?.focus({ preventScroll: true });
  }

  function resetDemo() {
    setStops(createStops());
    selectStop(stops[0].id);
    setTargets({});
    setSeason("snow");
    setReset(n => n + 1);
    for (const el of Object.values(panels.current)) if (el) el.scrollTop = 0;
    setMobileNav(false);
    toast("Sample workspace reset");
  }

  function changeSeason() {
    setSeason(snow ? "lawn" : "snow");
    toast(snow ? "Lawn season" : "Snow season");
  }

  const themeToggle = (
    <button type="button" aria-label={themeAction} title={themeAction} className="demo-theme"
      onClick={() => setMode(dark ? "light" : "dark")}>
      {dark ? <Sun size={16} /> : <Moon size={16} />}<span>{themeAction}</span>
    </button>
  );

  return (
    <DemoContext.Provider value={{ stops, routes, season, selectedId, selectStop, updateStop, go, toast }}>
      <dialog ref={dialog} open className="demo-window" data-mode={mode}
        aria-label="Interactive Snowlawna workspace with sample data"
        onPointerDownCapture={onInteract} onFocusCapture={onInteract} onWheelCapture={onInteract}
        onCancel={event => { event.preventDefault(); if (expanded) toggleSize(); }}
        onKeyDown={event => {
          if (event.key === "Escape" && mobileNav) { event.preventDefault(); setMobileNav(false); }
        }}
        onClick={event => { if (expanded && event.target === event.currentTarget) toggleSize(); }}>
        <div className="demo-shell" data-menu={mobileNav}>
          {mobileNav && <button className="demo-scrim" aria-label="Dismiss dashboard menu" onClick={() => setMobileNav(false)} />}
          <aside className="demo-side">
            <button className="demo-brand" onClick={changeSeason} type="button"
              aria-label={snow ? "Switch to lawn season" : "Switch to snow season"}
              title={snow ? "Switch to lawn season" : "Switch to snow season"}>
              <Mark className="demo-mark" />
              <span><strong>Snowlawna</strong><small>{snow ? <Snowflake size={13}/> : <Leaf size={13}/>}
                {snow ? "Snow season" : "Lawn season"}</small></span>
              <ChevronsUpDown size={14} />
            </button>
            <nav aria-label="Demo workspace">
              {(["quotes", "contracts", "dispatch", "map"] as const).map((id, i) => {
                const { Icon, name, section } = views[id];
                return <div key={id}>
                  {i % 2 === 0 && <small>{section}</small>}
                  <button type="button" aria-label={name} title={name} aria-current={id === active ? "page" : undefined} onClick={() => go(id)}>
                    <Icon size={16} strokeWidth={1.8} /><span>{name}</span>
                  </button>
                </div>;
              })}
            </nav>
            <div className="demo-profile">
              {themeToggle}
              <div><b>JD</b><span>Jamie Dubois<small>Administrator</small></span></div>
            </div>
          </aside>
          <div className="demo-main">
            <div className="demo-top">
              <button type="button" className="demo-menu" aria-label="Dashboard menu" aria-expanded={mobileNav}
                onClick={() => setMobileNav(!mobileNav)}><Menu size={17} /></button>
              <div className="demo-path"><span>{views[active].section}<ChevronRight size={13}/></span>
                <strong>{views[active].name}</strong></div>
              {expanded && <span className="demo-sample">Sample data</span>}
              <div className="demo-weather">{snow ? <CloudSnow size={16}/> : <Sun size={16}/>}
                {snow ? "−7°" : "21°"}<span>Ottawa</span>
              </div>
              <div className="demo-actions">
                {themeToggle}
                <button type="button" onClick={resetDemo} title="Reset demo" aria-label="Reset demo"><RotateCcw size={16} /></button>
                <button type="button" ref={expand} onClick={toggleSize} aria-label={zoomAction} title={zoomAction}>
                  {expanded ? <X size={19} /> : <Maximize2 size={16} />}
                </button>
              </div>
            </div>
            {order.map((id, n) => (
              <div role="tabpanel" id={"tour-screen-" + n} aria-labelledby={"tour-control-" + n}
                key={id} hidden={active !== id} className="demo-panel" ref={el => { panels.current[id] = el; }}>
                {visited.includes(id) && <div className="demo-content" key={reset + "-" + (targets[id]?.serial || 0)}>
                  {id === "dispatch" && <Dispatch focusId={targets.dispatch?.id} />}
                  {id === "contracts" && <Contracts focusId={targets.contracts?.id} estimate={targets.contracts?.estimate} />}
                  {id === "map" && <LiveMap focusId={targets.map?.id} />}
                  {id === "quotes" && <Quotes />}
                </div>}
              </div>
            ))}
            <div className="demo-toast" role="status">{message}</div>
          </div>
        </div>
      </dialog>
    </DemoContext.Provider>
  );
}

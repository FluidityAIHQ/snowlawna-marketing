"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { FilePenLine, Headset, Map as MapIcon, Ruler, Pause, Play } from "lucide-react";

import { Workspace } from "@/components/demo/workspace";
import type { Screen } from "@/components/demo/model";

const screens: Screen[] = ["dispatch", "map", "contracts", "quotes"];
const tabs = [
  {
    title: "Dispatch", Icon: Headset,
    copy: "Assign a driver to a callback or send a crew to follow up on a complaint.",
  },
  {
    title: "Live map", Icon: MapIcon,
    copy: "Choose a route, zoom in and select a stop to see its driver and job status.",
  },
  {
    title: "Contracts", Icon: FilePenLine,
    copy: "Search by client or address, edit a contract and see the seasonal total change.",
  },
  {
    title: "Quotes", Icon: Ruler,
    copy: "Trace a service area on the map and preview the updated quote.",
  },
];

export function TourTabs() {
  const [active, setActive] = useState(0);
  const [visited, setVisited] = useState<Screen[]>(["dispatch"]);
  function visit(n: number) {
    setActive(n);
    setVisited(previous => previous.includes(screens[n]) ? previous : [...previous, screens[n]]);
  }
  const [playing, setPlaying] = useState(false);
  const [restart, setRestart] = useState(0);
  const controls = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    function start() {
      setActive(0);
      setRestart(n => n + 1);
      setPlaying(true);
    }
    window.addEventListener("snowlawna:tour", start);
    return () => window.removeEventListener("snowlawna:tour", start);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (active === tabs.length - 1) setPlaying(false);
      else visit(active + 1);
    }, 6200);
    return () => window.clearTimeout(timer);
  }, [playing, active, restart]);

  function select(n: number) {
    setPlaying(false);
    visit(n);
    controls.current[n]?.focus({ preventScroll: true });
  }
  function onKeys(e: KeyboardEvent<HTMLDivElement>) {
    const moves: Record<string, number> = { ArrowLeft: active - 1, ArrowUp: active - 1, ArrowDown: active + 1, ArrowRight: active + 1, Home: 0, End: tabs.length - 1 };
    if (!(e.key in moves)) return;
    e.preventDefault();
    select((moves[e.key] + tabs.length) % tabs.length);
  }

  return (
    <div className="tour-view">
      <div className="tour-text">
        <p className="section-tag">Product tour</p>
        <h2 id="product-title" className="display-title">Your day on dispatch.</h2>
        <div role="tablist" aria-label="Product tour" className="tour-choices" onKeyDown={onKeys}>
          {tabs.map(({ title, Icon, copy }, n) => (
            <button key={title} type="button" role="tab" aria-controls={"tour-screen-" + n}
              id={"tour-control-" + n} aria-selected={active === n} tabIndex={active === n ? 0 : -1}
              ref={node => { controls.current[n] = node; }} onClick={() => select(n)}>
              <span><Icon size={21} strokeWidth={1.7} aria-hidden />{title}</span>
              <span className="tour-details" aria-hidden><span>{copy}</span></span>
              {playing && active === n && <i className="tour-timer" key={restart} />}
            </button>
          ))}
        </div>
        <div className="tour-caption">
          <p aria-live="polite">{tabs[active].copy}</p>
          <button type="button" className="tour-toggle" onClick={() => {
            if (!playing && active === tabs.length - 1) setActive(0);
            setPlaying(!playing);
          }}>
            {playing ? <Pause size={13} fill="currentColor" aria-hidden /> : <Play size={13} fill="currentColor" aria-hidden />}
            {playing ? "Pause tour" : active === tabs.length - 1 ? "Replay tour" : "Play tour"}
          </button>
        </div>
      </div>
      <div className="tour-example">
        <Workspace active={screens[active]} visited={visited}
          onSwitch={screen => visit(screens.indexOf(screen))}
          onInteract={() => setPlaying(false)} />
        <p>Interactive demo · Sample data only</p>
      </div>
    </div>
  );
}

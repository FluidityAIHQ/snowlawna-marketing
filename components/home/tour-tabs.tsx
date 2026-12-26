"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { FilePenLine, Headset, Map as MapIcon, Ruler, Pause, Play } from "lucide-react";

const tabs = [
  {
    title: "Dispatch", Icon: Headset,
    copy: "Check which crews are out, what’s running late and which stops still need attention.",
    alt: "Storm dispatch board showing crews, notes and job status.",
  },
  {
    title: "Live map", Icon: MapIcon,
    copy: "See every route, truck and property together. Check a crew’s progress while you’re on the phone with a customer.",
    alt: "Plow routes, vehicle locations and progress on an Ottawa street map.",
  },
  {
    title: "Contracts", Icon: FilePenLine,
    copy: "Look up a property to see what’s covered this season, what the customer paid and who’s on the route.",
    alt: "List of properties, services, prices and contract statuses.",
  },
  {
    title: "Quotes", Icon: Ruler,
    copy: "Trace a driveway or lawn on satellite imagery and see your seasonal estimate update as you draw.",
    alt: "A property with traced lawn and snow areas alongside its seasonal estimate.",
  },
];

export function TourTabs({ panels }: { panels: ReactNode[] }) {
  const [active, setActive] = useState(0);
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
      else setActive(active + 1);
    }, 6200);
    return () => window.clearTimeout(timer);
  }, [playing, active, restart]);

  function select(n: number) {
    setPlaying(false);
    setActive(n);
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
        {tabs.map((item, n) => (
          <div key={item.title} role="tabpanel" hidden={active !== n} aria-labelledby={"tour-control-" + n}
            id={"tour-screen-" + n} className="example-frame">
            <div role="img" aria-label={item.alt}>{panels[n]}</div>
          </div>
        ))}
        <p>Snowlawna workspace · Sample data</p>
      </div>
    </div>
  );
}

"use client";

import { memo, useState, type CSSProperties } from "react";
import Image from "next/image";
import { ArrowDown, ArrowRight, Pause, Play, Snowflake, Sun } from "lucide-react";
import { site } from "@/lib/site";

// Deterministic placement keeps the same flurry through hydration and season changes.
const Weather = memo(function Weather() {
  return (
    <div className="weather" aria-hidden>
      {Array.from({ length: 86 }, (_, i) => {
        const n = (i * 7919 + i * i * 347) % 1009;
        return <i key={i} style={{
          left: (i * 37.13) % 117 + "%",
          top: (n % 103) + "%",
          "--speed": (5 + (n % 90) / 10) + "s",
          "--offset": (-n / 29) + "s",
          "--alpha": 0.22 + (n % 51) / 100,
          "--flake": 1.5 + (n % 40) / 10 + "px",
        } as CSSProperties} />;
      })}
    </div>
  );
});

export function Hero() {
  const [summer, setSummer] = useState(false);
  const [paused, setPaused] = useState(false);
  return (
    <section className="season-hero" data-summer={summer} data-paused={paused} aria-labelledby="hero-title">
      <div className="scenery" aria-hidden>
        <div className="scene winter">
          <Image unoptimized src="/hero/winter.webp" fill preload alt="" />
        </div>
        <div className="scene summer">
          <Image unoptimized src="/hero/summer.webp" fill loading="eager" fetchPriority="low" alt="" />
        </div>
        <Weather />
      </div>
      <div className="page-gutter hero-inner">
        <div className="hero-copy">
          <div className="season-kicker anim-rise">
            {summer ? <Sun size={19} aria-hidden /> : <Snowflake size={20} aria-hidden />}
            Snow removal &amp; lawn care software
          </div>
          <h1 id="hero-title"><span>Two seasons.</span>{" "}<span>One operation.</span></h1>
          <p>Use Snowlawna to measure properties, send seasonal quotes and dispatch crews, from the first snowfall to the last cut.</p>
          <div className="hero-actions">
            <a href={site.demoAppUrl + "/signup"} className="action main-trial">Start free trial <ArrowRight size={19} aria-hidden /></a>
            <a className="action product-play" href="#product" onClick={() => window.dispatchEvent(new Event("snowlawna:tour"))}>
              <Play size={16} fill="currentColor" aria-hidden /> Watch tour
            </a>
          </div>
        </div>
        <div className="hero-bottom">
          <a className="explore" href="#product"><span><ArrowDown size={18} aria-hidden /></span> Scroll to explore</a>
          <div className="weather-controls">
            <div role="group" aria-label="Choose season" className="seasons">
              <button type="button" aria-pressed={!summer} onClick={() => setSummer(false)}>
                <Snowflake aria-hidden size={17} /> Winter
              </button>
              <button type="button" aria-pressed={summer} onClick={() => setSummer(true)}>
                <Sun aria-hidden size={17} /> Summer
              </button>
            </div>
            <button className="pause-scene" onClick={() => setPaused(!paused)} aria-label={paused ? "Play weather animation" : "Pause weather animation"}>
              {paused ? <Play size={15} fill="currentColor" /> : <Pause size={15} fill="currentColor" />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

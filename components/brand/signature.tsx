"use client";

import Link from "next/link";
import { useState } from "react";
import { Wordmark } from "./logo";

export function Signature({ onClick }: { onClick?: () => void }) {
  const [play, setPlay] = useState(0);
  return (
    <Link className="signature" aria-label="SnowLawna home" href="/" onClick={onClick}
      onNavigate={event => {
        const { pathname, search, hash } = window.location;
        if (pathname === "/") {
          if (!search && !hash) event.preventDefault();
          window.scrollTo({ top: 0 });
        }
        setPlay(previous => previous + 1);
      }}>
      <Wordmark key={play} />
    </Link>
  );
}

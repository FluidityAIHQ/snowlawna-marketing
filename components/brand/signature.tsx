"use client";

import Link from "next/link";
import { Fragment, useState } from "react";
import { SignatureMark } from "./logo";

export function Signature({ onClick }: { onClick?: () => void }) {
  const [play, setPlay] = useState(0);
  return (
    <Link className="signature" aria-label="Snowlawna home" href="/" onClick={onClick}
      onNavigate={event => {
        const { pathname, search, hash } = window.location;
        if (pathname === "/") {
          if (!search && !hash) event.preventDefault();
          window.scrollTo({ top: 0 });
        }
        setPlay(previous => previous + 1);
      }}>
      <Fragment key={play}>
        <SignatureMark />
        <span>Snowlawna</span>
      </Fragment>
    </Link>
  );
}

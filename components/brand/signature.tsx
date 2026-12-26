import Link from "next/link";
import { Mark } from "./logo";

export function Signature({ onClick }: { onClick?: () => void }) {
  return (
    <Link className="signature" aria-label="Snowlawna home" href="/" onClick={onClick}>
      <Mark tile={false} />
      Snowlawna
    </Link>
  );
}

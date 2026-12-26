import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { markSvg, toDataUri } from "@/lib/og-art";

export const alt = "Snowlawna — Two seasons. One operation. Snow and lawn software.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const [bold, medium, winter] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/Archivo-SemiExpanded-Bold.ttf")),
    readFile(join(process.cwd(), "assets/fonts/Archivo-Medium.ttf")),
    readFile(join(process.cwd(), "assets/winter-share.jpg")),
  ]);

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", position: "relative", fontFamily: "Archivo", color: "#fff", backgroundColor: "#071827" }}>
        {/* Satori draws images directly from embedded bytes. */}
        <img alt="" src={"data:image/jpeg;base64," + winter.toString("base64")} width={1355} height={630} style={{ position: "absolute", left: -42, top: 0 }} />
        <div style={{ display: "flex", flexDirection: "column", width: "100%", padding: "48px 60px", backgroundImage: "linear-gradient(90deg, rgba(4,17,28,.58), rgba(4,17,28,0))" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 30, fontWeight: 700, marginLeft: -13 }}>
            <img alt="" src={toDataUri(markSvg("none", "none"))} width={64} height={64} />
            Snowlawna
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 115, fontSize: 64, fontWeight: 700, lineHeight: 1.03 }}>
            <div>Two seasons.</div>
            <div style={{ color: "#a6e4ff" }}>One operation.</div>
          </div>
          <div style={{ fontSize: 27, marginTop: 25, fontWeight: 500 }}>Snow &amp; lawn software</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Archivo", data: bold, weight: 700, style: "normal" },
        { name: "Archivo", data: medium, weight: 500, style: "normal" },
      ],
    },
  );
}

// Sample Ottawa rates from Snowlawna's quotes and driveway-pricing modules.
// Input is square metres. Keep prices in CAD cents until display.
type Measurements = Partial<Record<"lawn" | "driveway" | "walkway" | "other", number>>;
const clearing = [
  ["driveway", "Driveway", 600, 90],
  ["walkway", "Walkway", 800, 120],
  ["other", "Other", 600, 90],
] as const;

export function estimate(areas: Measurements, push = false) {
  const lines: { label: string; quantity: string; amount: number }[] = [];
  const lawn = Math.round((areas.lawn ?? 0) / 0.092903);
  if (lawn) {
    const amount = lawn * 45;
    lines.push({ label: "Lawn", quantity: lawn.toLocaleString("en-CA") + " ft²", amount });
    if (amount < 35000) lines.push({ label: "Lawn minimum", quantity: "", amount: 35000 - amount });
  }
  const snow = clearing.filter(([kind]) => Math.round((areas[kind] ?? 0) * 100) > 0);
  if (snow.length) {
    let subtotal = push ? 4500 : 35000;
    lines.push({ label: "Base fee", quantity: "", amount: subtotal });
    for (const [kind, label, seasonal, perPush] of snow) {
      const sqm = Math.round(areas[kind]! * 100) / 100;
      const amount = Math.round(sqm * (push ? perPush : seasonal));
      subtotal += amount;
      lines.push({ label, quantity: sqm + " m²", amount });
    }
    const minimum = push ? 6000 : 45000;
    if (subtotal < minimum) lines.push({ label: "Snow minimum", quantity: "", amount: minimum - subtotal });
  }
  const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);
  const discount = lawn && snow.length ? Math.round(subtotal / 10) : 0;
  const total = subtotal - discount;
  const label = push && snow.length ? (lawn ? "Lawn season + snow per push" : "Per-push total") : "Season total";
  return { lines, total, label, subtotal, discount, hasSnow: snow.length > 0 };
}

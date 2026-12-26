import { createContext, useContext } from "react";

export type Screen = "dispatch" | "map" | "contracts" | "quotes";
export type Season = "snow" | "lawn";

export interface Stop {
  id: string;
  address: string;
  name: string;
  service: "Snow" | "Lawn" | "Snow & lawn";
  price: number;
  note: string;
  route: string;
  driver: string;
  status: "Pending" | "Assigned" | "In progress" | "Completed";
  time: string;
  contract: "Active" | "Pending" | "Expired";
  kind: "Residential" | "Commercial";
  work: "callback" | "issue" | "regular";
}

export const routes = ["Westboro", "Glebe", "Centretown"];
export const drivers = ["Marc Dubois", "Alex Chen", "Sam Roy"];

// A single fictitious fleet shared by all tour views. No customer or tenant input.
const examples: [string, string, Stop["service"], number, Stop["work"], Stop["status"], string][] = [
  ["18 Juniper Crescent", "Jamie Ellis", "Snow & lawn", 2920.14, "callback", "Pending", "Car has moved. Please return for the left side."],
  ["402 Aspen Row", "Taylor Avery", "Snow & lawn", 1850, "issue", "Pending", "The front walkway still needs a pass."],
  ["77 Birchwood Lane", "Drew Martin", "Snow", 975, "callback", "In progress", "Use the side entrance."],
  ["Frostline Plaza", "Northfield Group", "Snow & lawn", 5400, "regular", "Completed", "Keep the loading bay accessible."],
  ["1260 Harbour Road", "Morgan Reid", "Snow & lawn", 2630, "callback", "Assigned", "Check the narrow path by the garage."],
  ["35 Maple Hollow", "Jess Tremblay", "Snow & lawn", 2190, "issue", "Pending", "Please check behind the garden gate."],
  ["8 Cedar Park", "Avery Wilson", "Lawn", 1480, "callback", "Completed", "Gate is on the left."],
  ["14 Spruce Terrace", "Riley Campbell", "Snow & lawn", 1740, "regular", "Assigned", "Leave the side path open."],
  ["60 Mill Street", "Mill Court Offices", "Snow", 4650, "regular", "Completed", "Use the east entrance."],
  ["25 Fern Way", "Chris Patel", "Lawn", 1850, "regular", "Pending", "Front lawn only."],
  ["91 Pine Ridge", "Jordan Bell", "Snow & lawn", 2870, "regular", "Pending", "Call the office at the gate."],
  ["4 Willow Court", "Casey Lee", "Snow", 1050, "regular", "Completed", "Shared entrance."],
];

export function createStops(): Stop[] {
  return examples.map(([address, name, service, price, work, status, note], i) => ({
    id: String(i + 1).padStart(5, "0"), address, name, service, price, work, status, note,
    route: routes[i % 3], driver: status === "Pending" ? "" : drivers[i % 3],
    time: ["07:30", "07:45", "08:00", "06:15", "08:30", "09:00", "06:30", "09:15", "06:45", "10:15", "10:45", "06:10"][i],
    contract: i < 9 ? "Active" : i === 11 ? "Expired" : "Pending",
    kind: i === 3 || i === 8 ? "Commercial" : "Residential",
  }));
}

export type Estimate = Pick<Stop, "service" | "price">;

type DemoState = {
  stops: Stop[];
  routes: string[];
  season: Season;
  selectedId: string;
  selectStop: (id: string) => void;
  updateStop: (id: string, patch: Partial<Stop>) => void;
  go: (screen: Screen, stopId?: string, estimate?: Estimate) => void;
  toast: (message: string) => void;
};

export const DemoContext = createContext<DemoState | null>(null);

export function useDemo() {
  const demo = useContext(DemoContext);
  if (!demo) throw new Error("Tour needs a sample workspace");
  return demo;
}

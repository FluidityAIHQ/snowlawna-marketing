"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpDown, CalendarX2, ChevronRight, CircleDollarSign, Download,
  FileCheck2, FileClock, LayoutGrid, Leaf, List, MapPin, Route, Ruler,
  Search, Snowflake, StickyNote, X,
} from "lucide-react";
import { useDemo, type Estimate, type Stop } from "./model";
import "./contracts.css";

const statusNames = { Active: "Active", Pending: "Quotation", Expired: "Expired" };
const services = { Snow: "Snow removal", Lawn: "Lawn care", "Snow & lawn": "Snow & lawn" };
const dollars = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", minimumFractionDigits: 0 });
const ref = (item: Stop) => "#26-" + item.id;

// Just the contract columns shown in the product export. Leave internal notes out.
function exportContracts(rows: Stop[]) {
  const data = rows.map(row => [ref(row), row.name, row.address, statusNames[row.contract], row.price]
    .map(value => '"' + String(value).replaceAll('"', '""') + '"').join(","));
  const file = new Blob([["ID,Client,Address,Status,Price", ...data].join("\r\n")], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "snowlawna-sample-contracts.csv";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function Agreement({ item, estimate, onClose }: { item: Stop; estimate?: Estimate; onClose: () => void }) {
  const { go, updateStop, toast } = useDemo();
  // Another panel can update this property while the editor is hidden.
  const [draft, setDraft] = useState<Partial<Pick<Stop, "service" | "contract" | "note">> & { price?: string }>(
    estimate ? { price: estimate.price.toFixed(2), service: estimate.service } : {},
  );
  const values = { ...item, ...draft };
  return (
    <form className="demo-page ct-editor"
      onKeyDown={event => {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          onClose();
        }
      }}
      onSubmit={event => {
        event.preventDefault();
        const { price, note, ...changed } = draft;
        updateStop(item.id, {
          ...changed,
          ...(price !== undefined && { price: Number(price) }),
          ...(note !== undefined && { note: note.trim() }),
        });
        toast("Contract settings saved.");
        onClose();
      }}>
      <div className="demo-heading">
        <div>
          <p className="ct-label">Seasonal agreement · {ref(item)}</p>
          <h3 className="demo-title">{item.address}</h3>
        </div>
        <button type="button" className="ct-close" aria-label="Close contract" onClick={onClose}><X size={18} /></button>
      </div>
      <div className="ct-party">
        <strong>{item.name}</strong>
        <span>{item.kind}</span>
        <button type="button" onClick={() => go("map", item.id)}><Route size={14} />{item.route}</button>
      </div>
      {estimate && <p className="ct-estimate">Review the new quote and save to update this sample agreement.</p>}
      <div className="ct-fields">
        <label>Contract status
          <select className="demo-input" value={values.contract}
            onChange={e => setDraft({ ...draft, contract: e.target.value as Stop["contract"] })}>
            {Object.entries(statusNames).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
          </select>
        </label>
        <label>Service
          <select className="demo-input" value={values.service}
            onChange={e => setDraft({ ...draft, service: e.target.value as Stop["service"] })}>
            {Object.entries(services).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
          </select>
        </label>
        <label>Seasonal price (CAD)
          <input className="demo-input" type="number" min="0" max="1000000" step="0.01" required value={values.price}
            onChange={e => setDraft({ ...draft, price: e.target.value })} />
        </label>
        <label className="ct-wide">Internal note
          <textarea className="demo-input" rows={2} maxLength={280} placeholder="Access instructions or follow-up notes"
            value={values.note} onChange={e => setDraft({ ...draft, note: e.target.value })} />
        </label>
      </div>
      <div className="ct-actions">
        <button type="button" className="demo-btn" onClick={() => go("quotes", item.id)}><Ruler size={14} />New quote</button>
        <button type="submit" className="demo-btn primary">Save changes</button>
      </div>
    </form>
  );
}

export function Contracts({ focusId, estimate }: { focusId?: string; estimate?: Estimate }) {
  const { stops, selectStop, go, toast, season } = useDemo();
  const [editing, setEditing] = useState(focusId);
  const [pendingQuote, setPendingQuote] = useState(estimate);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Stop["contract"] | "">("");
  const [sort, setSort] = useState("default");
  const [list, setList] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const previous = useRef({ id: focusId, scroll: 0 });
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    if (editing) {
      el.querySelector<HTMLButtonElement>(".ct-close")?.focus({ preventScroll: true });
    } else if (previous.current.id) {
      const target = el.querySelector<HTMLButtonElement>(`[data-open-contract="${previous.current.id}"]`);
      const fallback = el.querySelector<HTMLInputElement>(".ct-search input");
      (target ?? fallback)?.focus({ preventScroll: true });
      el.scrollTop = target ? previous.current.scroll : 0;
    }
  }, [editing]);
  const current = stops.find(row => row.id === editing);
  const quotations = stops.filter(row => row.contract === "Pending");
  const active = stops.filter(row => row.contract === "Active");
  const sum = (rows: Stop[]) => rows.reduce((total, row) => total + row.price, 0);
  const value = sum(active);
  const stats = [
    { key: "Pending", Icon: FileClock, label: "Open quotations", count: quotations.length, detail: dollars.format(sum(quotations)) + " awaiting signature" },
    { key: "Active", Icon: FileCheck2, label: "Active contracts", count: active.length, detail: stops.length + " contracts in total" },
    { key: "Value", Icon: CircleDollarSign, label: "Seasonal value", count: value, detail: "Active · before tax" },
    { key: "Expired", Icon: CalendarX2, label: "Expired", count: stops.filter(row => row.contract === "Expired").length, detail: "Ready for renewal" },
  ] as const;
  const text = query.trim().toLowerCase();
  const rows = stops.filter(row => (!filter || row.contract === filter) &&
    [row.address, row.name, row.route, row.kind, ref(row), services[row.service]].join(" ").toLowerCase().includes(text));
  if (sort === "high") rows.sort((a, b) => b.price - a.price);
  else if (sort === "low") rows.sort((a, b) => a.price - b.price);
  else if (sort === "address") rows.sort((a, b) => a.address.localeCompare(b.address, "en", { numeric: true }));
  else if (season === "lawn") rows.sort((a, b) => Number(a.service === "Snow") - Number(b.service === "Snow"));

  function top() {
    panel.current?.scrollTo({ top: 0 });
  }
  function open(item: Stop) {
    previous.current = { id: item.id, scroll: panel.current?.scrollTop ?? 0 };
    top();
    selectStop(item.id);
    setEditing(item.id);
  }
  return (
    <div className="ct-panel" ref={panel}>
      {current ? (
        <Agreement item={current} estimate={pendingQuote} onClose={() => { top(); setPendingQuote(undefined); setEditing(undefined); }} />
      ) : (
        <>
          <div className="demo-page ct-index">
            <div className="demo-heading">
              <div>
                <p className="ct-label">Sales</p>
                <h3 className="demo-title">Contracts</h3>
                <p className="ct-sub">Manage your seasonal agreements.</p>
              </div>
              <div className="ct-switch">
                <button type="button" aria-label="Grid view" aria-pressed={!list} onClick={() => setList(false)}>
                  <LayoutGrid size={14} /><span>Grid</span>
                </button>
                <button type="button" aria-label="List view" aria-pressed={list} onClick={() => setList(true)}>
                  <List size={14} /><span>List</span>
                </button>
              </div>
              <button type="button" className="demo-btn ct-download" aria-label="Export CSV" title="Export CSV"
                disabled={!rows.length} onClick={() => { exportContracts(rows); toast("Sample contracts exported."); }}>
                <Download size={14} /><span>Export CSV</span>
              </button>
            </div>
            <div className="ct-stats" role="group" aria-label="Filter and sort contracts">
              {stats.map(({ key, Icon, label, count, detail }) => {
                const isValue = key === "Value";
                const share = count / Math.max(1, isValue ? value + sum(quotations) : stops.length);
                const pressed = isValue ? sort === "high" : filter === key;
                return (
                  <button type="button" key={key} data-contract={key} aria-pressed={pressed}
                    title={isValue ? "Sort by highest price" : "Filter by " + label.toLowerCase()}
                    onClick={() => {
                      if (isValue) setSort(pressed ? "default" : "high");
                      else setFilter(pressed ? "" : key);
                    }}>
                    <span className="ct-stat-label"><Icon size={14} />{label}</span>
                    <strong>{isValue ? dollars.format(count) : count}</strong>
                    <small>{detail}</small>
                    <span className="ct-meter"><i style={{ width: Math.round(share * 100) + "%" }} /></span>
                  </button>
                );
              })}
            </div>
            {(query || filter) && (
              <div className="ct-summary">
                <span>{rows.length} of {stops.length}{filter && " · " + statusNames[filter]}</span>
                <button type="button" onClick={() => { setFilter(""); setQuery(""); }}>Clear all</button>
              </div>
            )}
            {!rows.length && <p className="ct-empty">No matches. Try a different address or clear the filters.</p>}
            <div className="ct-cards" data-list={list}>
              {rows.map(row => (
                <article className="ct-card" key={row.id} data-contract={row.contract}>
                  <div className="ct-service" aria-hidden>
                    {row.service !== "Lawn" && <Snowflake size={row.service === "Snow" ? 18 : 14} />}
                    {row.service !== "Snow" && <Leaf size={row.service === "Lawn" ? 18 : 14} />}
                  </div>
                  <div className="ct-info">
                    <button type="button" className="ct-address" data-open-contract={row.id} onClick={() => open(row)}>{row.address}</button>
                    <p>{row.name} · {services[row.service]}</p>
                    <div className="ct-tags"><span>{statusNames[row.contract]}</span><span>{row.kind}</span><small>{ref(row)}</small></div>
                    <button type="button" className="ct-route" onClick={() => go("map", row.id)}
                      aria-label={"Show " + row.address + " on map"}><Route size={13} />{row.route}</button>
                    {row.note && <p className="ct-note"><StickyNote size={12} /><span>{row.note}</span></p>}
                  </div>
                  <div className="ct-footer">
                    <div><strong>{dollars.format(row.price)}</strong><small>Seasonal · before tax</small></div>
                    <button type="button" className="ct-icon" title="View on map" aria-label={"Map for " + row.address}
                      onClick={() => go("map", row.id)}><MapPin size={15} /></button>
                    <button type="button" className="ct-icon" title="New quote" aria-label={"New quote for " + row.address}
                      onClick={() => go("quotes", row.id)}><Ruler size={15} /></button>
                    <button type="button" className="demo-btn" aria-label={"Details for " + row.address}
                      onClick={() => open(row)}>Details <ChevronRight size={13} /></button>
                  </div>
                </article>
              ))}
            </div>
          </div>
          <div className="ct-search">
            <Search size={15} />
            <input type="search" aria-label="Search contracts" placeholder="Search address, client or ID" value={query}
              onChange={e => { setQuery(e.target.value); top(); }} />
            <span aria-live="polite">{rows.length}</span>
            <label title="Sort contracts"><ArrowUpDown size={15} />
              <select aria-label="Sort contracts" value={sort} onChange={e => { setSort(e.target.value); top(); }}>
                <option value="default">Default order</option>
                <option value="address">Address</option>
                <option value="high">Price high to low</option>
                <option value="low">Price low to high</option>
              </select>
            </label>
          </div>
        </>
      )}
    </div>
  );
}

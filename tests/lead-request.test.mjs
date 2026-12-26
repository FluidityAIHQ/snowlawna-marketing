import assert from "node:assert/strict";
import { test } from "node:test";
import { readLeadRequest } from "../lib/lead-request.ts";
import { validateLead } from "../lib/lead-schema.ts";
import { rateLimit } from "../lib/rate-limit.ts";

const origin = "https://snowlawna.ca";
const demo = {
  intent: "demo", name: "Example Driver", email: "Driver+demo@example.invalid",
  company: "Example Fleet", services: ["snow", "lawn"],
};

function read(body, headers = {}) {
  return readLeadRequest(new Request(origin + "/api/leads", { method: "POST", headers, body }));
}

test("both browser submission modes preserve the same demo request", async () => {
  const json = await read(JSON.stringify(demo), { "Content-Type": "application/json; charset=utf-8", origin });
  assert.equal(json.isForm, false);
  for (const form of [new URLSearchParams(), new FormData()]) {
    for (const [key, value] of Object.entries(demo)) {
      for (const item of [value].flat()) form.append(key, item);
    }
    const native = await read(form, { origin });
    assert.equal(native.isForm, true);
    assert.deepEqual(validateLead(native.raw), validateLead(json.raw));
  }
});

test("foreign browser submissions and unreadable data are rejected before storage", async () => {
  const headers = { "Content-Type": "application/json" };
  const local = await readLeadRequest(new Request("http://localhost:4168/api/leads", {
    method: "POST", headers: { ...headers, origin: "http://127.0.0.1:4168", host: "127.0.0.1:4168" }, body: "{}",
  }));
  assert.equal(local.isForm, false);
  assert.equal((await read("{}", { ...headers, origin: "https://example.invalid" })).status, 403);
  assert.equal((await read("{}", { ...headers, "sec-fetch-site": "cross-site" })).status, 403);
  assert.equal((await read("{}", { ...headers, origin: "null" })).status, 403);
  assert.equal((await read("", { "Content-Type": "text/application/json" })).status, 415);
  for (const bad of ["[1]", "null", "bad {"]) assert.equal((await read(bad, headers)).status, 400);
});

test("the body limit counts bytes even without Content-Length, including form data", async () => {
  const body = "é".repeat(9000);
  for (const type of ["application/json", "application/x-www-form-urlencoded", "multipart/form-data"]) {
    const response = await read(body, { "Content-Type": type });
    assert.equal(response.status, 413);
  }
  assert.equal((await read("{}", { "Content-Type": "application/json", "Content-Length": "17000" })).status, 413);
});

test("contact messages and demo requests require different fields and a single mailbox", () => {
  assert.equal(validateLead({ ...demo, company: "" }).ok, false);
  const contact = { ...demo, intent: "contact", company: "" };
  assert.equal(validateLead(contact).ok, false);
  const result = validateLead({ ...contact, message: "Can I book a demo?", source: "/contact?name=test#lead-form" });
  assert.equal(result.ok, true);
  assert.equal(result.lead.email, "driver+demo@example.invalid");
  assert.equal(result.lead.source, "/contact");
  for (const email of ["Name<user@example.invalid>", "a,b@example.invalid", "a@example.invalid\r\nBcc:other"]) {
    assert.equal(validateLead({ ...demo, email }).ok, false);
  }
});

test("the sixth request in the window is limited, without blocking other callers", () => {
  const options = { limit: 5, windowMs: 600_000 };
  for (let i = 0; i < 5; i++) assert.equal(rateLimit("sender", options).ok, true);
  const blocked = rateLimit("sender", options);
  assert.equal(blocked.ok, false);
  assert.ok(blocked.retryAfterSeconds > 0);
  assert.equal(rateLimit("another", options).ok, true);
});

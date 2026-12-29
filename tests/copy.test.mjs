// COPY (the owner, 29 December 2026): the LynkOmni copy icon stands inside a field at its end. Two sheets, the back one open, and the dot of
// what is taken; once copied, the tick takes the dot's place. Both share the same two sheets.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const path = (id) => / d="([^"]+)"/.exec(readFileSync(new URL(`../src/ui/lynkomni-${id}.svg`, import.meta.url), "utf8"))[1];
const sheets = "M5 15.3A2.4 2.4 0 0 1 3.4 13V6A2.6 2.6 0 0 1 6 3.4H13A2.4 2.4 0 0 1 15.3 5M11.2 8.6H18A2.6 2.6 0 0 1 20.6 11.2V18A2.6 2.6 0 0 1 18 20.6H11.2A2.6 2.6 0 0 1 8.6 18V11.2A2.6 2.6 0 0 1 11.2 8.6Z";
test("the copy icon keeps its drawing", () => {
  assert.equal(path("ui-copy"), sheets + "M15.3 14.6a.7.7 0 1 1-1.4 0a.7.7 0 1 1 1.4 0");
  assert.equal(path("ui-copy-done"), sheets + "M11.7 14.7L13.7 16.7L17.5 12.6");
});

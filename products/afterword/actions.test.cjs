// Run with node --test actions.test.cjs
const {test} = require("node:test");
const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
const {example,parse,missing,followUp,csv} = require("./actions.js");

test("pricing page example yields three actions and one question", () => {
  const rows = parse(example);
  assert.deepEqual(rows.map(r => [r.task, r.owner, r.due, missing(r)]), [
    ["Send the final copy", "Maya", "by Thursday", ""],
    ["Publish the page", "Ravi", "by Friday", ""],
    ["Check the signup form on mobile", "", "", "Owner and date"]
  ]);
  assert.equal(rows[0].source, example.split("\n")[1]);
  assert.match(followUp(rows), /Who can check the signup form on mobile, and by when\?/);
  assert.equal(readFileSync(__dirname + "/example-actions.csv","utf8"), "\uFEFF" + csv(rows));
});

test("an edit resolves the open item", () => {
  const updated = example.replace("Check the signup form on mobile.", "Jo will check the signup form on mobile by Wednesday.");
  assert.deepEqual(parse(updated).map(missing), ["","",""]);
  assert.ok(followUp(parse(updated)).includes("Jo will check the signup form on mobile by Wednesday."));
  assert.ok(!followUp(parse(updated)).includes("?"));
});

test("no invented owner, speaker, or date", () => {
  const rows = parse("We will send this tomorrow.\nI'll draft the note.\nMei: I'll share the deck.\nMaya to book the room.\nSend it to Leo by Monday.");
  assert.deepEqual(rows.map(r => [r.owner,r.due]), [
    ["","tomorrow"], ["",""], ["Mei",""], ["Maya",""], ["","by Monday"]
  ]);
  assert.ok(followUp(rows).includes("Maya, when can you book the room?"));
  assert.ok(followUp(rows).includes("Who can send it to Leo by Monday?"));
});

test("ignores questions, negatives and context", () => {
  const rows = parse("The client approved it. Can we ship next week? Ravi will not publish. Maya will try to send it.\n");
  assert.deepEqual(rows, []);
  assert.equal(followUp(rows), "");
  assert.deepEqual(parse("   \n"), []);
});

test("retains written dates, including the difference between on and by", () => {
  const rows = parse("- João to schedule a walkthrough on 15 May.\n• Ana Pérez will call next Tuesday.\nSam will review the file by 2028-03-05.\nKim will check the order by July 8, 2028.");
  assert.deepEqual(rows.map(r=>r.due), ["on 15 May","next Tuesday","by 2028-03-05","by July 8, 2028"]);
  assert.equal(rows[1].owner, "Ana Pérez");
});

test("CSV escapes commas, quotes and formula prefixes", () => {
  const out = csv(parse('Maya to share "notes, links" by Friday.\n@Ravi will =SUM(B2) tomorrow.'));
  assert.ok(out.includes('"Share ""notes, links"""'));
  assert.ok(out.includes('"\'=SUM(B2)","\'@Ravi"'));
});

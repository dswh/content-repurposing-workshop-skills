"use strict";

const { parse, missing, followUp, csv, example } = Afterword;
const get = id => document.getElementById(id);
const notes = get("notes");
const copy = get("copy-draft");
const download = get("export");
const draft = get("preview");
let rows = [];
let feedback;
let previous = "";

function node(tag, className, text = "") {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  return element;
}

function icon(id) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  const use = document.createElementNS(ns, "use");
  use.setAttribute("href", "#" + id);
  svg.setAttribute("aria-hidden", "true");
  svg.append(use);
  return svg;
}

function item({ task, owner, due }) {
  const li = node("li");
  const name = node("span", owner ? "owner" : "absent");
  const time = node("span", due ? "date" : "absent");
  const avatar = node("span", "avatar");
  avatar.setAttribute("aria-hidden", "true");
  if (owner) {
    avatar.textContent = owner.replace(/^@/, "")[0];
    avatar.classList.add("color" + (owner.charCodeAt(0) % 4));
  } else {
    avatar.classList.add("unknown");
    avatar.append(icon("person"));
  }
  name.append(avatar, owner || "No owner");
  time.append(icon("date"), due || "No date");
  const details = node("div", "details");
  details.append(name, time);
  li.append(node("strong", "", task), details);
  return li;
}

function clearFeedback() {
  clearTimeout(feedback);
  copy.querySelector("use").setAttribute("href", "#copy");
  copy.querySelector("span").textContent = "Copy follow-up";
  get("copied").textContent = "";
}

function update() {
  clearFeedback();
  rows = parse(notes.value);
  const gaps = rows.filter(missing).length;
  get("count").textContent = rows.length;
  get("review").textContent = gaps ? gaps + " to clarify" : rows.length ? "All assigned and dated" : "";
  get("review").classList.toggle("warn", !!gaps);
  get("tasks").replaceChildren(...rows.map(item));
  get("empty").hidden = !!rows.length;
  get("empty").textContent = notes.value.trim()
    ? "No actions matched. Try a line like “Maya will send the copy by Thursday.”"
    : "Add a commitment in the notes to see it here.";
  copy.disabled = download.disabled = !rows.length;
  draft.textContent = followUp(rows);
  get("message").hidden = !rows.length;
  get("clear").textContent = previous && !notes.value ? "Undo" : "Clear";
  get("clear").disabled = !previous && !notes.value;
  get("restore").disabled = notes.value === example;
}

notes.addEventListener("input", update);

function replaceNotes(next) {
  previous = notes.value;
  notes.value = next;
  notes.focus({preventScroll: true});
  notes.scrollTop = 0;
  update();
}
get("restore").addEventListener("click", () => {
  if (notes.value.trim() && !window.confirm("Replace your notes with the example?")) return;
  replaceNotes(example);
});
get("clear").addEventListener("click", () => replaceNotes(notes.value ? "" : previous));
get("start").addEventListener("click", () => {
  if (notes.value === example) replaceNotes("");
  else notes.focus({preventScroll: true});
});

copy.addEventListener("click", async () => {
  const message = draft.textContent;
  let success = false;
  try {
    await navigator.clipboard.writeText(message);
    success = true;
  } catch {
    const range = document.createRange();
    range.selectNodeContents(draft);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    try { success = document.execCommand("copy"); } catch {}
    if (success) selection.removeAllRanges();
  }
  if (message !== draft.textContent) return;
  clearFeedback();
  if (success) {
    copy.querySelector("use").setAttribute("href", "#check");
    copy.querySelector("span").textContent = "Copied";
    get("copied").textContent = "Copied to clipboard";
    feedback = setTimeout(clearFeedback, 2600);
  } else {
    get("copied").textContent = "Select and copy the draft below";
    get("message").scrollIntoView({block: "center"});
  }
});

download.addEventListener("click", () => {
  const blob = new Blob(["\uFEFF", csv(rows)], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "afterword-actions.csv";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
});

notes.value = example;
update();

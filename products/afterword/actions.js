// Each result keeps the original sentence so the writer can check the draft.
(function (root) {
  "use strict";

  const example = [
    "The client approved the new pricing page.",
    "Maya will send the final copy by Thursday.",
    "Ravi will publish the page by Friday.",
    "Check the signup form on mobile."
  ].join("\n");

  const weekday = "(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)";
  const month = "(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)";
  const day = "\\d{1,2}(?:st|nd|rd|th)?";
  const when = [
    "(?:(?:next|this) )?" + weekday,
    "today|tomorrow|tonight|next week|end of (?:the )?(?:day|week|month)|EOD|EOW",
    "\\d{4}-\\d{2}-\\d{2}|\\d{1,2}/\\d{1,2}(?:/\\d{2,4})?",
    "(?:" + month + " " + day + "|" + day + " " + month + ")(?:,? \\d{4})?"
  ].join("|");
  const dateEnding = new RegExp("[, ]+((?:(?:due(?: by| on)?|by|before|on) )?(" + when + ")(?: (?:morning|afternoon|evening|at \\d{1,2}(?::\\d\\d)?(?: ?[ap]m)?))?)$", "i");
  const imperative = /^(?:add|approve|arrange|assign|audit|book|build|call|change|check|circulate|clean|close|collect|compare|compile|complete|confirm|contact|coordinate|create|decide|deliver|deploy|design|draft|edit|email|evaluate|export|file|finali[sz]e|find|finish|fix|follow up|gather|get|give|hire|identify|invite|launch|list|make|meet|merge|move|notify|order|organize|pay|pitch|plan|post|prepare|present|print|prioriti[sz]e|publish|pull|push|reach out|record|release|remove|reply|report|research|resolve|return|review|revise|run|schedule|send|set|share|ship|sign|start|submit|summari[sz]e|sync|test|track|update|upload|validate|verify|write)\s+/i;
  const person = /^@?\p{Lu}[\p{L}\p{M}'’.-]*(?: \p{Lu}[\p{L}\p{M}'’.-]*){0,2}$/u;
  const unnamed = /^(?:I|we|you|they|he|she|it|our team|team|everyone|anyone|someone|somebody|who|tbd|unassigned|need|needs|we need|I need|let['’]s)$/i;
  const ignore = /^(?:the|a|an|no|this|that|there|what|why|when|where|how|if|maybe|can|could|should|do|please|action|task|todo|note|notes|decision|reminder|update|status|question|context|next steps?)\b/i;

  function extract(source) {
    if (source.endsWith("?")) return null;
    let task = source.replace(/[.!]+$/, "").replace(/\s+/g, " ");
    const explicit = /^(?:action(?: item)?|task|todo|to-do|next step)\s*[:\-]\s*/i.test(task);
    task = task.replace(/^(?:action(?: item)?|task|todo|to-do|next step)\s*[:\-]\s*/i, "");
    const speaker = task.match(/^([^\s:]+(?: [^\s:]+){0,2}):\s+(.+)$/u);
    let speakerName = "";
    if (speaker && person.test(speaker[1]) && !ignore.test(speaker[1])) {
      speakerName = unnamed.test(speaker[1]) ? "" : speaker[1];
      task = speaker[2];
    }
    // A labelled speaker owns "I'll". Quoting a request does not imply ownership.
    const commitment = !imperative.test(task) && task.match(/^(.{1,64}?)(?: (?:will|to)|['’]ll) (.+)$/i);
    let owner = "";
    if (commitment) {
      const subject = commitment[1];
      if (unnamed.test(subject)) owner = /^I$/i.test(subject) ? speakerName : "";
      else if (person.test(subject) && !ignore.test(subject)) owner = subject;
      else return null;
      task = commitment[2];
    } else {
      task = task.replace(/^please /i, "");
      if (!explicit && !imperative.test(task)) return null;
    }
    if (/^(?:not|never|no longer|probably|possibly|maybe|be|have to|try to|need to|won['’]t|don['’]t)\b/i.test(task)) return null;

    const ending = task.match(dateEnding);
    const due = ending ? ending[1] : "";
    if (ending) task = task.slice(0, ending.index).trim();
    if (!task || !/\p{L}/u.test(task)) return null;
    return { task: task[0].toUpperCase() + task.slice(1), owner, due, source };
  }

  function parse(text) {
    return text.split(/\n+|(?<=[.!?;])\s+/)
      .map(line => line.trim().replace(/^(?:[-*•]|\d+[.)])\s+/, "").replace(/^\[ \]\s+/, "").replace(/;$/, ""))
      .filter(Boolean).map(extract).filter(Boolean);
  }

  function missing(row) {
    if (!row.owner && !row.due) return "Owner and date";
    if (!row.owner) return "Owner";
    if (!row.due) return "Date";
    return "";
  }

  function followUp(rows) {
    if (!rows.length) return "";
    const ready = [], open = [];
    for (const {task, owner, due} of rows) {
      const action = /^[A-Z][a-z]/.test(task) ? task[0].toLowerCase() + task.slice(1) : task;
      const timing = due.replace(/^due /i, "");
      if (owner && due) ready.push(owner + " will " + action + " " + timing + ".");
      else if (owner) open.push(owner + ", when can you " + action + "?");
      else open.push("Who can " + action + (due ? " " + timing : ", and by when") + "?");
    }
    let body = "Hi team,\n\n";
    if (ready.length) body += "Here’s my read of the next steps.\n\n- " + ready.join("\n- ");
    if (open.length) body += (ready.length ? "\n\n" : "") + "Could you help me fill in the gaps?\n\n- " + open.join("\n- ");
    return body + "\n\nThanks!";
  }

  function csv(rows) {
    const quote = value => {
      const safe = /^\s*[=+\-@\t\r]/.test(value) ? "'" + value : value;
      return '"' + safe.replace(/"/g, '""') + '"';
    };
    const values = [["Action","Owner","Timing as written","Missing","Source sentence"],
      ...rows.map(row => [row.task, row.owner, row.due, missing(row), row.source])];
    return values.map(record => record.map(quote).join(",")).join("\r\n") + "\r\n";
  }

  const actions = {example, parse, missing, followUp, csv};
  if (typeof module === "object") module.exports = actions;
  else root.Afterword = actions;
})(globalThis);

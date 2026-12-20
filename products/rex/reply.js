"use strict";
const get = id => document.getElementById(id);
const team = get("text").textContent;
const customer = "Thanks for flagging this. The purchase order for invoice INV-104 (₹48,000) is PO-318. Would you like us to resend the invoice with that number included?";
let verified = false;

function choose(next) {
  verified = next;
  get("unverified").setAttribute("aria-pressed", String(!verified));
  get("verified").setAttribute("aria-pressed", String(verified));
  get("recipient").textContent = verified ? "Customer" : "Finance team";
  get("recipient").parentElement.classList.toggle("customer", verified);
  get("text").textContent = verified ? customer : team;
  get("feedback").textContent = "";
}

get("unverified").addEventListener("click", () => choose(false));
get("verified").addEventListener("click", () => choose(true));
get("copy").addEventListener("click", async () => {
  const content = get("text").textContent;
  let ok = false;
  try {
    await navigator.clipboard.writeText(content);
    ok = true;
  } catch {
    if (content !== get("text").textContent) return;
    const selection = getSelection();
    const range = document.createRange();
    range.selectNodeContents(get("text"));
    selection.removeAllRanges();
    selection.addRange(range);
    try { ok = document.execCommand("copy"); } catch {}
    if (ok) selection.removeAllRanges();
  }
  if (content === get("text").textContent) {
    get("feedback").textContent = ok ? "Draft copied." : "Use your device’s Copy command.";
  }
});
get("download").addEventListener("click", () => {
  const file = new Blob([get("text").textContent + "\n"], {type: "text/plain;charset=utf-8"});
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = verified ? "INV-104-customer-reply.txt" : "INV-104-internal-check.txt";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
});

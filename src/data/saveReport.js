// Saves one student report to Firestore. Used by the one-tap check-in on Fountain details
// ("working" / "not-working") and by the Report an issue form (the other four kinds).
//
// One write per action: a report is added, and nothing else is changed. The fountain's status
// is worked out from the reports (status.js), so there is no second write that could fail.

import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase.js";
import { SIMULATE, wait } from "./simulate.js";
import { withTimeout } from "./withTimeout.js";

// kind is one of: "working", "not-working", "no-water", "cannot-reach", "low-flow", "other".
// details is the optional text ("" when empty). Returns the saved report as a plain object,
// so the page can show it straight away without reading Firestore again.
// Throws (rejects) if the save fails or takes longer than 10 seconds.
export async function saveReport(fountainId, kind, details) {
  // Test mode: fail on purpose, before anything is sent to Firestore.
  if (SIMULATE === "save-error") {
    await wait(700);
    throw new Error("Simulated save error.");
  }
  // Test mode: wait first so "Saving…" stays on screen long enough to see, then save for real.
  if (SIMULATE === "slow") {
    await wait(2500);
  }

  const report = {
    fountainId,
    kind,
    details: details.trim(),
    source: "student",
    // The server's own clock, not this device's. The rules insist on it.
    createdAt: serverTimestamp(),
  };

  // addDoc lets Firestore choose the id. withTimeout: offline, a write waits instead of failing.
  const saved = await withTimeout(addDoc(collection(db, "reports"), report), 10000);

  // The server time is not known here yet, so the page uses this device's time for "just now".
  // After a reload, the real server time comes back from Firestore.
  return { ...report, id: saved.id, createdAt: new Date() };
}

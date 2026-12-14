// Loads the fountains and their reports from Firestore (the Firebase lab pattern).
// If the fountains collection is empty, it copies the starting data in once, then reads again.
// Returns { fountains, reports }: plain objects, each with id: doc.id; createdAt is a JS Date.

import { collection, doc, getDocsFromServer, limit, orderBy, query, Timestamp, writeBatch } from "firebase/firestore";
import { db } from "../firebase.js";
import { startingFountains, startingReports } from "./sampleData.js";
import { SIMULATE, wait } from "./simulate.js";
import { withTimeout } from "./withTimeout.js";

// Two reads: every fountain, and the newest 200 reports.
// Why getDocsFromServer and not getDocs: when the network is down, getDocs can quietly hand back
// an empty list from the local cache, which would look like "no fountains". getDocsFromServer
// fails instead, so the page shows the load error and "Try again".
async function readEverything() {
  const fountainSnapshot = await getDocsFromServer(collection(db, "fountains"));

  // limit(200) is required: the Firestore rules refuse a reports query without it.
  // Grouping reports by fountain is done in JavaScript (status.js), so no index is needed.
  const reportQuery = query(collection(db, "reports"), orderBy("createdAt", "desc"), limit(200));
  const reportSnapshot = await getDocsFromServer(reportQuery);

  const fountains = fountainSnapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  const reports = reportSnapshot.docs.map((d) => {
    const data = d.data();
    return { id: d.id, ...data, createdAt: data.createdAt ? data.createdAt.toDate() : null };
  });
  return { fountains, reports };
}

// Copies the sample data into Firestore with chosen ids.
// Why one batch and not a loop of setDoc: a batch is all-or-nothing, so the database can never
// end up half seeded. The rules allow these creates only for the known ids; once the documents
// exist, a second attempt counts as an update and is refused, so seeding closes itself.
async function copyStartingData() {
  const batch = writeBatch(db);

  for (const [id, fountain] of Object.entries(startingFountains)) {
    batch.set(doc(db, "fountains", id), fountain);
  }

  for (const [id, report] of Object.entries(startingReports)) {
    // hoursAgo is not stored. It becomes a time in the past, so the ages look real right after seeding.
    const createdAt = Timestamp.fromDate(new Date(Date.now() - report.hoursAgo * 3600 * 1000));
    batch.set(doc(db, "reports", id), {
      fountainId: report.fountainId,
      kind: report.kind,
      details: report.details,
      source: "student",
      createdAt,
    });
  }

  await batch.commit();
}

// If two loads start at the same moment (React StrictMode runs the first effect twice while
// developing), they share one seeding attempt instead of sending two batches.
let seeding = null;

async function readAndSeedIfEmpty() {
  const data = await readEverything();
  if (data.fountains.length > 0) {
    return data;
  }

  // Empty: copy the starting data in, once, then read again either way. If another visitor
  // seeded first, our batch is refused, which is fine: the read below finds their data.
  if (!seeding) {
    seeding = copyStartingData().catch((error) => {
      console.warn("Starting data was not copied (it may already be there):", error);
    });
  }
  await seeding;
  return readEverything();
}

export async function loadFountains() {
  // Test mode (see simulate.js). These never read or write anything.
  if (SIMULATE === "load-error") {
    await wait(700);
    throw new Error("Simulated load error.");
  }
  if (SIMULATE === "empty") {
    await wait(700);
    return { fountains: [], reports: [] };
  }
  // Test mode: wait first so "Loading fountains…" stays on screen, then load for real.
  if (SIMULATE === "slow") {
    await wait(2500);
  }

  // Give up after 10 seconds and show the load error, rather than "Loading…" forever.
  return withTimeout(readAndSeedIfEmpty(), 10000);
}

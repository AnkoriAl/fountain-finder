// Gives up on a slow request. Why this is needed: when the device is offline, a Firestore write
// does not fail, it waits for the connection to come back. Without a time limit, "Submitting…"
// would never end. After ms milliseconds we treat the request as failed and show the error state.

export function withTimeout(promise, ms) {
  const timeout = new Promise((resolve, reject) => {
    setTimeout(() => reject(new Error("The request took too long.")), ms);
  });
  // Promise.race settles with whichever finishes first: the real request or the timer.
  return Promise.race([promise, timeout]);
}

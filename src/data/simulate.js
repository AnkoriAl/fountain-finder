// Testers add ?simulate=... to the address to see a loading or failure state on purpose.
// Off unless the address asks. It is read once, when the page first loads, into a constant,
// so it stays on while the tester moves between screens (the filter code rewrites the address).
// A reload without the parameter turns it off. It can never write anything.
//
//   ?simulate=load-error   loading fails after 700ms
//   ?simulate=empty        loading returns no fountains, without reading or writing anything
//   ?simulate=slow         loading and saving each wait 2.5 seconds first, then run for real
//   ?simulate=save-error   saving fails after 700ms, before anything is sent to Firestore

const allowed = ["load-error", "empty", "slow", "save-error"];
const asked = new URLSearchParams(window.location.search).get("simulate");
export const SIMULATE = allowed.includes(asked) ? asked : "";

// A Promise that settles after ms milliseconds. await wait(700) pauses for 0.7 seconds.
export function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

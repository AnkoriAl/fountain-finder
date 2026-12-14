// The starting data. It is copied into Firestore once, the first time the app finds the
// fountains collection empty (see loadFountains.js). After that, Firestore is the only source.
// Names, floors, landmarks and steps are the team's own, from the CP3 prototype and the CP4
// directions screen. Nothing here has been checked in the buildings yet.

// The key is the Firestore document id.
export const startingFountains = {
  "lerner-a": {
    label: "A",
    name: "Café East",
    building: "lerner",
    buildingName: "Lerner Hall",
    floor: 2,
    floorLabel: "Floor 2",
    landmark: "Beside Café East, east side",
    whereToFind: "Beside Café East, on the east side of Floor 2. It is past Variety Coffee.",
    routeStart: "Welcome Desk",
    routeNote: "Stay on Floor 2",
    routeSteps: [
      "Face the ticket desk (TIC) from the Welcome Desk.",
      "Follow the east-side hall past Variety Coffee.",
      "Look beside Café East for Fountain A.",
    ],
    routeVerified: false,
  },
  "lerner-b": {
    label: "B",
    name: "Broadway exit",
    building: "lerner",
    buildingName: "Lerner Hall",
    floor: 1,
    floorLabel: "Floor 1",
    landmark: "Beside the Broadway Lobby exit",
    whereToFind: "Beside the exit to Broadway, in the Broadway Lobby on Floor 1.",
    routeStart: "Broadway Lobby",
    routeNote: "Stay on Floor 1",
    routeSteps: [
      "Begin inside the Broadway Lobby on Floor 1.",
      "Locate the exit to Broadway.",
      "Look beside the exit for Fountain B.",
    ],
    routeVerified: false,
  },
  "butler-c": {
    label: "C",
    name: "East hallway",
    building: "butler",
    buildingName: "Butler Library",
    floor: 2,
    floorLabel: "Floor 2 · Entrance level",
    landmark: "Left hallway, beside the restrooms",
    whereToFind: "In the left (east) hallway on the entrance level, beside the restrooms.",
    routeStart: "Main entrance lobby",
    routeNote: "Stay on Floor 2, the entrance level",
    routeSteps: [
      "Begin in the main entrance lobby on Floor 2.",
      "Go to the left (east) side hallway.",
      "Follow the hallway to the restrooms near its midpoint. Look for Fountain C.",
    ],
    routeVerified: false,
  },
  "butler-d": {
    label: "D",
    name: "West hallway",
    building: "butler",
    buildingName: "Butler Library",
    floor: 2,
    floorLabel: "Floor 2 · Entrance level",
    landmark: "Right hallway, beside the restrooms",
    whereToFind: "In the right (west) hallway on the entrance level, beside the restrooms.",
    routeStart: "Main entrance lobby",
    routeNote: "Stay on Floor 2, the entrance level",
    routeSteps: [
      "Begin in the main entrance lobby on Floor 2.",
      "Go to the right (west) side hallway.",
      "Follow the hallway to the restrooms near its midpoint. Look for Fountain D.",
    ],
    routeVerified: false,
  },
};

// The seven starting reports. The key is the Firestore document id.
// hoursAgo is not stored: when seeding, it becomes createdAt = now minus that many hours,
// so the ages on screen look real right after seeding.
export const startingReports = {
  "seed-lerner-a-1": { fountainId: "lerner-a", kind: "working", hoursAgo: 2, details: "" },
  "seed-lerner-a-2": { fountainId: "lerner-a", kind: "no-water", hoursAgo: 20, details: "" },
  "seed-lerner-a-3": { fountainId: "lerner-a", kind: "low-flow", hoursAgo: 75, details: "Water came out slowly." },
  "seed-lerner-b-1": { fountainId: "lerner-b", kind: "no-water", hoursAgo: 5, details: "Pressed the button and nothing came out." },
  "seed-lerner-b-2": { fountainId: "lerner-b", kind: "working", hoursAgo: 54, details: "" },
  "seed-butler-c-1": { fountainId: "butler-c", kind: "working", hoursAgo: 26, details: "" },
  "seed-butler-d-1": { fountainId: "butler-d", kind: "working", hoursAgo: 100, details: "" },
};

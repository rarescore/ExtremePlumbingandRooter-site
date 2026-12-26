/**
 * Emergency shutoff and pre-arrival checklist content.
 *
 * Safety guidance follows:
 * - Extreme Plumbing & Rooter, "Emergency Plumber in Los Angeles: 7 Things to Do
 *   in the First 10 Minutes Before Help Arrives"
 *   https://www.rooter-plumber.com/articles/emergency-plumber-los-angeles-first-10-minutes
 * - Extreme Plumbing & Rooter, "What to Do Before Calling an Emergency Plumber in Los Angeles"
 *   https://www.rooter-plumber.com/articles/what-to-do-before-calling-an-emergency-plumber-in-los-angeles
 * - SoCalGas, Natural Gas Leaks: evacuate, then call 1-800-427-2200 from a safe location.
 *   https://www.socalgas.com/safety/safety-and-prevention/natural-gas-leak
 */

export type SymptomId = "burst" | "backup" | "heater" | "no-hot-water";

export type CheckStep = {
  id: string;
  text: string;
  /** Marks a step that is about leaving the area or calling for gas safety. */
  urgent?: boolean;
};

export type Symptom = {
  id: SymptomId;
  label: string;
  summary: string;
  steps: CheckStep[];
  avoid: string[];
};

export const SOCALGAS_EMERGENCY = "1-800-427-2200";

export const SYMPTOMS: readonly Symptom[] = [
  {
    id: "burst",
    label: "Active pipe burst or ceiling leak",
    summary:
      "Stop the water if you can do it safely, keep people away from wet electrical equipment, and stay out from under a sagging ceiling.",
    steps: [
      {
        id: "burst-local",
        text: "If the leak is at one fixture, close that fixture's shutoff. Sinks usually have valves in the cabinet.",
      },
      {
        id: "burst-main",
        text: "If a local valve does not stop the water, close the main water shutoff. In many homes it is near where the water service enters the property. Layouts vary. Do not force a valve you cannot identify.",
      },
      {
        id: "burst-electric",
        text: "Keep people away from water near outlets, panels, or appliances. Do not step into standing water to reach a breaker.",
        urgent: true,
      },
      {
        id: "burst-ceiling",
        text: "Do not stand under a bulging or wet ceiling. Saturated drywall can fall.",
        urgent: true,
      },
      {
        id: "burst-heater",
        text: "If hot water is involved, turn the water heater off once the water is controlled and it is safe to reach the heater.",
      },
      {
        id: "burst-contain",
        text: "Move valuables away from the water and catch what you can with towels or buckets.",
      },
      {
        id: "burst-photos",
        text: "After people are safe, take a few photos of the source and the damage.",
      },
    ],
    avoid: [
      "Do not keep running fixtures to see if the leak stops.",
      "Do not force an unfamiliar valve.",
    ],
  },
  {
    id: "backup",
    label: "Overflowing toilet or main sewer backup",
    summary:
      "Treat sewage as contaminated water. Stop sending more water into the drains, and keep children and pets away.",
    steps: [
      {
        id: "backup-stop",
        text: "Stop using toilets, sinks, showers, washing machines, and dishwashers. If the main line is blocked, more water can come back through the lowest drain.",
      },
      {
        id: "backup-toilet",
        text: "If one toilet is overflowing and the rest of the house drains normally, close the angle stop on the wall behind or beside that toilet by turning it clockwise.",
      },
      {
        id: "backup-away",
        text: "Keep children and pets out of the affected area.",
      },
      {
        id: "backup-spread",
        text: "Avoid tracking contaminated water through the house on shoes or cleaning tools.",
      },
      {
        id: "backup-photos",
        text: "Note which fixtures are backing up and take photos once the area is safe.",
      },
    ],
    avoid: [
      "Do not pour chemical drain cleaner, boiling water, or grease down a backed-up drain.",
      "Do not keep flushing to test whether the backup has cleared.",
      "Do not use a plunger in a way that splashes sewage onto skin or surfaces you will touch later.",
    ],
  },
  {
    id: "heater",
    label: "Water heater leaking or smelling of gas",
    summary:
      "A water leak and a gas smell need different responses. If you smell gas, leave first and call SoCalGas from outside.",
    steps: [
      {
        id: "heater-gas",
        text: "If you smell gas, hear hissing, or suspect a gas leak, leave the area right away. Call SoCalGas at 1-800-427-2200 from a safe location. Call 911 if the leak may endanger people or property.",
        urgent: true,
      },
      {
        id: "heater-spark",
        text: "If you suspect a gas leak, do not smoke, light a flame, or turn lights or appliances on or off. Do not try to repair the gas pipe or meter.",
        urgent: true,
      },
      {
        id: "heater-cold",
        text: "If the heater is leaking water and there is no gas smell, close the cold-water valve on the pipe that feeds the top of the tank.",
      },
      {
        id: "heater-gas-control",
        text: "If there is no gas smell and it is safe to reach the heater, turn a gas control knob to Off, or switch off the breaker for an electric heater. Do not relight a pilot.",
      },
      {
        id: "heater-contain",
        text: "Catch leaking water with towels or a bucket if you can do that without standing in water near electrical parts.",
      },
    ],
    avoid: [
      "Do not turn gas service back on yourself if it was shut off at the meter. SoCalGas says customers should not restore gas service on their own.",
      "Do not drain a heater that is leaking gas or sitting in a gas smell.",
    ],
  },
  {
    id: "no-hot-water",
    label: "No hot water",
    summary:
      "No hot water is usually not a flood, but a leak, a gas smell, or a burning smell changes that.",
    steps: [
      {
        id: "nhw-scope",
        text: "Check whether every hot tap is cold, or only one fixture. Write down which ones.",
      },
      {
        id: "nhw-leak",
        text: "Look for water around the heater. If it is leaking, close the cold-water valve on the supply pipe at the top of the tank.",
      },
      {
        id: "nhw-gas",
        text: "If you smell gas, leave the area and call SoCalGas at 1-800-427-2200 from a safe location.",
        urgent: true,
      },
      {
        id: "nhw-code",
        text: "Write down any error code, pilot status, or unusual noise. Do not open the burner compartment.",
      },
      {
        id: "nhw-breaker",
        text: "For an electric heater, note whether its breaker has tripped. Reset it only if the area is dry and you know which breaker it is.",
      },
    ],
    avoid: [
      "Do not relight a pilot if you smell gas.",
      "Do not assume the tank must be replaced before someone checks the failed part.",
    ],
  },
];

export function getSymptom(id: SymptomId): Symptom {
  const found = SYMPTOMS.find((item) => item.id === id);
  if (!found) throw new Error(`Unknown symptom: ${id}`);
  return found;
}

export type NotesInput = {
  symptom: SymptomId;
  checkedIds: readonly string[];
  shutoffStatus: string;
  details: string;
};

export function buildPreArrivalNotes(input: NotesInput): string {
  const symptom = getSymptom(input.symptom);
  const checked = new Set(input.checkedIds);
  const done = symptom.steps.filter((step) => checked.has(step.id));
  const open = symptom.steps.filter((step) => !checked.has(step.id));
  const lines = [
    "Extreme Plumbing & Rooter pre-arrival notes",
    "Phone: 818-631-7296",
    `Symptom: ${symptom.label}`,
    `Shutoff status: ${input.shutoffStatus.trim() || "Not recorded"}`,
    "",
    "Steps already taken:",
    ...(done.length ? done.map((step) => `- ${step.text}`) : ["- None marked yet"]),
    "",
    "Steps not marked:",
    ...(open.length ? open.map((step) => `- ${step.text}`) : ["- All listed steps marked"]),
    "",
    `Other details: ${input.details.trim() || "None"}`,
  ];
  return lines.join("\n");
}

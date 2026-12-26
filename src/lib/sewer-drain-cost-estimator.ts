/**
 * SFV Drain, Sewer & Water Heater ballpark estimator math.
 *
 * Every base range and adder below is a published figure. Sources:
 *
 * [EPR] Extreme Plumbing & Rooter, "How Much Does a Plumber Cost in Los Angeles? (2026 Guide)"
 *       https://www.rooter-plumber.com/articles/how-much-does-a-plumber-cost-in-los-angeles-2026-guide
 *       Drain cleaning $100 to $300. Water heater repair $150 to $600.
 *       Water heater replacement $1,000 to $3,500+. Sewer line repair $1,000 to $5,000+.
 * [HG-DRAIN] HomeGuide, Drain Cleaning Cost (2026)
 *       https://homeguide.com/costs/drain-cleaning-cost
 *       Basic cleaning (tub, shower, toilet, sink) $100 to $275. Kitchen sink $100 to $220.
 *       Multiple fixtures or main line $175 to $600.
 * [HG-SEWER-CLEAN] HomeGuide, Main Sewer Line Cleaning Cost (2026)
 *       https://homeguide.com/costs/main-sewer-line-cleaning-cost
 *       Snaking $200 to $500. Hydro jetting $600 to $1,400.
 *       Emergency, after-hours, weekend or holiday service can add $150 to $500 or more.
 * [HG-CAM] HomeGuide, Sewer Camera Inspection Cost (2026)
 *       https://homeguide.com/costs/sewer-camera-inspection-cost
 *       With cleanout $125 to $500. Without cleanout (toilet removed) $175 to $750.
 * [HG-SEWER] HomeGuide, Sewer Line Repair and Replacement Cost (2026)
 *       https://homeguide.com/costs/sewer-line-repair-cost
 *       Repair $150 to $3,800. CIPP lining $90 to $250 per linear foot.
 *       Replacement $50 to $250 per linear foot. Trenching $5 to $12 per linear foot.
 *       Concrete removal $3 to $8 per square foot extra. Permits $30 to $500.
 * [HG-WH] HomeGuide, Water Heater Installation Cost (2026)
 *       https://homeguide.com/costs/water-heater-installation-cost
 *       40 gallon $600 to $3,000 installed. 50 gallon $700 to $3,100 installed.
 *       Expansion tank $100 to $400. Vent replacement $100 to $600.
 *       New vent $500 to $1,500. Permits $50 to $200. Code compliance $75 to $500 or more.
 * [HG-TANKLESS] HomeGuide, Tankless Water Heater Cost (2026)
 *       https://homeguide.com/costs/tankless-water-heater-installation-cost
 *       Natural gas tankless $2,100 to $5,600 installed.
 *       Gas line upgrade $350 to $2,000. Old tank removal $75 to $500.
 *
 * How the range is built:
 * 1. Start from the published base range for the selected job.
 * 2. Access, pipe material and run length move the result inside that published
 *    range. They never push it past the published high end on their own. The
 *    share of the span used for each step is a planning weight chosen for this
 *    tool, not a published price. It is disclosed on the page.
 * 3. Items with their own published price (after-hours service, permits,
 *    expansion tank, vent work, gas line upgrade, trenching, concrete removal)
 *    are added on top as separate line items.
 *
 * The output is a non-binding San Fernando Valley ballpark planning range.
 */

export type JobId =
  | "drain-fixture"
  | "drain-kitchen"
  | "drain-main-snake"
  | "drain-main-jet"
  | "sewer-camera"
  | "sewer-spot"
  | "sewer-lining"
  | "sewer-repair"
  | "wh-repair"
  | "wh-tank-gas"
  | "wh-tank-electric"
  | "wh-tankless-gas";

export type JobGroup = "drain" | "sewer" | "water-heater";

export type AccessId = "cleanout" | "fixture-pull" | "excavation";
export type RunId = "short" | "typical" | "long";
export type UrgencyId = "weekday" | "after-hours";
export type MaterialId = "modern" | "older";
export type CapacityId = "40" | "50";
export type VentingId = "keep" | "replace" | "new";
export type SurfaceId = "soil" | "concrete";

export type JobDef = {
  id: JobId;
  group: JobGroup;
  label: string;
  baseLow: number;
  baseHigh: number;
  /** True when the base is priced per linear foot. */
  perFoot: boolean;
  source: string;
  sourceUrl: string;
};

export const JOBS: readonly JobDef[] = [
  {
    id: "drain-fixture",
    group: "drain",
    label: "Sink, tub, or shower clog",
    baseLow: 100,
    baseHigh: 275,
    perFoot: false,
    source: "HomeGuide, basic drain cleaning $100 to $275",
    sourceUrl: "https://homeguide.com/costs/drain-cleaning-cost",
  },
  {
    id: "drain-kitchen",
    group: "drain",
    label: "Kitchen drain or kitchen branch line",
    baseLow: 100,
    baseHigh: 220,
    perFoot: false,
    source: "HomeGuide, kitchen sink drain cleaning $100 to $220",
    sourceUrl: "https://homeguide.com/costs/drain-cleaning-cost",
  },
  {
    id: "drain-main-snake",
    group: "drain",
    label: "Main sewer line, cable snaking",
    baseLow: 200,
    baseHigh: 500,
    perFoot: false,
    source: "HomeGuide, sewer line snaking $200 to $500",
    sourceUrl: "https://homeguide.com/costs/main-sewer-line-cleaning-cost",
  },
  {
    id: "drain-main-jet",
    group: "drain",
    label: "Main sewer line, hydro-jetting",
    baseLow: 600,
    baseHigh: 1400,
    perFoot: false,
    source: "HomeGuide, sewer line hydro jetting $600 to $1,400",
    sourceUrl: "https://homeguide.com/costs/main-sewer-line-cleaning-cost",
  },
  {
    id: "sewer-camera",
    group: "sewer",
    label: "Sewer camera inspection",
    baseLow: 125,
    baseHigh: 500,
    perFoot: false,
    source: "HomeGuide, camera inspection with a cleanout $125 to $500",
    sourceUrl: "https://homeguide.com/costs/sewer-camera-inspection-cost",
  },
  {
    id: "sewer-spot",
    group: "sewer",
    label: "Sewer spot repair",
    baseLow: 150,
    baseHigh: 3800,
    perFoot: false,
    source: "HomeGuide, sewer line repair $150 to $3,800",
    sourceUrl: "https://homeguide.com/costs/sewer-line-repair-cost",
  },
  {
    id: "sewer-lining",
    group: "sewer",
    label: "Trenchless sewer lining (CIPP)",
    baseLow: 90,
    baseHigh: 250,
    perFoot: true,
    source: "HomeGuide, CIPP lining $90 to $250 per linear foot",
    sourceUrl: "https://homeguide.com/costs/sewer-line-repair-cost",
  },
  {
    id: "sewer-repair",
    group: "sewer",
    label: "Main sewer line repair or replacement",
    baseLow: 50,
    baseHigh: 250,
    perFoot: true,
    source: "HomeGuide, sewer line replacement $50 to $250 per linear foot",
    sourceUrl: "https://homeguide.com/costs/sewer-line-repair-cost",
  },
  {
    id: "wh-repair",
    group: "water-heater",
    label: "Water heater repair",
    baseLow: 150,
    baseHigh: 600,
    perFoot: false,
    source: "Extreme Plumbing & Rooter 2026 guide, water heater repair $150 to $600",
    sourceUrl:
      "https://www.rooter-plumber.com/articles/how-much-does-a-plumber-cost-in-los-angeles-2026-guide",
  },
  {
    id: "wh-tank-gas",
    group: "water-heater",
    label: "Tank replacement, 40 to 50 gallon gas",
    baseLow: 1000,
    baseHigh: 3500,
    perFoot: false,
    source: "Extreme Plumbing & Rooter 2026 guide, water heater replacement $1,000 to $3,500+",
    sourceUrl:
      "https://www.rooter-plumber.com/articles/how-much-does-a-plumber-cost-in-los-angeles-2026-guide",
  },
  {
    id: "wh-tank-electric",
    group: "water-heater",
    label: "Tank replacement, 40 to 50 gallon electric",
    baseLow: 1000,
    baseHigh: 3500,
    perFoot: false,
    source: "Extreme Plumbing & Rooter 2026 guide, water heater replacement $1,000 to $3,500+",
    sourceUrl:
      "https://www.rooter-plumber.com/articles/how-much-does-a-plumber-cost-in-los-angeles-2026-guide",
  },
  {
    id: "wh-tankless-gas",
    group: "water-heater",
    label: "Tankless gas water heater installation",
    baseLow: 2100,
    baseHigh: 5600,
    perFoot: false,
    source: "HomeGuide, natural gas tankless $2,100 to $5,600 installed",
    sourceUrl: "https://homeguide.com/costs/tankless-water-heater-installation-cost",
  },
] as const;

export const CAMERA_NO_CLEANOUT = { low: 175, high: 750 } as const;
export const AFTER_HOURS = { low: 150, high: 500 } as const;
export const TRENCHING_PER_FOOT = { low: 5, high: 12 } as const;
export const CONCRETE_PER_SQFT = { low: 3, high: 8 } as const;
export const SEWER_PERMIT = { low: 30, high: 500 } as const;
export const WH_PERMIT = { low: 50, high: 200 } as const;
export const EXPANSION_TANK = { low: 100, high: 400 } as const;
export const CODE_COMPLIANCE = { low: 75, high: 500 } as const;
export const VENT_REPLACE = { low: 100, high: 600 } as const;
export const VENT_NEW = { low: 500, high: 1500 } as const;
export const GAS_LINE_UPGRADE = { low: 350, high: 2000 } as const;
/** HomeGuide installed difference between a 50 gallon and a 40 gallon tank. */
export const CAPACITY_50_DELTA = { low: 100, high: 100 } as const;

export const MIN_FEET = 5;
export const MAX_FEET = 120;
export const DEFAULT_FEET = 40;
export const MIN_CONCRETE_SQFT = 0;
export const MAX_CONCRETE_SQFT = 400;

/** Planning weights. Share of the published span, not a published price. */
export const ACCESS_WEIGHT: Record<AccessId, number> = {
  cleanout: 0,
  "fixture-pull": 0.5,
  excavation: 1,
};
export const RUN_WEIGHT: Record<RunId, number> = {
  short: 0,
  typical: 0.5,
  long: 1,
};
export const MATERIAL_WEIGHT: Record<MaterialId, number> = {
  modern: 0,
  older: 1,
};

export type EstimatorInput = {
  job: JobId;
  access: AccessId;
  run: RunId;
  feet: number;
  urgency: UrgencyId;
  material: MaterialId;
  capacity: CapacityId;
  venting: VentingId;
  codeUpgrades: boolean;
  gasLineUpgrade: boolean;
  surface: SurfaceId;
  concreteSqFt: number;
};

export type LineItem = {
  label: string;
  low: number;
  high: number;
  note: string;
};

export type EstimateResult = {
  job: JobDef;
  low: number;
  high: number;
  lines: LineItem[];
  driversLow: string[];
  driversHigh: string[];
  notes: string[];
};

export const DEFAULT_INPUT: EstimatorInput = {
  job: "drain-fixture",
  access: "cleanout",
  run: "typical",
  feet: DEFAULT_FEET,
  urgency: "weekday",
  material: "modern",
  capacity: "40",
  venting: "keep",
  codeUpgrades: false,
  gasLineUpgrade: false,
  surface: "soil",
  concreteSqFt: 40,
};

export function getJob(id: JobId): JobDef {
  const job = JOBS.find((item) => item.id === id);
  if (!job) throw new Error(`Unknown job: ${id}`);
  return job;
}

export function clampFeet(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_FEET;
  return Math.min(MAX_FEET, Math.max(MIN_FEET, Math.round(value)));
}

export function clampConcrete(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(MAX_CONCRETE_SQFT, Math.max(MIN_CONCRETE_SQFT, Math.round(value)));
}

export function formatUsd(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function roundDollar(value: number): number {
  return Math.round(value);
}

function isWaterHeater(job: JobDef): boolean {
  return job.group === "water-heater";
}

function isReplacement(job: JobDef): boolean {
  return job.id === "wh-tank-gas" || job.id === "wh-tank-electric" || job.id === "wh-tankless-gas";
}

function usesFeet(job: JobDef): boolean {
  return job.perFoot || job.id === "sewer-spot";
}

/**
 * Move a published range inward based on condition score.
 * score 0 keeps the published low and sets the high at the midpoint.
 * score 1 sets the low at the midpoint and keeps the published high.
 * The result always stays inside [baseLow, baseHigh].
 */
export function positionInRange(
  baseLow: number,
  baseHigh: number,
  score: number,
): { low: number; high: number } {
  const s = Math.min(1, Math.max(0, score));
  const span = baseHigh - baseLow;
  const low = baseLow + s * span * 0.5;
  const high = baseLow + (0.5 + s * 0.5) * span;
  return { low: roundDollar(low), high: roundDollar(high) };
}

function conditionScore(input: EstimatorInput, job: JobDef): { score: number; parts: string[] } {
  const parts: string[] = [];
  let total = 0;
  let count = 0;

  if (job.id !== "sewer-camera") {
    const access = ACCESS_WEIGHT[input.access];
    total += access;
    count += 1;
    if (input.access === "cleanout") {
      parts.push(
        isWaterHeater(job)
          ? "The heater sits in an open garage or closet."
          : "A cleanout or trap is reachable, which keeps labor toward the low end.",
      );
    } else if (input.access === "fixture-pull") {
      parts.push(
        isWaterHeater(job)
          ? "A tight closet or attic adds labor, which moves the range up."
          : "Access through a roof vent or by pulling a toilet adds labor, which moves the range up.",
      );
    } else {
      parts.push(
        isWaterHeater(job)
          ? "Difficult access or a relocation moves the range toward the published high end."
          : "Work under a slab or yard moves the range toward the published high end.",
      );
    }
  }

  if (!job.perFoot && job.group !== "water-heater" && job.id !== "sewer-camera") {
    total += RUN_WEIGHT[input.run];
    count += 1;
    if (input.run === "long") parts.push("A long or deep run moves the range up.");
    else if (input.run === "short") parts.push("A short, shallow run keeps the range toward the low end.");
  }

  if (job.group !== "water-heater" && job.id !== "sewer-camera") {
    total += MATERIAL_WEIGHT[input.material];
    count += 1;
    if (input.material === "older") {
      parts.push("Cast iron or clay pipe is older and often more fragile, which moves the range up.");
    } else {
      parts.push("ABS, PVC, copper, or PEX is the newer pipe group used here.");
    }
  }

  if (count === 0) return { score: 0, parts };
  return { score: total / count, parts };
}

export function estimate(raw: EstimatorInput): EstimateResult {
  const input: EstimatorInput = {
    ...raw,
    feet: clampFeet(raw.feet),
    concreteSqFt: clampConcrete(raw.concreteSqFt),
  };
  const job = getJob(input.job);
  const lines: LineItem[] = [];
  const notes: string[] = [];
  const driversLow: string[] = [];
  const driversHigh: string[] = [];

  let baseLow = job.baseLow;
  let baseHigh = job.baseHigh;
  let baseLabel = job.label;

  if (job.id === "sewer-camera" && input.access !== "cleanout") {
    baseLow = CAMERA_NO_CLEANOUT.low;
    baseHigh = CAMERA_NO_CLEANOUT.high;
    baseLabel = "Sewer camera inspection, no cleanout";
    notes.push(
      "HomeGuide lists $175 to $750 when there is no cleanout and the toilet has to come out for access.",
    );
  }

  if (job.perFoot) {
    baseLow = job.baseLow * input.feet;
    baseHigh = job.baseHigh * input.feet;
    baseLabel = `${job.label}, ${input.feet} linear feet`;
  }

  if ((job.id === "wh-tank-gas" || job.id === "wh-tank-electric") && input.capacity === "50") {
    baseLow += CAPACITY_50_DELTA.low;
    baseHigh += CAPACITY_50_DELTA.high;
    notes.push(
      "HomeGuide lists a 50 gallon tank about $100 above a 40 gallon tank, installed. That $100 is added to both ends of the replacement range.",
    );
  }

  const { score, parts } = conditionScore(input, job);
  const positioned =
    job.id === "sewer-camera"
      ? { low: baseLow, high: baseHigh }
      : positionInRange(baseLow, baseHigh, score);

  lines.push({
    label: baseLabel,
    low: positioned.low,
    high: positioned.high,
    note: `Published span for this job: ${formatUsd(baseLow)} to ${formatUsd(baseHigh)}. ${job.source}.`,
  });

  for (const part of parts) {
    if (score <= 0.34) driversLow.push(part);
    else driversHigh.push(part);
  }
  if (job.id === "sewer-camera") {
    if (input.access === "cleanout") driversLow.push("A cleanout is present, so the camera range with cleanout access applies.");
    else driversHigh.push("No cleanout means the toilet-pull camera range applies.");
  }

  let low = positioned.low;
  let high = positioned.high;

  const add = (label: string, range: { low: number; high: number }, note: string) => {
    lines.push({ label, low: range.low, high: range.high, note });
    low += range.low;
    high += range.high;
    driversHigh.push(`${label} adds ${formatUsd(range.low)} to ${formatUsd(range.high)}.`);
  };

  if (input.urgency === "after-hours") {
    add(
      "After-hours or emergency timing",
      AFTER_HOURS,
      "HomeGuide: emergency, after-hours, weekend, or holiday service can add $150 to $500 or more.",
    );
  } else {
    driversLow.push("Standard weekday timing does not add the published after-hours amount.");
  }

  if (
    (job.id === "sewer-repair" || job.id === "sewer-spot") &&
    input.access === "excavation"
  ) {
    const trench = {
      low: TRENCHING_PER_FOOT.low * input.feet,
      high: TRENCHING_PER_FOOT.high * input.feet,
    };
    add(
      `Trenching, ${input.feet} linear feet`,
      trench,
      "HomeGuide: traditional trench digging costs $5 to $12 per linear foot.",
    );
    if (input.surface === "concrete" && input.concreteSqFt > 0) {
      add(
        `Concrete removal, ${input.concreteSqFt} sq ft`,
        {
          low: CONCRETE_PER_SQFT.low * input.concreteSqFt,
          high: CONCRETE_PER_SQFT.high * input.concreteSqFt,
        },
        "HomeGuide: concrete removal costs $3 to $8 per square foot extra.",
      );
    }
  }

  if ((job.id === "sewer-spot" || job.id === "sewer-lining" || job.id === "sewer-repair") && input.access === "excavation") {
    add(
      "Sewer permit allowance",
      SEWER_PERMIT,
      "HomeGuide: plumbing permits cost $30 to $500, depending on the project and local prices.",
    );
  }

  if (isReplacement(job)) {
    add(
      "Water heater permit allowance",
      WH_PERMIT,
      "HomeGuide: gas line or electrical permit fees can range from $50 to $200. The California Plumbing Code requires a permit before installing or replacing a water heater.",
    );
  }

  if (isReplacement(job) && input.codeUpgrades) {
    if (job.id !== "wh-tankless-gas") {
      add(
        "Expansion tank",
        EXPANSION_TANK,
        "HomeGuide: expansion tank installation costs $100 to $400. California code requires one when the system has a check valve, backflow preventer, or other normally closed device.",
      );
    }
    add(
      "Code compliance allowance",
      CODE_COMPLIANCE,
      "HomeGuide: bringing plumbing up to code can cost $75 to $500 or more. Seismic straps are required on covered residential water heaters in California. This allowance does not price the straps separately.",
    );
  }

  if ((job.id === "wh-tank-gas" || job.id === "wh-tankless-gas") && input.venting === "replace") {
    add(
      "Vent replacement",
      VENT_REPLACE,
      "HomeGuide: replacing existing gas water heater vents costs $100 to $600.",
    );
  }
  if ((job.id === "wh-tank-gas" || job.id === "wh-tankless-gas") && input.venting === "new") {
    add("New vent run", VENT_NEW, "HomeGuide: installing vents for the first time costs $500 to $1,500.");
  }
  if (job.id === "wh-tankless-gas" && input.venting === "keep") {
    notes.push(
      "HomeGuide notes that the vent from an old tank heater cannot be reused for a tankless unit. If this is a conversion from a tank, choose vent replacement.",
    );
  }

  if (job.id === "wh-tankless-gas" && input.gasLineUpgrade) {
    add(
      "Gas line upgrade",
      GAS_LINE_UPGRADE,
      "HomeGuide: upgrading to a larger gas supply line costs $350 to $2,000.",
    );
  }

  if (job.id === "wh-repair" && input.codeUpgrades) {
    notes.push("Code upgrade allowances apply to replacement, not to a repair. They are not added here.");
  }

  if (usesFeet(job) && !job.perFoot) {
    notes.push(`Pipe length entered: ${input.feet} feet. Spot repair is priced as a published job range, not per foot.`);
  }

  if (job.id === "wh-tank-gas" || job.id === "wh-tank-electric") {
    notes.push(
      "Extreme Plumbing & Rooter publishes replacement as $1,000 to $3,500+. A larger tank or a harder install can land above $3,500.",
    );
  }

  notes.push(
    "This is a San Fernando Valley ballpark planning range. It is not a quote. An on-site diagnosis is required for an exact price.",
  );

  return {
    job,
    low: roundDollar(low),
    high: roundDollar(high),
    lines,
    driversLow,
    driversHigh,
    notes,
  };
}

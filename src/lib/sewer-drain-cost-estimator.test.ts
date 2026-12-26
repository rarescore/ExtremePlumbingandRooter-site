import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DEFAULT_INPUT,
  clampFeet,
  estimate,
  positionInRange,
  type EstimatorInput,
} from "./sewer-drain-cost-estimator.ts";

function run(patch: Partial<EstimatorInput>) {
  return estimate({ ...DEFAULT_INPUT, ...patch });
}

describe("positionInRange", () => {
  it("keeps the published low and midpoint at score 0", () => {
    assert.deepEqual(positionInRange(100, 300, 0), { low: 100, high: 200 });
  });
  it("keeps the midpoint and published high at score 1", () => {
    assert.deepEqual(positionInRange(100, 300, 1), { low: 200, high: 300 });
  });
  it("never leaves the published span", () => {
    const mid = positionInRange(200, 500, 0.5);
    assert.ok(mid.low >= 200 && mid.high <= 500 && mid.low <= mid.high);
  });
});

describe("clampFeet", () => {
  it("clamps to 5 through 120 and falls back on bad input", () => {
    assert.equal(clampFeet(1), 5);
    assert.equal(clampFeet(500), 120);
    assert.equal(clampFeet(Number.NaN), 40);
    assert.equal(clampFeet(42.4), 42);
  });
});

describe("drain jobs", () => {
  it("prices an easy weekday fixture clog inside $100 to $275", () => {
    const result = run({ job: "drain-fixture", access: "cleanout", run: "short", material: "modern" });
    assert.equal(result.low, 100);
    assert.equal(result.high, 188);
    assert.ok(result.high <= 275);
  });

  it("moves a hard fixture clog toward the published high end", () => {
    const easy = run({ job: "drain-fixture", access: "cleanout", run: "short", material: "modern" });
    const hard = run({ job: "drain-fixture", access: "excavation", run: "long", material: "older" });
    assert.ok(hard.low > easy.low);
    assert.ok(hard.high > easy.high);
    assert.equal(hard.high, 275);
  });

  it("adds the published after-hours amount", () => {
    const day = run({ job: "drain-main-snake", access: "cleanout", run: "short", material: "modern", urgency: "weekday" });
    const night = run({ job: "drain-main-snake", access: "cleanout", run: "short", material: "modern", urgency: "after-hours" });
    assert.equal(night.low, day.low + 150);
    assert.equal(night.high, day.high + 500);
  });

  it("prices hydro-jetting above cable snaking for the same conditions", () => {
    const snake = run({ job: "drain-main-snake" });
    const jet = run({ job: "drain-main-jet" });
    assert.ok(jet.low > snake.low);
    assert.ok(jet.high > snake.high);
  });

  it("keeps kitchen drain inside $100 to $220 before adders", () => {
    const result = run({ job: "drain-kitchen", access: "cleanout", run: "short", material: "modern" });
    assert.equal(result.low, 100);
    assert.ok(result.high <= 220);
  });
});

describe("sewer jobs", () => {
  it("uses the cleanout camera range", () => {
    const result = run({ job: "sewer-camera", access: "cleanout", urgency: "weekday" });
    assert.equal(result.low, 125);
    assert.equal(result.high, 500);
  });

  it("uses the no-cleanout camera range for a toilet pull", () => {
    const result = run({ job: "sewer-camera", access: "fixture-pull", urgency: "weekday" });
    assert.equal(result.low, 175);
    assert.equal(result.high, 750);
  });

  it("prices CIPP lining per linear foot", () => {
    const result = run({
      job: "sewer-lining",
      feet: 40,
      access: "cleanout",
      material: "modern",
      urgency: "weekday",
    });
    // score 0: low = 90*40 = 3600, high = midpoint of 3600 and 10000 = 6800
    assert.equal(result.low, 3600);
    assert.equal(result.high, 6800);
  });

  it("scales lining with length", () => {
    const short = run({ job: "sewer-lining", feet: 20, access: "cleanout", material: "modern" });
    const long = run({ job: "sewer-lining", feet: 60, access: "cleanout", material: "modern" });
    assert.equal(long.low, short.low * 3);
  });

  it("adds trenching and concrete for an excavated main line repair", () => {
    const open = run({
      job: "sewer-repair",
      feet: 40,
      access: "cleanout",
      material: "modern",
      urgency: "weekday",
    });
    const dug = run({
      job: "sewer-repair",
      feet: 40,
      access: "excavation",
      material: "modern",
      urgency: "weekday",
      surface: "concrete",
      concreteSqFt: 40,
    });
    assert.ok(dug.low > open.low);
    assert.ok(dug.lines.some((line) => line.label.startsWith("Trenching")));
    assert.ok(dug.lines.some((line) => line.label.startsWith("Concrete removal")));
    const trench = dug.lines.find((line) => line.label.startsWith("Trenching"));
    assert.deepEqual(trench && { low: trench.low, high: trench.high }, { low: 200, high: 480 });
    const concrete = dug.lines.find((line) => line.label.startsWith("Concrete removal"));
    assert.deepEqual(concrete && { low: concrete.low, high: concrete.high }, { low: 120, high: 320 });
  });

  it("keeps spot repair inside the published repair span before adders", () => {
    const result = run({ job: "sewer-spot", access: "cleanout", material: "modern", urgency: "weekday" });
    assert.ok(result.low >= 150);
    assert.ok(result.high <= 3800);
  });
});

describe("water heater jobs", () => {
  it("prices repair inside the company published $150 to $600 span", () => {
    const result = run({ job: "wh-repair", access: "cleanout", urgency: "weekday", codeUpgrades: true });
    assert.ok(result.low >= 150);
    assert.ok(result.high <= 600);
    assert.ok(result.notes.some((note) => note.includes("replacement, not to a repair")));
  });

  it("adds a permit to a tank replacement", () => {
    const result = run({
      job: "wh-tank-gas",
      access: "cleanout",
      capacity: "40",
      venting: "keep",
      codeUpgrades: false,
      urgency: "weekday",
    });
    const permit = result.lines.find((line) => line.label === "Water heater permit allowance");
    assert.deepEqual(permit && { low: permit.low, high: permit.high }, { low: 50, high: 200 });
    assert.equal(result.low, 1000 + 50);
  });

  it("adds $100 for a 50 gallon tank", () => {
    const forty = run({ job: "wh-tank-gas", capacity: "40", access: "cleanout", venting: "keep", urgency: "weekday" });
    const fifty = run({ job: "wh-tank-gas", capacity: "50", access: "cleanout", venting: "keep", urgency: "weekday" });
    assert.equal(fifty.low, forty.low + 100);
    assert.equal(fifty.high, forty.high + 100);
  });

  it("adds expansion tank and code allowance when code upgrades are selected", () => {
    const plain = run({ job: "wh-tank-electric", codeUpgrades: false, access: "cleanout", capacity: "40", urgency: "weekday" });
    const coded = run({ job: "wh-tank-electric", codeUpgrades: true, access: "cleanout", capacity: "40", urgency: "weekday" });
    assert.equal(coded.low, plain.low + 100 + 75);
    assert.equal(coded.high, plain.high + 400 + 500);
  });

  it("adds vent replacement and gas line upgrade for tankless", () => {
    const base = run({
      job: "wh-tankless-gas",
      access: "cleanout",
      venting: "keep",
      gasLineUpgrade: false,
      codeUpgrades: false,
      urgency: "weekday",
    });
    const upgraded = run({
      job: "wh-tankless-gas",
      access: "cleanout",
      venting: "replace",
      gasLineUpgrade: true,
      codeUpgrades: false,
      urgency: "weekday",
    });
    assert.equal(upgraded.low, base.low + 100 + 350);
    assert.equal(upgraded.high, base.high + 600 + 2000);
  });

  it("does not add a gas vent charge to an electric tank", () => {
    const result = run({ job: "wh-tank-electric", venting: "new", access: "cleanout", urgency: "weekday" });
    assert.equal(result.lines.some((line) => line.label.includes("Vent") || line.label.includes("vent")), false);
  });
});

describe("output contract", () => {
  it("always returns low <= high and a non-binding note", () => {
    for (const job of [
      "drain-fixture",
      "drain-kitchen",
      "drain-main-snake",
      "drain-main-jet",
      "sewer-camera",
      "sewer-spot",
      "sewer-lining",
      "sewer-repair",
      "wh-repair",
      "wh-tank-gas",
      "wh-tank-electric",
      "wh-tankless-gas",
    ] as const) {
      const result = run({ job });
      assert.ok(result.low <= result.high, job);
      assert.ok(result.notes.some((note) => note.includes("not a quote")));
    }
  });
});

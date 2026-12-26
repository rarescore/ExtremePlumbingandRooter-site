import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { SYMPTOMS, buildPreArrivalNotes, getSymptom } from "./emergency-shutoff-checklist.ts";

describe("shutoff checklist", () => {
  it("covers the four requested symptoms", () => {
    assert.deepEqual(
      SYMPTOMS.map((item) => item.id),
      ["burst", "backup", "heater", "no-hot-water"],
    );
  });

  it("tells a gas smell to leave and call SoCalGas", () => {
    const heater = getSymptom("heater");
    const text = heater.steps.map((step) => step.text).join(" ");
    assert.match(text, /1-800-427-2200/);
    assert.match(text, /leave the area/i);
  });

  it("warns against pouring chemicals into a backed-up drain", () => {
    const backup = getSymptom("backup");
    assert.ok(backup.avoid.some((item) => /chemical drain cleaner/i.test(item)));
  });

  it("builds a copyable summary with checked steps and shutoff status", () => {
    const notes = buildPreArrivalNotes({
      symptom: "burst",
      checkedIds: ["burst-main"],
      shutoffStatus: "Main valve closed at the front hose bib",
      details: "Water came through the hall ceiling",
    });
    assert.match(notes, /818-631-7296/);
    assert.match(notes, /Main valve closed at the front hose bib/);
    assert.match(notes, /Steps already taken:\n- If a local valve does not stop the water/);
    assert.match(notes, /Water came through the hall ceiling/);
  });
});

import { useMemo, useState } from "react";
import {
  SYMPTOMS,
  buildPreArrivalNotes,
  getSymptom,
  type SymptomId,
} from "@/lib/emergency-shutoff-checklist";
import { PHONE_DISPLAY, PHONE_HREF } from "@/lib/site";

export function EmergencyShutoffChecklist() {
  const [symptomId, setSymptomId] = useState<SymptomId>("burst");
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [shutoffStatus, setShutoffStatus] = useState("");
  const [details, setDetails] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  const symptom = getSymptom(symptomId);
  const checkedIds = useMemo(
    () => Object.entries(checked).filter(([, on]) => on).map(([id]) => id),
    [checked],
  );
  const notes = useMemo(
    () => buildPreArrivalNotes({ symptom: symptomId, checkedIds, shutoffStatus, details }),
    [symptomId, checkedIds, shutoffStatus, details],
  );

  async function copyNotes() {
    try {
      await navigator.clipboard.writeText(notes);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  function printNotes() {
    window.print();
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1.05fr_0.95fr]" data-testid="shutoff-checklist">
      <div className="grid gap-6">
        <fieldset className="grid gap-2">
          <legend className="text-sm font-semibold text-navy">What is happening?</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {SYMPTOMS.map((item) => {
              const selected = item.id === symptomId;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  data-testid={`symptom-${item.id}`}
                  onClick={() => setSymptomId(item.id)}
                  className={`min-h-11 rounded-md border px-3 py-3 text-left text-sm font-semibold ${
                    selected ? "border-brand bg-cream text-navy" : "border-line bg-paper text-navy"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="rounded-lg border border-line bg-cream p-5">
          <h3 className="font-sans text-xl font-semibold text-navy" data-testid="symptom-heading">
            {symptom.label}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">{symptom.summary}</p>
          <ul className="mt-4 grid gap-3">
            {symptom.steps.map((step) => (
              <li key={step.id}>
                <label className="flex items-start gap-3 text-sm text-navy">
                  <input
                    type="checkbox"
                    checked={Boolean(checked[step.id])}
                    onChange={(event) =>
                      setChecked((current) => ({ ...current, [step.id]: event.target.checked }))
                    }
                    className="mt-1 accent-brand"
                    data-testid={`step-${step.id}`}
                  />
                  <span className={step.urgent ? "font-semibold" : undefined}>{step.text}</span>
                </label>
              </li>
            ))}
          </ul>
          <h4 className="mt-5 font-sans text-sm font-semibold tracking-[0.14em] text-navy uppercase">
            What not to do
          </h4>
          <ul className="mt-2 grid gap-1 text-sm text-muted">
            {symptom.avoid.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid gap-4 rounded-lg bg-paper p-5 shadow-card print:shadow-none" id="pre-arrival-notes">
        <h3 className="font-sans text-xl font-semibold text-navy">Pre-arrival notes</h3>
        <p className="text-sm text-muted">
          Mark the steps you finished, write the shutoff status, then copy or print this summary for the call.
        </p>
        <label className="grid gap-2 text-sm font-semibold text-navy">
          Shutoff status
          <input
            type="text"
            value={shutoffStatus}
            onChange={(event) => setShutoffStatus(event.target.value)}
            placeholder="Example: main valve closed, toilet angle stop still open"
            className="min-h-11 rounded-md border border-line bg-cream px-3 font-normal text-ink"
            data-testid="shutoff-status"
          />
        </label>
        <label className="grid gap-2 text-sm font-semibold text-navy">
          Other details for the plumber
          <textarea
            value={details}
            onChange={(event) => setDetails(event.target.value)}
            rows={3}
            className="rounded-md border border-line bg-cream px-3 py-2 font-normal text-ink"
            data-testid="arrival-details"
          />
        </label>
        <pre
          className="overflow-x-auto whitespace-pre-wrap rounded-md border border-line bg-cream p-3 text-sm text-ink"
          data-testid="notes-summary"
        >
          {notes}
        </pre>
        <div className="flex flex-wrap gap-3 print:hidden">
          <button
            type="button"
            onClick={copyNotes}
            className="min-h-11 rounded-md bg-navy px-4 text-sm font-semibold text-cream"
            data-testid="copy-notes"
          >
            Copy notes
          </button>
          <button
            type="button"
            onClick={printNotes}
            className="min-h-11 rounded-md border border-navy/20 bg-cream px-4 text-sm font-semibold text-navy"
            data-testid="print-notes"
          >
            Print notes
          </button>
          <a
            href={PHONE_HREF}
            className="inline-flex min-h-11 items-center rounded-md bg-brand px-4 text-sm font-bold text-cream"
          >
            Call {PHONE_DISPLAY}
          </a>
        </div>
        <p className="text-sm text-muted print:hidden" role="status">
          {copyState === "copied" ? "Notes copied." : null}
          {copyState === "failed" ? "Copy failed. Select the notes and copy them yourself." : null}
        </p>
      </div>
    </div>
  );
}

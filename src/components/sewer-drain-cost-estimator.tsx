import { useMemo, useState } from "react";
import {
  DEFAULT_INPUT,
  JOBS,
  estimate,
  formatUsd,
  type AccessId,
  type CapacityId,
  type EstimatorInput,
  type JobGroup,
  type JobId,
  type MaterialId,
  type RunId,
  type SurfaceId,
  type UrgencyId,
  type VentingId,
} from "@/lib/sewer-drain-cost-estimator";
import { PHONE_DISPLAY, PHONE_HREF } from "@/lib/site";

const GROUPS: { id: JobGroup; label: string }[] = [
  { id: "drain", label: "Drain cleaning" },
  { id: "sewer", label: "Sewer" },
  { id: "water-heater", label: "Water heater" },
];

function Choice<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: string;
  name: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="grid gap-2">
      <legend className="text-sm font-semibold text-navy">{legend}</legend>
      <div className="grid gap-2">
        {options.map((option) => {
          const selected = option.id === value;
          return (
            <label
              key={option.id}
              className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-md border px-3 py-2.5 text-sm ${
                selected ? "border-brand bg-cream text-navy" : "border-line bg-paper text-ink"
              }`}
            >
              <input
                type="radio"
                name={name}
                value={option.id}
                checked={selected}
                onChange={() => onChange(option.id)}
                className="mt-1 accent-brand"
              />
              <span>{option.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function SewerDrainCostEstimator() {
  const [input, setInput] = useState<EstimatorInput>(DEFAULT_INPUT);
  const result = useMemo(() => estimate(input), [input]);
  const group = result.job.group;
  const jobs = JOBS.filter((job) => job.group === group);
  const waterHeater = group === "water-heater";
  const gasHeater = input.job === "wh-tank-gas" || input.job === "wh-tankless-gas";
  const tank = input.job === "wh-tank-gas" || input.job === "wh-tank-electric";
  const replacement =
    input.job === "wh-tank-gas" || input.job === "wh-tank-electric" || input.job === "wh-tankless-gas";
  const showFeet =
    input.job === "sewer-lining" || input.job === "sewer-repair" || input.job === "sewer-spot";
  const showRun =
    group === "drain" || input.job === "sewer-spot";
  const showConcrete =
    (input.job === "sewer-repair" || input.job === "sewer-spot") && input.access === "excavation";

  const set = <K extends keyof EstimatorInput>(key: K, value: EstimatorInput[K]) => {
    setInput((current) => ({ ...current, [key]: value }));
  };

  const accessOptions: { id: AccessId; label: string }[] = waterHeater
    ? [
        { id: "cleanout", label: "Open garage or closet" },
        { id: "fixture-pull", label: "Tight closet or attic" },
        { id: "excavation", label: "Difficult access or relocation" },
      ]
    : [
        { id: "cleanout", label: "Cleanout or trap is reachable" },
        { id: "fixture-pull", label: "No cleanout, access through a roof vent or by pulling a toilet" },
        { id: "excavation", label: "Pipe is under a slab or yard" },
      ];

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1.05fr_0.95fr]" data-testid="cost-estimator">
      <div className="grid gap-6 rounded-lg bg-cream p-5 shadow-card md:p-7">
        <fieldset className="grid gap-2">
          <legend className="text-sm font-semibold text-navy">Service category</legend>
          <div className="flex flex-wrap gap-2">
            {GROUPS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={group === item.id}
                onClick={() => {
                  const first = JOBS.find((job) => job.group === item.id);
                  if (first) set("job", first.id);
                }}
                className={`min-h-11 rounded-md border px-4 text-sm font-semibold ${
                  group === item.id ? "border-navy bg-navy text-cream" : "border-line bg-paper text-navy"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </fieldset>

        <Choice<JobId>
          legend="Job"
          name="job"
          value={input.job}
          options={jobs.map((job) => ({ id: job.id, label: job.label }))}
          onChange={(job) => set("job", job)}
        />

        <Choice<AccessId>
          legend={waterHeater ? "Access to the heater" : "Access to the pipe"}
          name="access"
          value={input.access}
          options={accessOptions}
          onChange={(access) => set("access", access)}
        />

        {showRun ? (
          <Choice<RunId>
            legend="Pipe length or depth"
            name="run"
            value={input.run}
            options={[
              { id: "short", label: "Short, shallow run" },
              { id: "typical", label: "Typical residential run" },
              { id: "long", label: "Long or deep run" },
            ]}
            onChange={(run) => set("run", run)}
          />
        ) : null}

        {showFeet ? (
          <label className="grid gap-2 text-sm font-semibold text-navy">
            Pipe length in feet
            <input
              type="number"
              min={5}
              max={120}
              inputMode="numeric"
              value={input.feet}
              onChange={(event) => set("feet", Number(event.target.value))}
              className="min-h-11 rounded-md border border-line bg-paper px-3 font-normal text-ink"
              data-testid="feet-input"
            />
            <span className="font-normal text-muted">Enter 5 to 120 feet. The default is 40 feet.</span>
          </label>
        ) : null}

        {showConcrete ? (
          <div className="grid gap-3">
            <Choice<SurfaceId>
              legend="Surface over the pipe"
              name="surface"
              value={input.surface}
              options={[
                { id: "soil", label: "Soil, lawn, or landscaping" },
                { id: "concrete", label: "Concrete, such as a driveway or patio" },
              ]}
              onChange={(surface) => set("surface", surface)}
            />
            {input.surface === "concrete" ? (
              <label className="grid gap-2 text-sm font-semibold text-navy">
                Concrete area to open, in square feet
                <input
                  type="number"
                  min={0}
                  max={400}
                  inputMode="numeric"
                  value={input.concreteSqFt}
                  onChange={(event) => set("concreteSqFt", Number(event.target.value))}
                  className="min-h-11 rounded-md border border-line bg-paper px-3 font-normal text-ink"
                />
              </label>
            ) : null}
          </div>
        ) : null}

        {tank ? (
          <Choice<CapacityId>
            legend="Tank capacity"
            name="capacity"
            value={input.capacity}
            options={[
              { id: "40", label: "40 gallon" },
              { id: "50", label: "50 gallon" },
            ]}
            onChange={(capacity) => set("capacity", capacity)}
          />
        ) : null}

        {gasHeater ? (
          <Choice<VentingId>
            legend="Venting"
            name="venting"
            value={input.venting}
            options={[
              { id: "keep", label: "Current vent can stay" },
              { id: "replace", label: "Existing vent needs replacement" },
              { id: "new", label: "A new vent run is needed" },
            ]}
            onChange={(venting) => set("venting", venting)}
          />
        ) : null}

        {replacement ? (
          <label className="flex min-h-11 items-start gap-3 text-sm text-navy">
            <input
              type="checkbox"
              checked={input.codeUpgrades}
              onChange={(event) => set("codeUpgrades", event.target.checked)}
              className="mt-1 accent-brand"
              data-testid="code-upgrades"
            />
            <span>
              Include likely code items, such as an expansion tank, seismic straps, or a drain pan where the code requires them.
            </span>
          </label>
        ) : null}

        {input.job === "wh-tankless-gas" ? (
          <label className="flex min-h-11 items-start gap-3 text-sm text-navy">
            <input
              type="checkbox"
              checked={input.gasLineUpgrade}
              onChange={(event) => set("gasLineUpgrade", event.target.checked)}
              className="mt-1 accent-brand"
              data-testid="gas-line"
            />
            <span>The gas line may need to be upsized for a tankless unit.</span>
          </label>
        ) : null}

        {!waterHeater ? (
          <Choice<MaterialId>
            legend="Home age and pipe material"
            name="material"
            value={input.material}
            options={[
              { id: "modern", label: "ABS, PVC, copper, or PEX" },
              { id: "older", label: "Cast iron or clay" },
            ]}
            onChange={(material) => set("material", material)}
          />
        ) : null}

        <Choice<UrgencyId>
          legend="Timing"
          name="urgency"
          value={input.urgency}
          options={[
            { id: "weekday", label: "Standard weekday visit" },
            { id: "after-hours", label: "After-hours or emergency" },
          ]}
          onChange={(urgency) => set("urgency", urgency)}
        />
      </div>

      <aside className="rounded-lg bg-navy p-5 text-cream shadow-card md:p-7 lg:sticky lg:top-24" aria-live="polite">
        <p className="text-xs font-semibold tracking-[0.14em] text-cream/60 uppercase">Ballpark planning range</p>
        <p className="display mt-2 text-4xl md:text-5xl" data-testid="estimate-range">
          {formatUsd(result.low)} to {formatUsd(result.high)}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-cream/80">
          This is a San Fernando Valley ballpark planning range for {result.job.label.toLowerCase()}. It is not a quote. An on-site diagnosis is required for an exact price.
        </p>

        <h3 className="mt-6 font-sans text-sm font-semibold tracking-[0.14em] uppercase">What is in this range</h3>
        <ul className="mt-3 grid gap-3" data-testid="estimate-lines">
          {result.lines.map((line) => (
            <li key={line.label} className="border-t border-cream/15 pt-3 text-sm">
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-semibold">{line.label}</span>
                <span className="shrink-0">
                  {formatUsd(line.low)} to {formatUsd(line.high)}
                </span>
              </div>
              <p className="mt-1 text-cream/70">{line.note}</p>
            </li>
          ))}
        </ul>

        {result.driversLow.length ? (
          <div className="mt-5">
            <h3 className="font-sans text-sm font-semibold tracking-[0.14em] uppercase">Toward the low end</h3>
            <ul className="mt-2 grid gap-1 text-sm text-cream/80">
              {result.driversLow.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {result.driversHigh.length ? (
          <div className="mt-5">
            <h3 className="font-sans text-sm font-semibold tracking-[0.14em] uppercase">Toward the high end</h3>
            <ul className="mt-2 grid gap-1 text-sm text-cream/80">
              {result.driversHigh.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <ul className="mt-5 grid gap-2 text-sm text-cream/75">
          {result.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>

        <a
          href={PHONE_HREF}
          className="mt-6 inline-flex min-h-12 items-center justify-center rounded-md bg-brand px-5 text-sm font-bold tracking-wide text-cream"
        >
          Call {PHONE_DISPLAY}
        </a>
        <p className="mt-3 text-xs text-cream/60">CA contractor license #1086230</p>
      </aside>
    </div>
  );
}

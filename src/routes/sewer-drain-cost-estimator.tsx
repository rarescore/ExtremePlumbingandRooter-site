import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CtaBand } from "@/components/CtaBand";
import { EmergencyShutoffChecklist } from "@/components/emergency-shutoff-checklist";
import { PageHero } from "@/components/layout/PageHero";
import { SiteShell } from "@/components/layout/SiteShell";
import { SewerDrainCostEstimator } from "@/components/sewer-drain-cost-estimator";
import { BUSINESS_ID, WEBSITE_ID } from "@/lib/schema-ids";
import { LICENSE_NUMBER, PHONE_DISPLAY, PHONE_HREF, SITE_URL, canonical } from "@/lib/site";

const PATH = "/sewer-drain-cost-estimator";
const TITLE = "SFV Drain, Sewer & Water Heater Cost Estimator | Extreme Plumbing";
const DESCRIPTION =
  "Ballpark San Fernando Valley cost ranges for drain cleaning, sewer repair, and water heater work, plus an emergency shutoff checklist. Call 818-631-7296.";

const FAQS = [
  {
    q: "Is this estimate a quote?",
    a: "No. The result is a San Fernando Valley ballpark planning range built from published cost guides. An on-site diagnosis is required for an exact price.",
  },
  {
    q: "Where do the cost ranges come from?",
    a: "Drain, sewer, and water heater figures come from Extreme Plumbing & Rooter's 2026 Los Angeles plumber cost guide and from HomeGuide's published 2026 cost pages for drain cleaning, sewer cleaning, camera inspection, sewer repair, and water heater installation. Each line in the result names its source.",
  },
  {
    q: "Why does access change the range?",
    a: "A reachable cleanout is faster to work through than a roof vent, a pulled toilet, or a pipe under a slab or yard. Access, pipe material, and run length move the planning range inside the published span for that job.",
  },
  {
    q: "Does after-hours service cost more?",
    a: "HomeGuide reports that emergency, after-hours, weekend, or holiday service can add $150 to $500 or more. Choosing after-hours adds that published amount to the planning range.",
  },
  {
    q: "What should I do if I smell gas?",
    a: "Leave the area and call SoCalGas at 1-800-427-2200 from a safe location. Do not use switches, flames, or anything that could make a spark. Call 911 if the leak may endanger people or property.",
  },
  {
    q: "Who do I call for an exact price?",
    a: "Call Extreme Plumbing & Rooter at 818-631-7296. CA contractor license #1086230. The company is based in Van Nuys and serves the San Fernando Valley and greater Los Angeles.",
  },
] as const;

export const Route = createFileRoute("/sewer-drain-cost-estimator")({
  component: EstimatorPage,
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
    ],
    links: [{ rel: "canonical", href: canonical(PATH) }],
  }),
});

function EstimatorPage() {
  const [tab, setTab] = useState<"estimate" | "checklist">("estimate");
  const url = canonical(PATH);

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${url}#app`,
        name: "SFV Drain, Sewer and Water Heater Cost Estimator",
        url,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        description: DESCRIPTION,
        provider: {
          "@type": "Plumber",
          "@id": BUSINESS_ID,
          name: "Extreme Plumbing & Rooter, Inc.",
          url: SITE_URL,
          telephone: PHONE_HREF.replace("tel:", ""),
        },
        isPartOf: { "@id": WEBSITE_ID },
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: canonical("/") },
          { "@type": "ListItem", position: 2, name: "Services", item: canonical("/services") },
          { "@type": "ListItem", position: 3, name: "Drain, sewer and water heater cost estimator", item: url },
        ],
      },
    ],
  };

  return (
    <SiteShell>
      <main id="main">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        <PageHero
          kicker="San Fernando Valley planning tool"
          title="Drain, sewer, and water heater cost estimator"
          intro="Pick the job and the conditions at the house. The tool returns a ballpark planning range and shows which choices move the low end or the high end. It is not a quote."
        />

        <section className="border-b border-line py-6">
          <div className="shell flex flex-wrap gap-2" role="tablist" aria-label="Estimator sections">
            <button
              type="button"
              role="tab"
              id="tab-estimate"
              aria-selected={tab === "estimate"}
              aria-controls="panel-estimate"
              onClick={() => setTab("estimate")}
              className={`min-h-11 rounded-md border px-4 text-sm font-semibold ${
                tab === "estimate" ? "border-navy bg-navy text-cream" : "border-line bg-cream text-navy"
              }`}
            >
              Cost estimator
            </button>
            <button
              type="button"
              role="tab"
              id="tab-checklist"
              aria-selected={tab === "checklist"}
              aria-controls="panel-checklist"
              onClick={() => setTab("checklist")}
              className={`min-h-11 rounded-md border px-4 text-sm font-semibold ${
                tab === "checklist" ? "border-navy bg-navy text-cream" : "border-line bg-cream text-navy"
              }`}
            >
              Emergency shutoff checklist
            </button>
          </div>
        </section>

        <section
          id="panel-estimate"
          role="tabpanel"
          aria-labelledby="tab-estimate"
          hidden={tab !== "estimate"}
          className="py-12 md:py-16"
        >
          <div className="shell">
            <h2 className="display text-3xl text-navy md:text-4xl">Ballpark cost range</h2>
            <p className="mt-3 max-w-2xl text-muted">
              Choose drain cleaning, sewer work, or a water heater job. Then set access, timing, and the pipe or heater details that change the work.
            </p>
            <div className="mt-8">
              <SewerDrainCostEstimator />
            </div>
          </div>
        </section>

        <section
          id="panel-checklist"
          role="tabpanel"
          aria-labelledby="tab-checklist"
          hidden={tab !== "checklist"}
          className="py-12 md:py-16"
        >
          <div className="shell">
            <h2 className="display text-3xl text-navy md:text-4xl">Emergency shutoff checklist</h2>
            <p className="mt-3 max-w-2xl text-muted">
              Choose the symptom. Check off the steps you finished, then copy or print the notes before you call.
            </p>
            <div className="mt-8">
              <EmergencyShutoffChecklist />
            </div>
          </div>
        </section>

        <section className="border-t border-line bg-cream py-14">
          <div className="shell grid gap-8 lg:grid-cols-2">
            <div>
              <p className="kicker">How the range is built</p>
              <h2 className="display text-3xl text-navy">Published ranges, then the job conditions</h2>
              <div className="mt-4 grid gap-3 text-muted">
                <p>
                  Each job starts from a published range. Drain cleaning on this site's 2026 guide is listed at $100 to $300. Water heater repair is listed at $150 to $600, and replacement at $1,000 to $3,500+. Sewer line repair is listed at $1,000 to $5,000+.
                </p>
                <p>
                  HomeGuide publishes the method-level ranges used for cable snaking, hydro-jetting, camera inspection, spot repair, trenchless lining, and tankless gas installation. Access, pipe material, and run length move the result inside the published span for the selected job. After-hours service, permits, vent work, an expansion tank, a gas line upgrade, trenching, and concrete removal are added only when those published items apply.
                </p>
                <p>
                  The share of the span used for access, material, and run length is a planning weight for this tool. It is not a price published by a contractor. Call {PHONE_DISPLAY} for a diagnosis and an exact price. CA contractor license #{LICENSE_NUMBER}.
                </p>
              </div>
            </div>
            <div>
              <p className="kicker">Related pages</p>
              <h2 className="display text-3xl text-navy">Services and guides</h2>
              <ul className="mt-4 grid gap-2 text-sm">
                <li>
                  <Link to="/services/$slug" params={{ slug: "drain-cleaning-rooter-service" }} className="font-semibold text-navy underline underline-offset-4">
                    Drain cleaning and rooter service
                  </Link>
                </li>
                <li>
                  <Link to="/services/$slug" params={{ slug: "hydro-jetter" }} className="font-semibold text-navy underline underline-offset-4">
                    Hydro-jetting
                  </Link>
                </li>
                <li>
                  <Link to="/services/$slug" params={{ slug: "camera-inspection" }} className="font-semibold text-navy underline underline-offset-4">
                    Sewer camera inspection
                  </Link>
                </li>
                <li>
                  <Link to="/services/$slug" params={{ slug: "trenchless-sewer-replacement" }} className="font-semibold text-navy underline underline-offset-4">
                    Trenchless sewer replacement
                  </Link>
                </li>
                <li>
                  <Link to="/services/$slug" params={{ slug: "water-heaters" }} className="font-semibold text-navy underline underline-offset-4">
                    Water heater repair and replacement
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="font-semibold text-navy underline underline-offset-4">
                    Contact and free estimate
                  </Link>
                </li>
                <li>
                  <Link to="/book" className="font-semibold text-navy underline underline-offset-4">
                    Book a plumber
                  </Link>
                </li>
                <li>
                  <Link to="/service-areas" className="font-semibold text-navy underline underline-offset-4">
                    Service areas
                  </Link>
                </li>
                <li>
                  <Link
                    to="/articles/$slug"
                    params={{ slug: "how-much-does-a-plumber-cost-in-los-angeles-2026-guide" }}
                    className="font-semibold text-navy underline underline-offset-4"
                  >
                    How much a plumber costs in Los Angeles
                  </Link>
                </li>
                <li>
                  <Link
                    to="/articles/$slug"
                    params={{ slug: "what-to-do-before-calling-an-emergency-plumber-in-los-angeles" }}
                    className="font-semibold text-navy underline underline-offset-4"
                  >
                    What to do before calling an emergency plumber
                  </Link>
                </li>
                <li>
                  <Link
                    to="/articles/$slug"
                    params={{ slug: "hydro-jetting-vs-snaking-los-angeles" }}
                    className="font-semibold text-navy underline underline-offset-4"
                  >
                    Hydro-jetting vs. snaking
                  </Link>
                </li>
                <li>
                  <Link
                    to="/articles/$slug"
                    params={{ slug: "no-hot-water-los-angeles-checklist" }}
                    className="font-semibold text-navy underline underline-offset-4"
                  >
                    No hot water checklist
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="py-14">
          <div className="shell">
            <p className="kicker">Questions</p>
            <h2 className="display text-3xl text-navy">Before you treat the range as a price</h2>
            <dl className="mt-8 grid gap-6">
              {FAQS.map((item) => (
                <div key={item.q} className="border-t border-line pt-4">
                  <dt className="font-semibold text-navy">{item.q}</dt>
                  <dd className="mt-2 text-muted">{item.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <CtaBand title="Want an exact price after a diagnosis?" />
      </main>
    </SiteShell>
  );
}

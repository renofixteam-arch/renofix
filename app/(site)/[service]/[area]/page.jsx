import { notFound } from "next/navigation";
import Link from "next/link";
import EstimateWizard from "../../../components/EstimateWizard";
import SlotBackground from "../../../components/SlotBackground";
import { SITE } from "../../../../lib/site";
import { SERVICES, AREAS, getService, getArea, allServiceAreaParams, areaLabel, serviceFitsArea, SERVICE_GUIDE } from "../../../../lib/renofix-data";
import { getGuide, priceListFor } from "../../../../lib/guides";
import { hreflangFor } from "../../../../lib/i18n";

export function generateStaticParams() {
  return allServiceAreaParams();
}

// Google cuts descriptions at roughly 160 characters. Use the fullest version
// that fits, so the pricing line and warranty condition are never cut off.
function areaMetaDescription(lead, blurb) {
  const options = [
    `${lead} ${blurb} Fixed, itemised pricing and a 12-month warranty (T&Cs apply).`,
    `${lead} ${blurb} Fixed, itemised pricing.`,
    `${lead} Fixed, itemised pricing, a free site visit and a 12-month warranty (T&Cs apply). Get an instant estimate online.`,
    `${lead} Fixed, itemised pricing, a free site visit and a 12-month warranty (T&Cs apply).`,
  ];
  return options.find((d) => d.length <= 160) || options[options.length - 1];
}

export function generateMetadata({ params }) {
  const service = getService(params.service);
  const area = getArea(params.area);
  if (!service || !area) return {};
  // Skip the ", Dubai" suffix when the area name already says Dubai.
  const place = /dubai/i.test(areaLabel(area)) ? areaLabel(area) : `${areaLabel(area)}, Dubai`;
  // Searchers look for a "contractor" for these two; match the phrase in the title.
  const TITLE_NOUN = { landscaping: "Landscaping Contractor", "swimming-pool-construction": "Swimming Pool Contractor" };
  const title = `${TITLE_NOUN[service.slug] || service.name} in ${place}`;
  const description = areaMetaDescription(`${service.name} in ${place}.`, area.blurb);
  const canonical = `${SITE.url}/${service.slug}/${area.slug}`;
  return {
    title,
    description,
    alternates: { canonical, languages: hreflangFor(`/${service.slug}/${area.slug}`) },
    openGraph: { images: [SITE.ogImage], type: "website", locale: "en_AE", url: canonical, title: `${title} | RenoFix Plus`, description },
  };
}

export default function ServiceAreaPage({ params }) {
  const service = getService(params.service);
  const area = getArea(params.area);
  if (!service || !area || !serviceFitsArea(service, area)) notFound();

  const h1 = `${service.name} in ${areaLabel(area)}`;
  const guide = getGuide(SERVICE_GUIDE[service.slug]);
  // Routine maintenance doesn't need a renovation NOC, so skip the area NOC question there.
  const nocQuestion = area.newHandover
    ? `Do I need approval for ${service.short} in ${area.name}?`
    : `Do I need an NOC for ${service.short} in ${area.name}?`;
  const faqs = service.slug === "home-maintenance"
    ? service.faqs
    : [{ q: nocQuestion, a: area.nocFaq }, ...service.faqs];
  // Indicative budget from the matching cost guide (renovation services only;
  // not shown for newly handed-over homes, where there is nothing to renovate).
  const prices = area.newHandover ? null : priceListFor(service.slug);
  const angle = area.angles?.[service.slug];
  const canonical = `${SITE.url}/${service.slug}/${area.slug}`;

  // The six main areas, plus the next three in the list after this one (wrapping
  // round), so every area page gets links and not only the first six.
  const fittingAreas = AREAS.filter((a) => serviceFitsArea(service, a));
  const here = fittingAreas.findIndex((a) => a.slug === area.slug);
  const areasAfter = [...fittingAreas.slice(here + 1), ...fittingAreas.slice(0, here)];
  const mainAreas = fittingAreas.filter((a) => a.slug !== area.slug).slice(0, 6);
  const relatedAreas = [...mainAreas, ...areasAfter.filter((a) => !mainAreas.includes(a)).slice(0, 3)];
  const otherServices = SERVICES.filter((s) => s.slug !== service.slug && serviceFitsArea(s, area));

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: service.name,
    provider: { "@type": "HomeAndConstructionBusiness", name: SITE.name, telephone: SITE.phone, areaServed: { "@type": "Place", name: `${area.name}, Dubai` } },
    areaServed: { "@type": "Place", name: `${area.name}, Dubai` },
    url: canonical,
    description: service.intro,
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
      { "@type": "ListItem", position: 2, name: service.name, item: `${SITE.url}/${service.slug}` },
      { "@type": "ListItem", position: 3, name: area.name, item: canonical },
    ],
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <nav className="mx-auto max-w-6xl px-4 pt-6 text-xs text-slate-500 sm:px-6 dark:text-slate-400">
        <Link href="/" className="hover:underline">Home</Link>
        <span className="mx-1.5">/</span>
        <Link href={`/${service.slug}`} className="hover:underline">{service.name}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-slate-700 dark:text-slate-300">{area.name}</span>
      </nav>

      <section className="relative overflow-hidden">
        <SlotBackground imageKey={`service:${service.slug}`} />
        <div className="relative z-10 mx-auto grid max-w-6xl items-start gap-10 px-4 pt-6 pb-10 sm:px-6 lg:grid-cols-2 lg:pt-10">
          <div>
            <span className="inline-block rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
              {area.name}, Dubai
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{h1}</h1>
            <p className="mt-4 max-w-lg text-base text-slate-600 sm:text-lg dark:text-slate-400">
              {area.newHandover
                ? `${service.intro} RenoFix Plus works with owners of newly handed-over homes in ${area.name}, with licensed teams and fixed, transparent pricing.`
                : `${service.intro} RenoFix Plus serves ${area.name} and all surrounding Dubai communities with licensed teams and fixed, transparent pricing.`}
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a href="#estimate" className="flex items-center justify-center rounded-lg bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200">
                Get Instant Estimate
              </a>
              <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center rounded-lg border border-slate-300 px-6 py-3 text-sm font-semibold transition hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-500">
                WhatsApp Us
              </a>
            </div>
          </div>
          <div id="estimate" className="scroll-mt-24">
            <EstimateWizard />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          What&apos;s included in our {service.short}
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {service.scope.map((item) => (
            <div key={item} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-amber-500/20 text-xs font-bold text-amber-700 dark:text-amber-300">✓</span>
              <span className="text-sm text-slate-700 dark:text-slate-300">{item}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {area.newHandover ? `New homes in ${area.name}: what to know` : `Renovating in ${area.name}: what to know`}
        </h2>
        {angle && <p className="mt-4 max-w-3xl font-medium text-slate-700 dark:text-slate-300">{angle}</p>}
        <p className="mt-4 max-w-3xl text-slate-600 dark:text-slate-400">{area.intro}</p>
        {area.profile && (
          <dl className="mt-6 grid gap-x-6 gap-y-3 rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-900/50">
            {[
              ["Developer", area.profile.developer],
              ["Homes", area.profile.homes],
              ["Handover", area.profile.handover],
              ["Approvals", area.profile.approvals],
            ].filter(([, v]) => v).map(([k, v]) => (
              <div key={k}>
                <dt className="font-semibold text-slate-900 dark:text-white">{k}</dt>
                <dd className="mt-0.5 text-slate-600 dark:text-slate-400">{v}</dd>
              </div>
            ))}
          </dl>
        )}
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {area.notes.map((n) => (
            <li key={n} className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              {n}
            </li>
          ))}
        </ul>
      </section>

      {prices && (
        <section className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Indicative budget</h2>
          <p className="mt-2 max-w-3xl text-sm text-slate-600 dark:text-slate-400">
            Typical Dubai ranges from our{" "}
            <Link href={`/guides/${prices.guide.slug}`} className="font-medium text-amber-600 hover:underline dark:text-amber-400">
              {prices.guide.title.split(":")[0]} guide
            </Link>
            . Your fixed price comes from an itemised quote after a site visit in {area.name}.
          </p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {prices.list.map((item) => (
              <li key={item} className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                {item}
              </li>
            ))}
          </ul>
        </section>
      )}

      {guide && (
        <section className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
          <Link href={`/guides/${guide.slug}`} className="group flex items-center justify-between gap-4 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5 transition hover:border-amber-500/60">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400">Helpful guide</p>
              <p className="mt-1 font-display text-base font-semibold">{guide.title}</p>
            </div>
            <span className="whitespace-nowrap text-sm font-semibold text-amber-600 dark:text-amber-400">Read &rarr;</span>
          </Link>
        </section>
      )}

      <section className="border-y border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4">
          {[["Licensed", "Fully licensed in Dubai"], ["Local team", `Serving ${area.name}`], ["Fixed pricing", "No hidden costs"], ["Warranty", "12 months, T&Cs apply"]].map(([k, v]) => (
            <div key={k}>
              <p className="text-sm font-bold">{k}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">{v}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{h1} — FAQs</h2>
        <div className="mt-6 space-y-4">
          {faqs.map((f) => (
            <div key={f.q} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="font-semibold">{f.q}</p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2">
          {relatedAreas.length > 0 && (
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">{service.name} in other areas</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {relatedAreas.map((a) => (
                  <Link key={a.slug} href={`/${service.slug}/${a.slug}`} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm transition hover:border-amber-400 dark:border-slate-700">{a.name}</Link>
                ))}
              </div>
            </div>
          )}
          {otherServices.length > 0 && (
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Other services in {area.name}</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {otherServices.map((s) => (
                  <Link key={s.slug} href={`/${s.slug}/${area.slug}`} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm transition hover:border-amber-400 dark:border-slate-700">{s.name}</Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="rounded-2xl bg-slate-900 px-6 py-10 text-center dark:bg-slate-800 sm:px-10">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">Get your {service.short} quote in {area.name}</h2>
          <p className="mx-auto mt-2 max-w-xl text-slate-300">Free site visit and a clear, fixed-price quotation.</p>
          <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center justify-center rounded-lg bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-amber-400">
            Talk to RenoFix Plus on WhatsApp
          </a>
        </div>
      </section>
    </main>
  );
}

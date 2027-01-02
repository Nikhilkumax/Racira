import type { CalculatorGuide } from "./types";

export function CalculatorGuideContent({ guide }: { guide: CalculatorGuide }) {
  return (
    <article data-calculator-guide className="racira-page-container mt-12 space-y-7 pb-12 text-foreground">
      {guide.disclaimer && <p className="font-medium">{guide.disclaimer}</p>}
      {guide.sections.map(({ heading, paragraphs }) => (
        <section key={heading} className="space-y-3">
          <h2 className="text-2xl font-bold">{heading}</h2>
          {paragraphs.map(paragraph => <p className="leading-relaxed" key={paragraph}>{paragraph}</p>)}
        </section>
      ))}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Frequently asked questions</h2>
        {guide.questions.map(({ question, answer }) => (
          <div key={question}>
            <h3 className="mb-1 text-lg font-semibold">{question}</h3>
            <p className="leading-relaxed">{answer}</p>
          </div>
        ))}
      </section>
      {guide.sources?.length ? (
        <section className="space-y-2">
          <h2 className="text-xl font-bold">References</h2>
          <ul className="list-inside list-disc space-y-1">
            {guide.sources.map(({ name, url }) => (
              <li key={url}><a className="break-words text-primary underline" href={url}>{name}</a></li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}

export function CalculatorAdvertisement({ path }: { path: string }) {
  const slot = process.env.NEXT_PUBLIC_CALCULATOR_AD_SLOT;
  if (process.env.NEXT_PUBLIC_ADSENSE_VERIFY !== "snippet" ||
      process.env.NEXT_PUBLIC_GOOGLE_CMP_ENABLED !== "true" ||
      !slot || !/^\d+$/.test(slot)) return null;
  return (
    <aside className="racira-page-container pb-12" aria-label="Advertisement" data-advertising-path={path}>
      <p className="mb-2 text-xs text-muted-foreground">Advertisement</p>
      <ins className="adsbygoogle block w-full"
        data-ad-client="ca-pub-2583149493013973"
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
        data-calculator-ad-slot="true" />
    </aside>
  );
}

// The "Summary" section: a short description and a row of small facts.
export function ConnectorSummary({
  summary,
  facts,
}: {
  summary: string
  facts: { label: string; value: string }[]
}) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold">Summary</h2>
      <p className="text-sm text-muted-foreground">{summary}</p>

      {/* A <dl> (description list) is the HTML element made for label/value pairs.
          TWEAK: sm:grid-cols-3 — how many facts sit side by side on wider screens. */}
      <dl className="grid gap-4 sm:grid-cols-3">
        {facts.map((fact) => (
          <div key={fact.label} className="flex flex-col gap-1">
            <dt className="text-xs text-muted-foreground">{fact.label}</dt>
            <dd className="text-sm font-medium">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

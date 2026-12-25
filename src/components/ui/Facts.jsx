// The two blocks every detail dialog shares: a ruled list of what was done, and a list of plain facts.
export function Points({ title, items }) {
  return (
    <>
      <h4 className="mt-8 text-lg font-bold">{title}</h4>
      <ul className="mt-2 divide-y-2 divide-mist border-y-2 border-mist">
        {items.map((it) => <li key={it} className="py-3 leading-snug">{it}</li>)}
      </ul>
    </>
  )
}

export function Facts({ facts, className = 'sm:grid-cols-2' }) {
  return (
    <dl className={`mt-6 grid gap-x-8 gap-y-4 ${className}`}>
      {Object.entries(facts).map(([k, v]) => (
        <div key={k}>
          <dt className="text-body">{k}</dt>
          <dd className="font-semibold leading-snug">{Array.isArray(v) ? v.join(', ') : v}</dd>
        </div>
      ))}
    </dl>
  )
}

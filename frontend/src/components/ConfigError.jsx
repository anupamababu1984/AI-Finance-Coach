export default function ConfigError({ missing }) {
  return (
    <main className="mx-auto max-w-lg px-4 py-16">
      <h1 className="text-2xl font-semibold">Finance Coach needs its settings</h1>
      <p className="mt-3 text-slate-700">
        Copy <code>.env.example</code> to <code>.env</code>, fill in the values below, then restart the dev server.
      </p>
      <ul className="mt-4 list-disc pl-5 font-mono text-sm">
        {missing.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </main>
  )
}

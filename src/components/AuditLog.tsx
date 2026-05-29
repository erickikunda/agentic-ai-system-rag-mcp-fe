interface Props {
  entries: string[]
}

export function AuditLog({ entries }: Props) {
  if (entries.length === 0) return null
  return (
    <div className="mt-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-2">Audit Log</h3>
      <ul className="space-y-1 rounded-lg border border-gray-200 bg-gray-50 p-3">
        {entries.map((entry, i) => (
          <li key={i} className="flex gap-2 text-xs text-gray-600 font-mono">
            <span className="text-gray-400 select-none">{String(i + 1).padStart(2, '0')}</span>
            <span>{entry}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

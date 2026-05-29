interface Props {
  data: unknown
}

export function JsonPanel({ data }: Props) {
  return (
    <pre className="overflow-auto rounded-lg border border-gray-200 bg-gray-50 p-4 text-xs leading-relaxed text-gray-800 font-mono max-h-96">
      {JSON.stringify(data, null, 2)}
    </pre>
  )
}

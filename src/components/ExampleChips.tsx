interface Chip {
  label: string
  value: string
}

interface Props {
  chips: Chip[]
  onSelect: (value: string) => void
}

export function ExampleChips({ chips, onSelect }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs text-gray-400 shrink-0">Try:</span>
      {chips.map((chip) => (
        <button
          key={chip.label}
          type="button"
          onClick={() => onSelect(chip.value)}
          className="rounded-full border border-gray-300 bg-white px-3 py-1 text-xs text-gray-600 transition-colors hover:border-blue-400 hover:text-blue-600"
        >
          {chip.label}
        </button>
      ))}
    </div>
  )
}

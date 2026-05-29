type Variant = 'green' | 'yellow' | 'red' | 'blue' | 'gray'

const styles: Record<Variant, string> = {
  green: 'bg-green-100 text-green-800 border-green-200',
  yellow: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  red: 'bg-red-100 text-red-800 border-red-200',
  blue: 'bg-blue-100 text-blue-800 border-blue-200',
  gray: 'bg-gray-100 text-gray-700 border-gray-200',
}

interface Props {
  label: string
  variant?: Variant
}

export function Badge({ label, variant = 'gray' }: Props) {
  return (
    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[variant]}`}>
      {label}
    </span>
  )
}

export function statusVariant(status: string): Variant {
  if (status === 'answered') return 'green'
  if (status === 'needs_review') return 'yellow'
  if (status === 'failed') return 'red'
  return 'gray'
}

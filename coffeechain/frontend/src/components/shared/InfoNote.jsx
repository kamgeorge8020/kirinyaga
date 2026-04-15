const variants = {
  amber: 'bg-amber-50 border-amber-200 text-amber-800',
  green: 'bg-green-50 border-green-200 text-green-800',
  red:   'bg-red-50 border-red-200 text-red-800',
  purple:'bg-purple-50 border-purple-200 text-purple-800',
  blue:  'bg-blue-50 border-blue-200 text-blue-800',
}

export default function InfoNote({ variant = 'amber', text }) {
  return (
    <div className={`rounded-lg border p-3 text-[12px] leading-relaxed ${variants[variant]}`}>
      {text}
    </div>
  )
}

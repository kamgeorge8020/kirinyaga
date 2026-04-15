const variants = {
  green:  'bg-[#EAF3DE] text-[#3B6D11]',
  amber:  'bg-[#FAEEDA] text-[#854F0B]',
  blue:   'bg-[#E6F1FB] text-[#185FA5]',
  red:    'bg-[#FCEBEB] text-[#A32D2D]',
  purple: 'bg-[#EEEDFE] text-[#3C3489]',
  gray:   'bg-[#F1EFE8] text-[#5F5E5A]',
}

export default function Badge({ text, variant = 'gray' }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${variants[variant] || variants.gray}`}>
      {text}
    </span>
  )
}

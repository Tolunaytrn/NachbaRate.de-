export function Stars({ value, size = 16 }: { value: number | null; size?: number }) {
  const v = value ?? 0
  return (
    <span className="stars" style={{ fontSize: size }} aria-label={value ? `${value.toFixed(1)} / 5` : '–'}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={v >= i - 0.25 ? 'on' : v >= i - 0.75 ? 'half' : 'off'}>★</span>
      ))}
    </span>
  )
}

export function StarInput({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  return (
    <div className="star-input" role="radiogroup" aria-label={label}>
      <span className="star-label">{label}</span>
      <span>
        {[1, 2, 3, 4, 5].map((i) => (
          <button type="button" key={i} role="radio" aria-checked={value === i} aria-label={`${i}`}
            className={value >= i ? 'on' : 'off'} onClick={() => onChange(i)}>★</button>
        ))}
      </span>
    </div>
  )
}

export const fmt = (v: number | null) => (v == null ? '–' : v.toFixed(1))

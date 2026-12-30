interface Props {
  label: string
  value: string
  unit?: string
  sub?: string
  accent?: string
}

export default function StatTile({ label, value, unit, sub, accent }: Props) {
  return (
    <div className="stat-tile">
      <div className="label">{label}</div>
      <div className="value" style={accent ? { color: accent } : undefined}>
        {value}
        {unit && <span className="unit">{unit}</span>}
      </div>
      {sub && <div className="sub">{sub}</div>}
    </div>
  )
}

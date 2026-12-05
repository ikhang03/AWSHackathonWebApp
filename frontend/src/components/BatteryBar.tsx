/** Battery bar with the number always visible. */
export function BatteryBar({ value }: { value: number | null }) {
  if (value === null) return <span className="battery-none">Không pin</span>;
  const color = value >= 80 ? 'var(--primary)' : value >= 50 ? 'var(--secondary)' : 'var(--alert)';
  return (
    <div className="battery">
      <div className="battery-track">
        <div className="battery-fill" style={{ width: `${value}%`, background: color }} />
      </div>
      <span className="battery-number">{value}%</span>
    </div>
  );
}

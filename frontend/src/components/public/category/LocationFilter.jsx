function PinIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

export default function LocationFilter({
  districts = [],
  places = [],
  district = '',
  place = '',
  onChange,
}) {
  const placeOptions = places.filter((item) => !district || item.district === district);
  const active = Boolean(district || place);

  return (
    <div className="loc-filter" role="group" aria-label="Filter by district and place">
      <span className="loc-filter-label">
        <PinIcon />
        Location
      </span>
      <label className="loc-field">
        <span>District</span>
        <select
          value={district}
          onChange={(e) => onChange({ district: e.target.value, place: '' })}
        >
          <option value="">All districts</option>
          {districts.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label className="loc-field">
        <span>Place / college</span>
        <select
          value={place}
          onChange={(e) => onChange({ district, place: e.target.value })}
          disabled={placeOptions.length === 0}
        >
          <option value="">All places</option>
          {placeOptions.map((item) => (
            <option key={`${item.district}|${item.place}`} value={item.place}>
              {district ? item.place : `${item.place} (${item.district})`}
            </option>
          ))}
        </select>
      </label>
      {active && (
        <button
          type="button"
          className="loc-clear"
          onClick={() => onChange({ district: '', place: '' })}
        >
          Clear location
        </button>
      )}
    </div>
  );
}

'use client';

import { useEffect, useId, useState } from 'react';
import { LoaderCircle, MapPin } from 'lucide-react';
import { Input } from '@/components/ui/input';

export type StationChoice = { id: string; name: string; code?: string };

export function StationSelect({
  name,
  label,
  placeholder,
  value,
  text,
  onChange,
}: {
  name: 'fromStation' | 'toStation';
  label: string;
  placeholder: string;
  value: StationChoice | null;
  text: string;
  onChange: (station: StationChoice | null, text: string) => void;
}) {
  const id = useId();
  const [suggestions, setSuggestions] = useState<StationChoice[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const canSearch = text.trim().length >= 2 && value?.name !== text;

  useEffect(() => {
    if (!canSearch) return;
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setLoading(true);
      setFailed(false);
      try {
        const query = new URLSearchParams({ search: text.trim(), page: '1', limit: '10' });
        const response = await fetch(`/api/railway/railway/stations?${query}`, { signal: controller.signal });
        const result = await response.json() as { data?: StationChoice[] };
        if (!response.ok || !Array.isArray(result.data)) throw new Error('Station service unavailable');
        setSuggestions(result.data.filter((station) => station.id && station.name));
      } catch (error) {
        if (!(error instanceof DOMException && error.name === 'AbortError')) {
          setSuggestions([]);
          setFailed(true);
        }
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [canSearch, text]);

  return (
    <span className="field-content station-select">
      <label className="field-label" htmlFor={id}>{label}</label>
      <span className="station-input-row">
        <MapPin className="field-icon" size={18} aria-hidden="true" />
        <Input
          id={id}
          value={text}
          placeholder={placeholder}
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={canSearch && suggestions.length > 0}
          aria-controls={`${id}-listbox`}
          onChange={(event) => {
            const next = event.target.value;
            onChange(null, next);
          }}
        />
        {loading && <LoaderCircle className="station-loading is-spinning" size={14} aria-label="Searching stations" />}
      </span>
      <input type="hidden" name={name} value={value?.id ?? ''} />
      {canSearch && suggestions.length > 0 && <ul className="station-options" id={`${id}-listbox`} role="listbox">{suggestions.map((station) => <li key={station.id} role="option" aria-selected="false"><button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => { setSuggestions([]); onChange(station, station.name); }}>{station.name}{station.code && <small>{station.code}</small>}</button></li>)}</ul>}
      {failed && <span className="station-service-note">Station list unavailable</span>}
      {!failed && !loading && canSearch && suggestions.length === 0 && <span className="station-service-note">Choose a station from the list</span>}
    </span>
  );
}

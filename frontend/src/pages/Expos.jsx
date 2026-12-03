import { useMemo, useState } from 'react';
import PageHeader from '../components/PageHeader';
import ExpoCard from '../components/ExpoCard';
import EmptyState from '../components/EmptyState';
import useCollection from '../hooks/useCollection';
import { getExpos } from '../api/client';
import { expos as mockExpos } from '../data';
import { plural } from '../lib/format';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'live', label: 'Live' },
  { id: 'past', label: 'Past' },
];

const RANK = { live: 0, upcoming: 1, past: 2 };

export default function Expos() {
  const expos = useCollection(getExpos, mockExpos);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return [...expos]
      .filter((expo) => (status === 'all' ? true : expo.status === status))
      .filter((expo) => {
        if (!needle) return true;
        return [expo.title, expo.city, expo.location, expo.theme, expo.description]
          .join(' ')
          .toLowerCase()
          .includes(needle);
      })
      .sort((a, b) => (RANK[a.status] ?? 9) - (RANK[b.status] ?? 9) || String(a.startDate).localeCompare(String(b.startDate)));
  }, [expos, query, status]);

  return (
    <div className="page">
      <div className="wrap">
        <PageHeader
          kicker="Expos"
          title="Expos on the calendar."
          lede="Each expo carries a title, dates, location, description, and theme. Open one for the schedule, the exhibitors, and the floor plan."
        />
        <label className="field search-field">
          <span>Search</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Title, city, or theme"
          />
        </label>
        <div className="chip-row" role="group" aria-label="Expo status">
          {FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              className={status === filter.id ? 'chip on' : 'chip'}
              aria-pressed={status === filter.id}
              onClick={() => setStatus(filter.id)}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <p className="hint" aria-live="polite">{plural(visible.length, 'expo')}</p>
        {visible.length ? (
          <div className="card-grid">
            {visible.map((expo) => <ExpoCard key={expo.id} expo={expo} />)}
          </div>
        ) : (
          <EmptyState
            title="No expos match"
            text="Try another city or theme, or show every status."
            action={<button type="button" className="btn btn-soft" onClick={() => { setQuery(''); setStatus('all'); }}>Clear filters</button>}
          />
        )}
      </div>
    </div>
  );
}

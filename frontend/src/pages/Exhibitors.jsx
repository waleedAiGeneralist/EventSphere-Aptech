import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';
import useCollection from '../hooks/useCollection';
import { getExhibitors, getExpos } from '../api/client';
import { exhibitors as mockExhibitors, expos as mockExpos, findById } from '../data';
import { plural } from '../lib/format';

export default function Exhibitors() {
  const [params, setParams] = useSearchParams();
  const exhibitors = useCollection(getExhibitors, mockExhibitors);
  const expos = useCollection(getExpos, mockExpos);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const expoId = params.get('expo') || 'all';

  const categories = useMemo(() => (
    ['All', ...Array.from(new Set(exhibitors.map((item) => item.category).filter(Boolean))).sort()]
  ), [exhibitors]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return exhibitors.filter((exhibitor) => {
      if (category !== 'All' && exhibitor.category !== category) return false;
      if (expoId !== 'all' && exhibitor.expoId !== expoId) return false;
      if (!needle) return true;
      return [
        exhibitor.name,
        exhibitor.tagline,
        exhibitor.description,
        exhibitor.category,
        exhibitor.boothId,
        ...(exhibitor.products || []),
      ].join(' ').toLowerCase().includes(needle);
    });
  }, [exhibitors, query, category, expoId]);

  const clear = () => {
    setQuery('');
    setCategory('All');
    setParams({});
  };

  return (
    <div className="page">
      <div className="wrap">
        <PageHeader
          kicker="Exhibitors"
          title="Who’s on the floor."
          lede="Search by name, product, or keyword, then narrow by category. Open a profile for the booth and a way to write to them."
        />
        <div className="toolbar">
          <label className="field grow">
            <span>Search</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Name, product, or keyword"
            />
          </label>
          <label className="field">
            <span>Expo</span>
            <select
              value={expoId}
              onChange={(event) => {
                const next = event.target.value;
                setParams(next === 'all' ? {} : { expo: next });
              }}
            >
              <option value="all">All expos</option>
              {expos.map((expo) => (
                <option key={expo.id} value={expo.id}>{expo.title}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="chip-row" role="group" aria-label="Category">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              className={category === item ? 'chip on' : 'chip'}
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <p className="hint" aria-live="polite">{plural(visible.length, 'exhibitor')}</p>
        {visible.length ? (
          <div className="card-grid">
            {visible.map((exhibitor) => {
              const expo = findById(expos, exhibitor.expoId);
              return (
                <Link key={exhibitor.id} to={`/exhibitors/${exhibitor.id}`} className="card card-link">
                  <span className="badge badge-neutral">{exhibitor.category}</span>
                  <h3>{exhibitor.name}</h3>
                  <p className="card-copy">{exhibitor.tagline}</p>
                  <p className="mono booth-inline">Booth {exhibitor.boothId}</p>
                  {expo ? <p className="hint">{expo.title}</p> : null}
                  {exhibitor.products?.length ? (
                    <p className="hint">{exhibitor.products.slice(0, 3).join(' · ')}</p>
                  ) : null}
                </Link>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="No exhibitors match"
            text="Try another product, category, or keyword."
            action={<button type="button" className="btn btn-soft" onClick={clear}>Clear filters</button>}
          />
        )}
      </div>
    </div>
  );
}

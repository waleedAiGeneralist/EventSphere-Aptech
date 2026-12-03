import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BOOTH_STATES } from '../data/booths';
import { findById } from '../data';

const COPY = {
  available: 'Open for an exhibitor. Organizers can assign this stand.',
  reserved: 'Held for a confirmed exhibitor. A public profile is not up yet.',
  occupied: 'On the floor with a listed exhibitor.',
  maintenance: 'Closed for maintenance. Not part of the public walk.',
};

function placeHall(items) {
  const unique = new Set(items.map((booth) => `${booth.row}-${booth.col}`));
  if (unique.size === items.length) return items;
  const cols = [1, 2, 3, 5, 6, 7];
  return items.map((booth, index) => ({
    ...booth,
    row: Math.floor(index / cols.length) + 1,
    col: cols[index % cols.length],
  }));
}

export default function FloorPlan({ booths, exhibitors, initialBoothId = '' }) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(initialBoothId || '');

  useEffect(() => {
    setSelectedId(initialBoothId || '');
  }, [initialBoothId]);

  const halls = useMemo(() => {
    const groups = [];
    booths.forEach((booth) => {
      let group = groups.find((item) => item.name === booth.hall);
      if (!group) {
        group = { name: booth.hall, booths: [] };
        groups.push(group);
      }
      group.booths.push(booth);
    });
    return groups.map((group) => ({ ...group, booths: placeHall(group.booths) }));
  }, [booths]);

  const selected = booths.find((booth) => booth.id === selectedId) || null;
  const exhibitor = selected
    ? findById(exhibitors, selected.exhibitorId)
      || exhibitors.find((item) => item.boothId === selected.id && item.expoId === selected.expoId)
    : null;

  if (!booths.length) {
    return <p className="lede">The floor plan for this expo has not been published.</p>;
  }

  return (
    <div className="floor">
      <p className="floor-note">West entrance · column 4 is the main aisle. Booth codes use the hall prefix.</p>
      <div className="legend" role="group" aria-label="Filter booths by status">
        <button
          type="button"
          aria-pressed={statusFilter === 'all'}
          onClick={() => setStatusFilter('all')}
        >
          All {booths.length}
        </button>
        {BOOTH_STATES.map((state) => {
          const count = booths.filter((booth) => booth.status === state.id).length;
          return (
            <button
              key={state.id}
              type="button"
              aria-pressed={statusFilter === state.id}
              onClick={() => setStatusFilter((current) => (current === state.id ? 'all' : state.id))}
            >
              <span className={`swatch swatch-${state.id}`} />
              {state.label} {count}
            </button>
          );
        })}
      </div>
      <div className="floor-layout">
        <div className="floor-halls">
          {halls.map((hall) => {
            const maxRow = hall.booths.reduce((max, booth) => Math.max(max, booth.row), 1);
            return (
              <section key={hall.name} className="hall-block">
                <h3>{hall.name}</h3>
                <div className="floor-scroll">
                  <div
                    className="hall-grid"
                    style={{ gridTemplateRows: `repeat(${maxRow}, 74px)` }}
                  >
                    <div className="aisle" style={{ gridRow: `1 / span ${maxRow}` }}>Aisle</div>
                    {hall.booths.map((booth) => {
                      const state = BOOTH_STATES.find((item) => item.id === booth.status);
                      const dim = statusFilter !== 'all' && booth.status !== statusFilter;
                      const name = exhibitors.find((item) => item.id === booth.exhibitorId)?.name;
                      return (
                        <button
                          key={booth.id}
                          type="button"
                          className={`booth${selectedId === booth.id ? ' is-selected' : ''}${dim ? ' is-dim' : ''}`}
                          data-status={booth.status}
                          style={{ gridColumn: booth.col, gridRow: booth.row }}
                          aria-pressed={selectedId === booth.id}
                          aria-label={`${booth.id}, ${state?.label || booth.status}${name ? `, ${name}` : ''}`}
                          onClick={() => setSelectedId(booth.id)}
                        >
                          <span>{booth.id}</span>
                          <small>{state?.label}</small>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
        <aside className="floor-detail">
          {selected ? (
            <>
              <p className="kicker">{selected.hall}</p>
              <p className="booth-code">{selected.id}</p>
              <p>
                <span className={`badge badge-${selected.status === 'occupied' ? 'info' : selected.status === 'available' ? 'success' : selected.status === 'reserved' ? 'warning' : 'neutral'}`}>
                  {BOOTH_STATES.find((item) => item.id === selected.status)?.label}
                </span>
              </p>
              <p>{COPY[selected.status]}</p>
              {exhibitor ? (
                <>
                  <h3>{exhibitor.name}</h3>
                  <p className="hint">{exhibitor.category}</p>
                  <Link className="btn btn-primary btn-sm" to={`/exhibitors/${exhibitor.id}`}>
                    View profile
                  </Link>
                </>
              ) : null}
            </>
          ) : (
            <>
              <h3>Select a booth</h3>
              <p>Status is on the tile and in this panel, so the plan is readable without relying on color alone.</p>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

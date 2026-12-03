import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import SessionList from '../components/SessionList';
import useCollection from '../hooks/useCollection';
import useSavedSet from '../hooks/useSavedSet';
import { getExpos, getSessions } from '../api/client';
import { expos as mockExpos, sessions as mockSessions } from '../data';
import { plural } from '../lib/format';

export default function Schedule() {
  const [params, setParams] = useSearchParams();
  const expos = useCollection(getExpos, mockExpos);
  const sessions = useCollection(getSessions, mockSessions);
  const [bookmarked, toggleBookmark] = useSavedSet('eventsphere.bookmarks');
  const [registered, toggleRegistered] = useSavedSet('eventsphere.sessionRegs');
  const [query, setQuery] = useState('');
  const [onlySaved, setOnlySaved] = useState(false);
  const [onlyRegistered, setOnlyRegistered] = useState(false);

  const expoId = params.get('expo') || 'all';

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return sessions.filter((session) => {
      if (expoId !== 'all' && session.expoId !== expoId) return false;
      if (onlySaved && !bookmarked.includes(session.id)) return false;
      if (onlyRegistered && !registered.includes(session.id)) return false;
      if (!needle) return true;
      return [session.title, session.topic, session.speaker, session.speakerTitle, session.location]
        .join(' ')
        .toLowerCase()
        .includes(needle);
    });
  }, [sessions, expoId, query, onlySaved, onlyRegistered, bookmarked, registered]);

  return (
    <div className="page">
      <div className="wrap">
        <PageHeader
          kicker="Events"
          title="Sessions worth the walk."
          lede="Every session has a time slot, a speaker, a topic, and a location. Bookmark the ones you want, and register a seat on this device."
        />
        <div className="toolbar">
          <label className="field grow">
            <span>Search</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Speaker, topic, or room"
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
        <div className="chip-row">
          <button
            type="button"
            className={onlySaved ? 'chip on' : 'chip'}
            aria-pressed={onlySaved}
            onClick={() => setOnlySaved((value) => !value)}
          >
            Bookmarked
          </button>
          <button
            type="button"
            className={onlyRegistered ? 'chip on' : 'chip'}
            aria-pressed={onlyRegistered}
            onClick={() => setOnlyRegistered((value) => !value)}
          >
            Registered
          </button>
        </div>
        <p className="hint" aria-live="polite">{plural(visible.length, 'session')}</p>
        <SessionList
          sessions={visible}
          expos={expos}
          bookmarked={bookmarked}
          registered={registered}
          onBookmark={toggleBookmark}
          onRegister={toggleRegistered}
          emptyTitle="Nothing matches"
          emptyText="Clear the search, or turn off Bookmarked and Registered."
        />
      </div>
    </div>
  );
}

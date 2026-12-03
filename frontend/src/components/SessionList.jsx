import { Link } from 'react-router-dom';
import { Bookmark, MapPin } from 'lucide-react';
import Icon from './Icon';
import EmptyState from './EmptyState';
import { dayKey, formatDay, formatSlot } from '../lib/format';
import { findById } from '../data';

export default function SessionList({
  sessions,
  expos,
  bookmarked,
  registered,
  onBookmark,
  onRegister,
  showExpo = true,
  emptyTitle = 'No sessions on this list',
  emptyText = 'Try another expo or clear the filters.',
}) {
  const sorted = [...sessions].sort((a, b) => String(a.start).localeCompare(String(b.start)));
  const groups = [];

  sorted.forEach((session) => {
    const key = dayKey(session.start) || session.id;
    const last = groups[groups.length - 1];
    if (!last || last.key !== key) {
      groups.push({ key, label: formatDay(session.start), items: [session] });
    } else {
      last.items.push(session);
    }
  });

  if (!groups.length) {
    return <EmptyState title={emptyTitle} text={emptyText} />;
  }

  return (
    <div className="day-groups">
      {groups.map((group) => (
        <section key={group.key} className="day-group">
          <h3 className="day-label">{group.label}</h3>
          <div className="stack">
            {group.items.map((session) => {
              const expo = findById(expos, session.expoId);
              const saved = bookmarked.includes(session.id);
              const joined = registered.includes(session.id);
              return (
                <article key={session.id} className="card session">
                  <div className="session-time">
                    <time dateTime={session.start}>{formatSlot(session.start, session.end)}</time>
                    <span>{session.location}</span>
                  </div>
                  <div className="session-main">
                    {session.topic ? <span className="badge badge-neutral">{session.topic}</span> : null}
                    <h3>{session.title}</h3>
                    <p>
                      {session.speaker}
                      {session.speakerTitle ? ` · ${session.speakerTitle}` : ''}
                    </p>
                    {showExpo && expo ? (
                      <p className="meta-line">
                        <Icon icon={MapPin} size={16} />
                        <Link to={`/expos/${expo.id}`}>{expo.title}</Link>
                      </p>
                    ) : null}
                  </div>
                  <div className="session-actions">
                    <button
                      type="button"
                      className="icon-btn"
                      aria-pressed={saved}
                      aria-label={saved ? `Remove bookmark for ${session.title}` : `Bookmark ${session.title}`}
                      onClick={() => onBookmark(session.id)}
                    >
                      <Icon icon={Bookmark} />
                    </button>
                    <button
                      type="button"
                      className={joined ? 'btn btn-soft btn-sm' : 'btn btn-primary btn-sm'}
                      aria-pressed={joined}
                      onClick={() => onRegister(session.id)}
                    >
                      {joined ? 'Registered' : 'Register'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

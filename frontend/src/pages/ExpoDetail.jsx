import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Calendar, MapPin } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import SessionList from '../components/SessionList';
import FloorPlan from '../components/FloorPlan';
import Notice from '../components/Notice';
import Icon from '../components/Icon';
import useCollection from '../hooks/useCollection';
import useSavedSet from '../hooks/useSavedSet';
import { getBooths, getExhibitors, getExpos, getSessions } from '../api/client';
import { booths as mockBooths, exhibitors as mockExhibitors, expos as mockExpos, findById, sessions as mockSessions } from '../data';
import { formatDateRange, plural } from '../lib/format';

export default function ExpoDetail() {
  const { expoId } = useParams();
  const [searchParams] = useSearchParams();
  const expos = useCollection(getExpos, mockExpos);
  const sessions = useCollection(getSessions, mockSessions);
  const exhibitors = useCollection(getExhibitors, mockExhibitors);
  const boothList = useCollection(getBooths, mockBooths);
  const [bookmarked, toggleBookmark] = useSavedSet('eventsphere.bookmarks');
  const [registered, toggleRegistered] = useSavedSet('eventsphere.sessionRegs');
  const [expoRegs, toggleExpo] = useSavedSet('eventsphere.expoRegs');

  const expo = findById(expos, expoId);

  if (!expo) {
    return (
      <div className="page">
        <div className="wrap">
          <PageHeader
            kicker="Expos"
            title="This expo is not listed."
            lede="It may have been renamed, or the link is missing an id."
          />
          <Link className="btn btn-primary" to="/expos">Back to expos</Link>
        </div>
      </div>
    );
  }

  const expoSessions = sessions.filter((session) => session.expoId === expo.id);
  const expoExhibitors = exhibitors.filter((exhibitor) => exhibitor.expoId === expo.id);
  const expoBooths = boothList.filter((booth) => booth.expoId === expo.id);
  const joined = expoRegs.includes(expo.id);
  const place = [expo.city, expo.location].filter(Boolean).join(' · ');

  return (
    <div className="page">
      <div className="wrap">
        <PageHeader id="overview" kicker={expo.city || 'Expo'} title={expo.title} lede={expo.description}>
          <p className="theme-line">
            <span className="accent-text">Theme</span>
            {expo.theme}
          </p>
          <div className="meta-row">
            <p className="meta-line">
              <Icon icon={Calendar} size={16} />
              {formatDateRange(expo.startDate, expo.endDate)}
            </p>
            <p className="meta-line">
              <Icon icon={MapPin} size={16} />
              {place}
            </p>
          </div>
          <div className="hero-actions">
            <button
              type="button"
              className={joined ? 'btn btn-soft' : 'btn btn-primary'}
              aria-pressed={joined}
              onClick={() => toggleExpo(expo.id)}
            >
              {joined ? 'Registered for this expo' : 'Register for this expo'}
            </button>
            <a className="btn btn-ghost" href="#floor">Floor plan</a>
          </div>
          {joined ? <Notice tone="success">Saved on this device. You’ll see it here when you come back in this browser.</Notice> : null}
        </PageHeader>

        <nav className="subnav" aria-label="On this expo">
          <a href="#overview">Overview</a>
          <a href="#sessions">Schedule</a>
          <a href="#exhibitors">Exhibitors</a>
          <a href="#floor">Floor plan</a>
        </nav>

        <section id="sessions" className="anchor block">
          <div className="section-head">
            <div>
              <p className="kicker">Schedule</p>
              <h2>{plural(expoSessions.length, 'session')}</h2>
            </div>
            <Link className="link" to={`/schedule?expo=${expo.id}`}>Open in the full schedule</Link>
          </div>
          <SessionList
            sessions={expoSessions}
            expos={expos}
            bookmarked={bookmarked}
            registered={registered}
            onBookmark={toggleBookmark}
            onRegister={toggleRegistered}
            showExpo={false}
            emptyTitle="No sessions published"
            emptyText="The organizer has not added talks for this expo yet."
          />
        </section>

        <section id="exhibitors" className="anchor block">
          <div className="section-head">
            <div>
              <p className="kicker">Directory</p>
              <h2>{plural(expoExhibitors.length, 'exhibitor')}</h2>
            </div>
            <Link className="link" to={`/exhibitors?expo=${expo.id}`}>Filter the full directory</Link>
          </div>
          {expoExhibitors.length ? (
            <div className="card-grid">
              {expoExhibitors.map((exhibitor) => (
                <Link key={exhibitor.id} to={`/exhibitors/${exhibitor.id}`} className="card card-link">
                  <span className="badge badge-neutral">{exhibitor.category}</span>
                  <h3>{exhibitor.name}</h3>
                  <p className="card-copy">{exhibitor.tagline}</p>
                  <p className="mono booth-inline">Booth {exhibitor.boothId}</p>
                </Link>
              ))}
            </div>
          ) : (
            <p className="lede">No public exhibitors for this expo yet.</p>
          )}
        </section>

        <section id="floor" className="anchor block">
          <div className="section-head">
            <div>
              <p className="kicker">Floor plan</p>
              <h2>Booths by status</h2>
            </div>
          </div>
          <FloorPlan
            key={expo.id}
            booths={expoBooths}
            exhibitors={exhibitors}
            initialBoothId={searchParams.get('booth') || ''}
          />
        </section>
      </div>
    </div>
  );
}

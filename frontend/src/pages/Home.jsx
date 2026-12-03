import { Link } from 'react-router-dom';
import { ArrowRight, Building2, LayoutGrid, Users } from 'lucide-react';
import Icon from '../components/Icon';
import OrbitArt from '../components/OrbitArt';
import ExpoCard from '../components/ExpoCard';
import SessionList from '../components/SessionList';
import useTitle from '../lib/useTitle';
import useCollection from '../hooks/useCollection';
import useSavedSet from '../hooks/useSavedSet';
import { getBooths, getExhibitors, getExpos, getSessions } from '../api/client';
import { booths as mockBooths, exhibitors as mockExhibitors, expos as mockExpos, sessions as mockSessions } from '../data';

const ROLES = [
  {
    title: 'Organizers',
    icon: Building2,
    text: 'Publish the expo, the halls, and the session grid so the floor is not a PDF in someone’s inbox.',
  },
  {
    title: 'Exhibitors',
    icon: LayoutGrid,
    text: 'Hold a booth, list the products on it, and take messages from people who already know the stand number.',
  },
  {
    title: 'Attendees',
    icon: Users,
    text: 'Search the directory, read a profile, bookmark a session, and register before you walk over.',
  },
];

const STEPS = [
  { n: '01', title: 'Pick an expo', text: 'Date, city, theme, and the halls on the plan.' },
  { n: '02', title: 'Read the floor', text: 'Available, reserved, occupied, or in maintenance — before you walk.' },
  { n: '03', title: 'Keep the sessions', text: 'Bookmark a talk and register a seat on this device.' },
];

export default function Home() {
  useTitle('');
  const expos = useCollection(getExpos, mockExpos);
  const exhibitors = useCollection(getExhibitors, mockExhibitors);
  const sessions = useCollection(getSessions, mockSessions);
  const boothList = useCollection(getBooths, mockBooths);
  const [bookmarked, toggleBookmark] = useSavedSet('eventsphere.bookmarks');
  const [registered, toggleRegistered] = useSavedSet('eventsphere.sessionRegs');

  const cities = new Set(expos.map((expo) => expo.city).filter(Boolean));
  const featured = [...expos]
    .filter((expo) => expo.status !== 'past')
    .sort((a, b) => String(a.startDate).localeCompare(String(b.startDate)));
  const shownExpos = (featured.length ? featured : expos).slice(0, 3);
  const upcomingSessions = [...sessions]
    .sort((a, b) => String(a.start).localeCompare(String(b.start)))
    .slice(0, 3);

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <div className="coral-bar" aria-hidden="true" />
            <p className="kicker">Expo and trade show desk</p>
            <h1>
              Every booth.
              <br />
              Every visitor.
              <br />
              One sphere.
            </h1>
            <p className="lede">
              EventSphere is how organizers, exhibitors, and attendees share one floor plan, one schedule, and one place to meet.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-primary" to="/expos">
                Browse expos
                <Icon icon={ArrowRight} />
              </Link>
              <Link className="btn btn-ghost" to="/schedule">See the schedule</Link>
            </div>
          </div>
          <OrbitArt />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="stat-row">
            <div className="stat"><strong>{expos.length}</strong><span>Expos</span></div>
            <div className="stat"><strong>{exhibitors.length}</strong><span>Exhibitors</span></div>
            <div className="stat"><strong>{sessions.length}</strong><span>Sessions</span></div>
            <div className="stat"><strong>{cities.size}</strong><span>Cities</span></div>
          </div>
        </div>
      </section>

      <section className="section section-tight">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker">Calendar</p>
              <h2>Expos on the books</h2>
            </div>
            <Link className="link" to="/expos">All expos</Link>
          </div>
          <div className="card-grid">
            {shownExpos.map((expo) => <ExpoCard key={expo.id} expo={expo} />)}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker">Who it’s for</p>
              <h2>Three desks, one floor</h2>
            </div>
          </div>
          <div className="card-grid">
            {ROLES.map((role) => (
              <article key={role.title} className="card role-card">
                <Icon icon={role.icon} size={22} />
                <h3>{role.title}</h3>
                <p>{role.text}</p>
              </article>
            ))}
          </div>
          <ol className="steps">
            {STEPS.map((step) => (
              <li key={step.n}>
                <span className="step-no">{step.n}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
          <p className="hint hall-count">{boothList.length} booths published across the current expos.</p>
        </div>
      </section>

      <section className="section section-tight">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker">Schedule</p>
              <h2>Next on the clock</h2>
            </div>
            <Link className="link" to="/schedule">Full schedule</Link>
          </div>
          <SessionList
            sessions={upcomingSessions}
            expos={expos}
            bookmarked={bookmarked}
            registered={registered}
            onBookmark={toggleBookmark}
            onRegister={toggleRegistered}
          />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="cta-band">
            <div>
              <h2>Something off on the plan?</h2>
              <p>Tell the desk. Feedback and support use one form.</p>
            </div>
            <Link className="btn btn-primary" to="/contact#feedback">Write to the desk</Link>
          </div>
        </div>
      </section>
    </>
  );
}

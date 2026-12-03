import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';

export default function About() {
  return (
    <div className="page">
      <div className="wrap">
        <PageHeader
          kicker="About"
          title="The floor, in one sphere."
          lede="EventSphere is an Aptech eProject for expo and trade show operations. It gives organizers, exhibitors, and attendees the same picture of the halls."
        />
        <div className="split about-grid">
          <div className="stack prose">
            <p>
              A show falls apart when the schedule, the booth map, and the exhibitor list live in three files. EventSphere keeps those on one public site: the expo, the sessions in it, the people on the stands, and a way to tell the desk when something is wrong.
            </p>
            <p>
              Attendees can read an expo, filter exhibitors by category or product, open a profile, and jump to that booth on the floor plan. Sessions carry a time, a speaker, a topic, and a room. Bookmarking and registration stay on this device until an account service is connected.
            </p>
            <p>
              Organizers still own the data. When the service is connected, these pages read expos, exhibitors, sessions, and booths from it. The public site keeps a full calendar on screen either way.
            </p>
          </div>
          <aside className="card fact-card">
            <p className="kicker">On the record</p>
            <dl className="fact-list">
              <div>
                <dt>Project</dt>
                <dd>Aptech eProject</dd>
              </div>
              <div>
                <dt>Roles</dt>
                <dd>Admin and organizer, exhibitor, attendee</dd>
              </div>
              <div>
                <dt>Public desk</dt>
                <dd>Expos, schedule, directory, floor plans, feedback</dd>
              </div>
            </dl>
          </aside>
        </div>

        <h2 className="block-title">What each role walks in to do</h2>
        <div className="card-grid">
          <article className="card role-card">
            <h3>Organizer</h3>
            <p>Set the expo’s title, dates, location, description, and theme. Publish halls, booth status, and the session grid.</p>
          </article>
          <article className="card role-card">
            <h3>Exhibitor</h3>
            <p>Appear in the directory with products, a category, and a booth. Answer people who write from the profile.</p>
          </article>
          <article className="card role-card">
            <h3>Attendee</h3>
            <p>Search the floor, open a profile, bookmark a session, and register for the talks worth crossing the aisle for.</p>
          </article>
        </div>

        <div className="cta-band about-cta">
          <div>
            <h2>See it on a real plan</h2>
            <p>Horizon Commerce Forum has two halls, a full aisle, and every booth state.</p>
          </div>
          <Link className="btn btn-primary" to="/expos/horizon-2027#floor">Open the floor</Link>
        </div>
      </div>
    </div>
  );
}

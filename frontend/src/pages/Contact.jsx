import { Clock, Mail, MapPin } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import FeedbackForm from '../components/FeedbackForm';
import Icon from '../components/Icon';

export default function Contact() {
  return (
    <div className="page">
      <div className="wrap">
        <PageHeader
          kicker="Contact"
          title="Talk to the desk."
          lede="Use the form for support, a correction on the plan, or a note about a stand. The message posts to the feedback service when it is available."
        />
        <div className="split">
          <div className="stack">
            <article className="card info-card">
              <Icon icon={MapPin} />
              <h2>EventSphere desk</h2>
              <p>Aptech project room. Public pages only — accounts are separate from this form.</p>
            </article>
            <article className="card info-card">
              <Icon icon={Clock} />
              <h2>Hours</h2>
              <p className="mono">09:00–17:00</p>
              <p>Monday to Friday.</p>
            </article>
            <article className="card info-card">
              <Icon icon={Mail} />
              <h2>Email</h2>
              <p><a className="link" href="mailto:desk@eventsphere.example">desk@eventsphere.example</a></p>
              <p>We reply to the address you type in the form.</p>
            </article>
          </div>
          <FeedbackForm />
        </div>
      </div>
    </div>
  );
}

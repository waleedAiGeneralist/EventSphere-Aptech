import { Link } from 'react-router-dom';
import { Calendar, MapPin } from 'lucide-react';
import Icon from './Icon';
import { formatDateRange } from '../lib/format';

const STATUS = {
  upcoming: { label: 'Upcoming', tone: 'info' },
  live: { label: 'Live now', tone: 'success' },
  past: { label: 'Past', tone: 'neutral' },
};

export default function ExpoCard({ expo }) {
  const status = STATUS[expo.status] || STATUS.upcoming;
  const place = [expo.city, expo.location].filter(Boolean).join(' · ');

  return (
    <Link to={`/expos/${expo.id}`} className="card card-link expo-card">
      <span className={`badge badge-${status.tone}`}>{status.label}</span>
      <h3>{expo.title}</h3>
      <p className="theme-line">
        <span className="accent-text">Theme</span>
        {expo.theme}
      </p>
      <p className="meta-line">
        <Icon icon={Calendar} size={16} />
        {formatDateRange(expo.startDate, expo.endDate)}
      </p>
      <p className="meta-line">
        <Icon icon={MapPin} size={16} />
        {place}
      </p>
      <p className="card-copy">{expo.description}</p>
    </Link>
  );
}

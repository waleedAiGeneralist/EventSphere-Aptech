import { Link } from 'react-router-dom';

export default function Logo() {
  return (
    <Link to="/" className="brand" aria-label="EventSphere home">
      <svg className="brand-mark" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.75" />
        <g transform="rotate(-28 24 24)">
          <ellipse cx="24" cy="24" rx="18" ry="7" fill="none" stroke="#FF6B4A" strokeWidth="1.75" />
          <circle cx="42" cy="24" r="2.3" fill="#FF6B4A" />
        </g>
      </svg>
      <span className="brand-name">EventSphere</span>
    </Link>
  );
}

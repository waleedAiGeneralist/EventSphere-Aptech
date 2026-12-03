import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <Logo />
            <div className="coral-bar" aria-hidden="true" />
            <p>Every booth. Every visitor. One sphere.</p>
          </div>
          <div>
            <p className="footer-label">Visit</p>
            <div className="footer-links">
              <Link to="/expos">Expos</Link>
              <Link to="/schedule">Schedule</Link>
              <Link to="/exhibitors">Exhibitors</Link>
            </div>
          </div>
          <div>
            <p className="footer-label">Project</p>
            <div className="footer-links">
              <Link to="/about">About</Link>
              <Link to="/contact">Contact</Link>
              <Link to="/contact#feedback">Feedback</Link>
            </div>
          </div>
          <div>
            <p className="footer-label">Account</p>
            <div className="footer-links">
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </div>
          </div>
        </div>
        <div className="footer-base">
          <span>© {new Date().getFullYear()} EventSphere · Aptech eProject</span>
          <span>Organizers, exhibitors, and attendees on one floor.</span>
        </div>
      </div>
    </footer>
  );
}

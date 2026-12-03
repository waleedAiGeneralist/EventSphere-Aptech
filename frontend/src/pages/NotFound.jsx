import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import Logo from '../components/Logo';

export default function NotFound() {
  return (
    <div className="page">
      <div className="wrap missing">
        <Logo />
        <p className="miss-code">404</p>
        <PageHeader
          title="That page is off the floor plan."
          lede="The link may be old, or the page was never on this site."
        />
        <div className="hero-actions">
          <Link className="btn btn-primary" to="/">Back home</Link>
          <Link className="btn btn-ghost" to="/expos">Browse expos</Link>
        </div>
      </div>
    </div>
  );
}

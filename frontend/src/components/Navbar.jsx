import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LogIn, Menu, Moon, Sun, UserPlus, X } from 'lucide-react';
import Logo from './Logo';
import Icon from './Icon';
import { useTheme } from '../context/ThemeContext';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/expos', label: 'Expos' },
  { to: '/schedule', label: 'Schedule' },
  { to: '/exhibitors', label: 'Exhibitors' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const dark = theme === 'dark';
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <Icon icon={dark ? Sun : Moon} />
    </button>
  );
}

function Links({ onNavigate }) {
  return LINKS.map((link) => (
    <NavLink
      key={link.to}
      to={link.to}
      end={link.end}
      className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
      onClick={onNavigate}
    >
      {link.label}
    </NavLink>
  ));
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 1080) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <header className="nav">
      <div className="wrap nav-bar">
        <Logo />
        <nav className="nav-links" aria-label="Primary">
          <Links />
        </nav>
        <div className="nav-actions">
          <ThemeToggle />
          <div className="nav-auth">
            <NavLink className="btn btn-ghost btn-sm" to="/login">
              <Icon icon={LogIn} />
              Login
            </NavLink>
            <NavLink className="btn btn-primary btn-sm" to="/register">
              <Icon icon={UserPlus} />
              Register
            </NavLink>
          </div>
          <button
            type="button"
            className="nav-burger"
            aria-expanded={open}
            aria-controls="nav-drawer"
            onClick={() => setOpen((value) => !value)}
          >
            <Icon icon={open ? X : Menu} />
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          </button>
        </div>
      </div>
      {open ? (
        <div id="nav-drawer" className="nav-drawer">
          <nav aria-label="Mobile">
            <Links onNavigate={() => setOpen(false)} />
          </nav>
          <NavLink className="btn btn-ghost" to="/login" onClick={() => setOpen(false)}>Login</NavLink>
          <NavLink className="btn btn-primary" to="/register" onClick={() => setOpen(false)}>Register</NavLink>
        </div>
      ) : null}
    </header>
  );
}

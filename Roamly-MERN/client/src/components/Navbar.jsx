import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Compass, Heart, Menu, Plus, UserCircle } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    setOpen(false);
    navigate('/');
  }

  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Link className="brand" to="/"><span className="brand-mark"><Compass size={19} /></span><span>roamly</span></Link>
        <nav className="desktop-nav">
          <NavLink to="/">Explore stays</NavLink>
          {user && <NavLink to="/saved">Saved stays</NavLink>}
          {user && <NavLink to="/trips">My trips</NavLink>}
          {user && <NavLink to="/host">Host dashboard</NavLink>}
        </nav>
        <div className="nav-actions">
          {user ? <>
            <Link to="/host/new" className="host-link"><Plus size={16} /> List your place</Link>
            <button className="avatar-button" onClick={() => setOpen((value) => !value)} aria-label="Open account menu"><UserCircle size={20} /><span>{user.name.split(' ')[0]}</span><Menu size={15} /></button>
            {open && <div className="account-menu">
              <div className="account-name">Signed in as<br /><strong>{user.email}</strong></div>
              <Link to="/host" onClick={() => setOpen(false)}>Host dashboard</Link>
              <Link to="/saved" onClick={() => setOpen(false)}><Heart size={15} /> Saved stays</Link>
              <button onClick={handleLogout}>Log out</button>
            </div>}
          </> : <>
            <Link className="host-link" to="/login">Log in</Link>
            <Link className="button button-dark button-small" to="/register">Sign up</Link>
          </>}
        </div>
      </div>
    </header>
  );
}

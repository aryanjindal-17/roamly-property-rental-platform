import { Heart, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api';
import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';

export default function ListingCard({ listing, onSaved }) {
  const { user, updateUser } = useAuth();
  const [saved, setSaved] = useState(Boolean(user?.favorites?.some((id) => String(id) === listing._id)));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setSaved(Boolean(user?.favorites?.some((id) => String(id) === listing._id)));
  }, [user?.favorites, listing._id]);

  async function toggleSaved(event) {
    event.preventDefault();
    event.stopPropagation();
    if (!user) { setError('Log in to save a stay.'); return; }
    try {
      setBusy(true);
      const response = await api.post(`/listings/${listing._id}/favorite`);
      setSaved(response.data.saved);
      if (user) {
        const current = (user.favorites || []).map(String);
        const next = response.data.saved
          ? [...new Set([...current, listing._id])]
          : current.filter((id) => id !== listing._id);
        updateUser({ ...user, favorites: next });
      }
      onSaved?.(listing._id, response.data.saved);
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setBusy(false); }
  }

  return (
    <article className="listing-card">
      <Link to={`/stays/${listing._id}`} className="listing-image-wrap">
        {listing.images?.[0] ? <img src={listing.images[0]} alt={listing.title} className="listing-image" /> : <div className="image-placeholder"><MapPin size={30} /></div>}
      </Link>
      <button className={`save-button ${saved ? 'is-saved' : ''}`} onClick={toggleSaved} disabled={busy} aria-label={saved ? 'Remove saved stay' : 'Save stay'}><Heart size={18} fill={saved ? 'currentColor' : 'none'} /></button>
      <div className="listing-card-body">
        <div className="listing-location"><MapPin size={13} /> {listing.city}, {listing.country}</div>
        <Link to={`/stays/${listing._id}`} className="listing-title">{listing.title}</Link>
        <div className="listing-meta">{listing.propertyType} · Up to {listing.maxGuests} guests</div>
        <div className="listing-price"><strong>₹{Number(listing.pricePerNight).toLocaleString('en-IN')}</strong> <span>/ night</span></div>
        {error && <small className="inline-error">{error}</small>}
      </div>
    </article>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BedDouble, Bath, Users, MapPin, Heart, CalendarDays, ShieldCheck, Sparkles } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api';
import { useAuth } from '../context/AuthContext';
import Notice from '../components/Notice';

const money = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;
const localToday = () => { const now = new Date(); return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

export default function ListingDetails() {
  const { id } = useParams();
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const isHost = user && listing && String(listing.host?._id) === String(user.id);

  useEffect(() => {
    api.get(`/listings/${id}`).then(({ data }) => {
      setListing(data.listing);
      setGuests(1);
    }).catch((err) => setError(getErrorMessage(err))).finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (user && listing) setSaved(user.favorites?.some((fav) => String(fav) === listing._id) || false);
  }, [user, listing]);

  const estimate = useMemo(() => {
    if (!checkIn || !checkOut) return null;
    const start = new Date(`${checkIn}T00:00:00`);
    const end = new Date(`${checkOut}T00:00:00`);
    const nights = Math.round((end - start) / 86400000);
    if (!Number.isFinite(nights) || nights <= 0 || !listing) return null;
    const subtotal = nights * listing.pricePerNight;
    const cleaning = listing.cleaningFee || 0;
    const service = Math.round((subtotal + cleaning) * 0.08);
    return { nights, subtotal, cleaning, service, total: subtotal + cleaning + service };
  }, [checkIn, checkOut, listing]);

  async function toggleSave() {
    if (!user) return navigate('/login');
    try { const { data } = await api.post(`/listings/${id}/favorite`); setSaved(data.saved);
      const current = (user.favorites || []).map(String);
      const next = data.saved ? [...new Set([...current, id])] : current.filter((item) => item !== id);
      updateUser({ ...user, favorites: next }); }
    catch (err) { setError(getErrorMessage(err)); }
  }

  async function book(event) {
    event.preventDefault();
    if (!user) return navigate('/login');
    if (!checkIn || !checkOut) return setError('Choose both dates before sending a booking request.');
    try {
      setBusy(true); setError('');
      const { data } = await api.post('/bookings', { listingId: id, checkIn, checkOut, guests: Number(guests) });
      navigate('/trips', { state: { message: data.message } });
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setBusy(false); }
  }

  async function removeListing() {
    if (!window.confirm('Delete this property? This cannot be undone.')) return;
    try { await api.delete(`/listings/${id}`); navigate('/host'); }
    catch (err) { setError(getErrorMessage(err)); }
  }

  if (loading) return <main className="container page-loader">Loading this stay…</main>;
  if (!listing) return <main className="container form-page"><Notice>{error || 'Property not found.'}</Notice><Link to="/" className="button button-dark">Back to explore</Link></main>;

  return <main className="container detail-page">
    <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to stays</Link>
    <div className="detail-heading"><div><div className="eyebrow muted-eyebrow">{listing.propertyType.toUpperCase()}</div><h1>{listing.title}</h1><p><MapPin size={15} /> {listing.city}, {listing.country}</p></div><button className={`save-detail ${saved ? 'is-saved' : ''}`} onClick={toggleSave}><Heart size={17} fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Saved' : 'Save stay'}</button></div>
    <div className={`detail-gallery ${listing.images.length === 1 ? 'single-image' : ''}`}>
      {listing.images.slice(0, 5).map((image, index) => <img key={image} src={image} alt={`${listing.title} photo ${index + 1}`} />)}
    </div>
    <div className="detail-layout">
      <div className="detail-main">
        <div className="host-intro"><div><div className="eyebrow muted-eyebrow">HOSTED BY</div><h2>{listing.host?.name || 'Roamly host'}</h2></div><div className="host-avatar">{(listing.host?.name || 'H').slice(0, 1).toUpperCase()}</div></div>
        <div className="detail-facts"><span><Users size={17}/> Up to {listing.maxGuests} guests</span><span><BedDouble size={17}/> {listing.bedrooms} bedrooms</span><span><Bath size={17}/> {listing.bathrooms} bathrooms</span></div>
        <section className="detail-section"><h2>About this place</h2><p className="description-text">{listing.description}</p></section>
        <section className="detail-section"><h2>What this place offers</h2><div className="amenities-grid">{(listing.amenities || []).map((amenity) => <span key={amenity}><ShieldCheck size={16}/>{amenity}</span>)}</div></section>
        {isHost && <div className="host-tools"><Link className="button button-outline" to={`/host/listings/${listing._id}/edit`}>Edit property</Link><button className="button button-danger" onClick={removeListing}>Delete property</button></div>}
      </div>
      {!isHost && <aside className="booking-card"><div className="booking-price"><strong>{money(listing.pricePerNight)}</strong><span> / night</span></div><div className="booking-tag"><Sparkles size={14}/> Clear cost breakdown before you request</div><form onSubmit={book} className="booking-form"><div className="date-fields"><label><span>CHECK-IN</span><input type="date" required min={localToday()} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} /></label><label><span>CHECK-OUT</span><input type="date" required min={checkIn || localToday()} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} /></label></div><label>Guests<select value={guests} onChange={(e) => setGuests(e.target.value)}>{Array.from({ length: listing.maxGuests }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1} {i === 0 ? 'guest' : 'guests'}</option>)}</select></label>
        {estimate && <div className="cost-breakdown"><div><span>{money(listing.pricePerNight)} × {estimate.nights} nights</span><strong>{money(estimate.subtotal)}</strong></div><div><span>Cleaning fee</span><strong>{money(estimate.cleaning)}</strong></div><div><span>Service fee (8%)</span><strong>{money(estimate.service)}</strong></div><div className="cost-total"><span>Estimated total</span><strong>{money(estimate.total)}</strong></div></div>}
        <Notice>{error}</Notice><button className="button button-dark button-full" disabled={busy}>{busy ? 'Sending request…' : 'Request to book'} <ArrowLeft className="button-arrow" size={16}/></button><small className="booking-footnote">No payment is collected in this demo. The host must confirm your request.</small></form></aside>}
    </div>
  </main>;
}

import { useEffect, useState } from 'react';
import { CalendarDays, MapPin } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import api, { getErrorMessage } from '../api';
import Notice from '../components/Notice';

const money = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;
const date = (value) => new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export default function Trips() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(useLocation().state?.message || '');
  async function load() {
    try { const { data } = await api.get('/bookings/mine'); setBookings(data.bookings); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function cancel(id) {
    try { await api.patch(`/bookings/${id}/status`, { status: 'cancelled' }); setMessage('Booking cancelled.'); await load(); }
    catch (err) { setError(getErrorMessage(err)); }
  }
  return <main className="container dashboard-page"><div className="page-title-row"><div><div className="eyebrow muted-eyebrow">YOUR TRAVEL PLANS</div><h1>My trips</h1><p>Keep an eye on requests and confirmed stays.</p></div><div className="page-title-icon"><CalendarDays size={22}/></div></div><Notice type="success">{message}</Notice><Notice>{error}</Notice>{loading ? <div className="page-loader">Loading your trips…</div> : bookings.length ? <div className="booking-list">{bookings.map((booking) => <article className="booking-row" key={booking._id}><img src={booking.listing?.images?.[0]} alt={booking.listing?.title}/><div className="booking-row-main"><h3>{booking.listing?.title || 'Property'}</h3><p><MapPin size={14}/> {booking.listing?.city}, {booking.listing?.country}</p><p>{date(booking.checkIn)} – {date(booking.checkOut)} · {booking.guests} guests · {booking.nights} nights</p><small>Host: {booking.host?.name || 'Host'}</small></div><div className="booking-row-side"><span className={`status-pill status-${booking.status}`}>{booking.status}</span><strong>{money(booking.total)}</strong>{['pending', 'confirmed'].includes(booking.status) && <button className="text-button danger-text" onClick={() => cancel(booking._id)}>Cancel request</button>}</div></article>)}</div> : <div className="empty-state"><div className="empty-icon"><CalendarDays/></div><h3>No trips planned yet</h3><p>When you send a booking request, you’ll find its status here.</p></div>}</main>;
}

import { useEffect, useState } from 'react';
import { ArrowUpRight, Home as HomeIcon, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api';
import Notice from '../components/Notice';

const money = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;

export default function HostDashboard() {
  const [listings, setListings] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  async function load() {
    try {
      const [listingResponse, bookingResponse] = await Promise.all([api.get('/listings/mine'), api.get('/bookings/host')]);
      setListings(listingResponse.data.listings); setBookings(bookingResponse.data.bookings);
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function updateStatus(id, status) {
    try { await api.patch(`/bookings/${id}/status`, { status }); setMessage(`Request ${status}.`); await load(); }
    catch (err) { setError(getErrorMessage(err)); }
  }
  return <main className="container dashboard-page"><div className="page-title-row"><div><div className="eyebrow muted-eyebrow">YOUR SPACE, YOUR WAY</div><h1>Host dashboard</h1><p>Manage your listings and booking requests.</p></div><Link to="/host/new" className="button button-dark"><Plus size={17}/> Add a stay</Link></div><Notice>{error}</Notice><Notice type="success">{message}</Notice>
    {loading ? <div className="page-loader">Loading your host space…</div> : <>
      <section className="dashboard-section"><div className="section-heading compact-heading"><div><h2>Your listings</h2><p>{listings.length} {listings.length === 1 ? 'place' : 'places'} shared with Roamly travellers.</p></div></div>{listings.length ? <div className="host-listings">{listings.map((listing) => <article className="host-listing" key={listing._id}><img src={listing.images?.[0]} alt={listing.title}/><div><h3>{listing.title}</h3><p>{listing.city}, {listing.country} · {money(listing.pricePerNight)} / night</p></div><Link to={`/stays/${listing._id}`} aria-label="View listing"><ArrowUpRight size={18}/></Link></article>)}</div> : <div className="empty-inline"><HomeIcon size={22}/><span>You haven't listed a place yet.</span><Link to="/host/new">Create your first listing</Link></div>}</section>
      <section className="dashboard-section"><div className="section-heading compact-heading"><div><h2>Booking requests</h2><p>Guests’ requests for your properties.</p></div></div>{bookings.length ? <div className="booking-list">{bookings.map((booking) => <article className="booking-row" key={booking._id}><img src={booking.listing?.images?.[0]} alt={booking.listing?.title}/><div className="booking-row-main"><h3>{booking.listing?.title}</h3><p>Guest: {booking.guest?.name} ({booking.guest?.email})</p><p>{new Date(booking.checkIn).toLocaleDateString()} – {new Date(booking.checkOut).toLocaleDateString()} · {booking.guests} guests</p></div><div className="booking-row-side"><span className={`status-pill status-${booking.status}`}>{booking.status}</span><strong>{money(booking.total)}</strong>{booking.status === 'pending' && <div className="inline-actions"><button className="text-button success-text" onClick={() => updateStatus(booking._id, 'confirmed')}>Confirm</button><button className="text-button danger-text" onClick={() => updateStatus(booking._id, 'declined')}>Decline</button></div>}</div></article>)}</div> : <div className="empty-inline">No booking requests yet. They will appear here when a guest requests a stay.</div>}</section>
    </>}
  </main>;
}

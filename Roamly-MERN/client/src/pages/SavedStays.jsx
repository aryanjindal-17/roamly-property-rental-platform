import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import api, { getErrorMessage } from '../api';
import ListingCard from '../components/ListingCard';
import Notice from '../components/Notice';

export default function SavedStays() {
  const [listings, setListings] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/listings/saved').then(({ data }) => setListings(data.listings)).catch((err) => setError(getErrorMessage(err))).finally(() => setLoading(false)); }, []);
  return <main className="container dashboard-page"><div className="page-title-row"><div><div className="eyebrow muted-eyebrow">YOUR LITTLE SHORTLIST</div><h1>Saved stays</h1><p>Places you want to come back to.</p></div><div className="page-title-icon"><Heart size={22}/></div></div><Notice>{error}</Notice>{loading ? <div className="page-loader">Loading saved stays…</div> : listings.length ? <div className="listing-grid">{listings.map((listing) => <ListingCard key={listing._id} listing={listing} onSaved={(id, saved) => { if (!saved) setListings((current) => current.filter((item) => item._id !== id)); }} />)}</div> : <div className="empty-state"><div className="empty-icon"><Heart/></div><h3>Your shortlist is empty</h3><p>Save a place you like and it will appear here.</p></div>}</main>;
}

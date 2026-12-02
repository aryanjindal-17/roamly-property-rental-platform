import { useEffect, useState } from 'react';
import { ArrowRight, Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api';
import ListingCard from '../components/ListingCard';
import Notice from '../components/Notice';

const TYPES = ['All stays', 'Apartment', 'House', 'Cabin', 'Villa', 'Guesthouse', 'Unique stay'];

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    location: searchParams.get('location') || '',
    guests: searchParams.get('guests') || '',
    type: searchParams.get('type') || 'All stays',
    maxPrice: searchParams.get('maxPrice') || '',
    sort: searchParams.get('sort') || 'newest'
  });

  async function loadListings(nextFilters = filters) {
    try {
      setLoading(true); setError('');
      const params = {};
      Object.entries(nextFilters).forEach(([key, value]) => {
        if (value && value !== 'All stays' && value !== 'newest') params[key] = value;
      });
      const response = await api.get('/listings', { params });
      setListings(response.data.listings);
      setSearchParams(params, { replace: true });
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setLoading(false); }
  }

  useEffect(() => { loadListings(filters); }, []); // Initial page load.

  function changeFilter(key, value) { setFilters((current) => ({ ...current, [key]: value })); }

  return (
    <>
      <section className="hero">
        <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
        <div className="hero-content">
          <div className="eyebrow"><Sparkles size={14} /> STAYS THAT FIT YOUR KIND OF TRIP</div>
          <h1>Find a place<br /><em>to feel elsewhere.</em></h1>
          <p>Small cabins, city hideaways and memorable homes. Find a stay that fits the way you travel.</p>
          <div className="hero-note"><span className="note-dot" /> Explore independently hosted stays</div>
        </div>
        <div className="hero-decoration"><div className="decoration-card"><span>YOUR NEXT</span><strong>good story<br />starts here.</strong><ArrowRight size={23} /></div></div>
      </section>

      <section className="search-panel container" aria-label="Search properties">
        <label className="search-field search-location"><span>WHERE</span><input value={filters.location} onChange={(e) => changeFilter('location', e.target.value)} placeholder="City or country" onKeyDown={(e) => e.key === 'Enter' && loadListings()} /></label>
        <label className="search-field"><span>GUESTS</span><input type="number" min="1" max="30" value={filters.guests} onChange={(e) => changeFilter('guests', e.target.value)} placeholder="How many?" /></label>
        <label className="search-field"><span>MAX PRICE / NIGHT</span><input type="number" min="1" value={filters.maxPrice} onChange={(e) => changeFilter('maxPrice', e.target.value)} placeholder="Any budget" /></label>
        <button className="button button-dark search-submit" onClick={() => loadListings()}><Search size={17} /> Search stays</button>
      </section>

      <main className="container home-main">
        <div className="section-heading">
          <div><div className="eyebrow muted-eyebrow">A GOOD PLACE TO BEGIN</div><h2>Find your kind of stay</h2><p>Choose a style, then explore the places that match.</p></div>
          <label className="sort-select"><SlidersHorizontal size={15} /><select value={filters.sort} onChange={(e) => { changeFilter('sort', e.target.value); loadListings({ ...filters, sort: e.target.value }); }}><option value="newest">Recently added</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label>
        </div>
        <div className="type-pills">{TYPES.map((type) => <button key={type} className={`type-pill ${filters.type === type ? 'active' : ''}`} onClick={() => { const next = { ...filters, type }; setFilters(next); loadListings(next); }}>{type}</button>)}</div>
        <Notice>{error}</Notice>
        {loading ? <div className="loading-grid">{Array.from({ length: 6 }, (_, i) => <div className="skeleton-card" key={i}><div /><span /><span /></div>)}</div> : listings.length ? <div className="listing-grid">{listings.map((listing) => <ListingCard key={listing._id} listing={listing} />)}</div> : <div className="empty-state"><div className="empty-icon">⌂</div><h3>No stays found just yet</h3><p>Try a different location or clear a filter. You can also be the first host to add a stay.</p><Link className="button button-dark" to="/host/new">List the first stay</Link></div>}
      </main>
    </>
  );
}

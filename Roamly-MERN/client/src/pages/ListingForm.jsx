import { useEffect, useState } from 'react';
import { ArrowLeft, ImagePlus, X } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api';
import Notice from '../components/Notice';

const initial = { title: '', description: '', city: '', country: 'India', propertyType: 'Apartment', pricePerNight: '', cleaningFee: '0', maxGuests: '2', bedrooms: '1', bathrooms: '1', amenities: 'Wi-Fi, Kitchen, Air conditioning' };

export default function ListingForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [existingImages, setExistingImages] = useState([]);
  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!editing) return;
    api.get(`/listings/${id}`).then(({ data }) => {
      const item = data.listing;
      setForm({ title: item.title, description: item.description, city: item.city, country: item.country, propertyType: item.propertyType, pricePerNight: String(item.pricePerNight), cleaningFee: String(item.cleaningFee), maxGuests: String(item.maxGuests), bedrooms: String(item.bedrooms), bathrooms: String(item.bathrooms), amenities: item.amenities.join(', ') });
      setExistingImages(item.images || []);
    }).catch((err) => setError(getErrorMessage(err)));
  }, [editing, id]);

  function update(key, value) { setForm((current) => ({ ...current, [key]: value })); }

  function submit(event) {
    event.preventDefault(); setError(''); setBusy(true);
    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => body.append(key, value));
    files.forEach((file) => body.append('images', file));
    if (editing) body.append('existingImages', JSON.stringify(existingImages));
    const request = editing ? api.put(`/listings/${id}`, body, { headers: { 'Content-Type': 'multipart/form-data' } }) : api.post('/listings', body, { headers: { 'Content-Type': 'multipart/form-data' } });
    request.then(({ data }) => navigate(`/stays/${data.listing._id}`)).catch((err) => setError(getErrorMessage(err))).finally(() => setBusy(false));
  }

  return <main className="container form-page"><Link to={editing ? `/stays/${id}` : '/host'} className="back-link"><ArrowLeft size={16} /> Back</Link><div className="form-heading"><div className="eyebrow muted-eyebrow">MAKE IT YOURS</div><h1>{editing ? 'Update your stay' : 'Share your space'}</h1><p>Give travellers the details they need to imagine their time there.</p></div>
    <form className="listing-form" onSubmit={submit}><Notice>{error}</Notice>
      <section className="form-section"><h2>Start with the basics</h2><label>Property title<input required minLength="5" maxLength="100" value={form.title} onChange={(e) => update('title', e.target.value)} placeholder="A bright little home near the old town" /></label><label>Description<textarea required minLength="20" maxLength="3000" rows="5" value={form.description} onChange={(e) => update('description', e.target.value)} placeholder="What makes this place special? Share useful details." /></label><div className="two-fields"><label>Property type<select value={form.propertyType} onChange={(e) => update('propertyType', e.target.value)}>{['Apartment', 'House', 'Cabin', 'Villa', 'Guesthouse', 'Unique stay'].map((x) => <option key={x}>{x}</option>)}</select></label><label>Maximum guests<input type="number" required min="1" max="30" value={form.maxGuests} onChange={(e) => update('maxGuests', e.target.value)} /></label></div></section>
      <section className="form-section"><h2>Where is it?</h2><div className="two-fields"><label>City<input required value={form.city} onChange={(e) => update('city', e.target.value)} placeholder="Jaipur" /></label><label>Country<input required value={form.country} onChange={(e) => update('country', e.target.value)} placeholder="India" /></label></div></section>
      <section className="form-section"><h2>Set the scene</h2><div className="three-fields"><label>Bedrooms<input type="number" min="0" value={form.bedrooms} onChange={(e) => update('bedrooms', e.target.value)} /></label><label>Bathrooms<input type="number" min="0" value={form.bathrooms} onChange={(e) => update('bathrooms', e.target.value)} /></label><label>Price / night (₹)<input type="number" min="1" required value={form.pricePerNight} onChange={(e) => update('pricePerNight', e.target.value)} placeholder="2500" /></label></div><label>Cleaning fee (₹)<input type="number" min="0" value={form.cleaningFee} onChange={(e) => update('cleaningFee', e.target.value)} /></label><label>Amenities <small>Separate items with commas</small><input value={form.amenities} onChange={(e) => update('amenities', e.target.value)} placeholder="Wi-Fi, Kitchen, Parking" /></label></section>
      <section className="form-section"><h2>Photos</h2><p className="form-hint">Upload up to 5 JPG, PNG or WEBP images. Each image must be 5 MB or smaller.</p><label className="upload-box"><ImagePlus size={22} /><strong>Choose property photos</strong><span>Click to select images</span><input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, Math.max(0, 5 - existingImages.length)))} /></label><div className="image-preview-grid">{existingImages.map((url) => <div className="image-preview" key={url}><img src={url} alt="Existing listing"/><button type="button" onClick={() => setExistingImages((items) => items.filter((item) => item !== url))}><X size={14}/></button></div>)}{files.map((file) => <div className="image-preview" key={`${file.name}-${file.size}`}><img src={URL.createObjectURL(file)} alt={file.name}/><button type="button" onClick={() => setFiles((items) => items.filter((item) => item !== file))}><X size={14}/></button></div>)}</div></section>
      <button className="button button-dark button-full" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Publish your stay'}</button>
    </form>
  </main>;
}

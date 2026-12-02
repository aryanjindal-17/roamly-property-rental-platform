import { Router } from 'express';
import Listing from '../models/Listing.js';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { uploadImages } from '../middleware/upload.js';

const router = Router();
const TYPES = ['Apartment', 'House', 'Cabin', 'Villa', 'Guesthouse', 'Unique stay'];

function parseAmenities(value) {
  if (Array.isArray(value)) return value.map((x) => String(x).trim()).filter(Boolean).slice(0, 20);
  return String(value || '').split(',').map((x) => x.trim()).filter(Boolean).slice(0, 20);
}

function listingInput(body) {
  return {
    title: String(body.title || '').trim(),
    description: String(body.description || '').trim(),
    city: String(body.city || '').trim(),
    country: String(body.country || '').trim(),
    propertyType: String(body.propertyType || 'Apartment'),
    pricePerNight: Number(body.pricePerNight),
    cleaningFee: Number(body.cleaningFee || 0),
    maxGuests: Number(body.maxGuests),
    bedrooms: Number(body.bedrooms || 1),
    bathrooms: Number(body.bathrooms || 1),
    amenities: parseAmenities(body.amenities)
  };
}

function validateListing(data, images) {
  if (!data.title || data.title.length < 5) return 'Title must contain at least 5 characters.';
  if (!data.description || data.description.length < 20) return 'Description must contain at least 20 characters.';
  if (!data.city || !data.country) return 'Enter both city and country.';
  if (!TYPES.includes(data.propertyType)) return 'Choose a valid property type.';
  if (!Number.isFinite(data.pricePerNight) || data.pricePerNight < 1) return 'Price per night must be greater than zero.';
  if (!Number.isFinite(data.cleaningFee) || data.cleaningFee < 0) return 'Cleaning fee cannot be negative.';
  if (!Number.isInteger(data.maxGuests) || data.maxGuests < 1 || data.maxGuests > 30) return 'Guests must be between 1 and 30.';
  if (!Number.isFinite(data.bedrooms) || data.bedrooms < 0 || !Number.isFinite(data.bathrooms) || data.bathrooms < 0) return 'Bedroom and bathroom values must be valid.';
  if (!images || images.length === 0) return 'Add at least one property photo.';
  if (images.length > 5) return 'You can add up to five photos.';
  return null;
}

// Keep /mine and /saved above /:id so they are treated as named routes.
router.get('/mine', requireAuth, async (req, res, next) => {
  try {
    const listings = await Listing.find({ host: req.user._id }).sort({ createdAt: -1 }).populate('host', 'name');
    res.json({ listings });
  } catch (error) { next(error); }
});

router.get('/saved', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('favorites');
    const listings = await Listing.find({ _id: { $in: user.favorites } }).populate('host', 'name').sort({ createdAt: -1 });
    res.json({ listings });
  } catch (error) { next(error); }
});

router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    const search = String(req.query.q || '').trim();
    const location = String(req.query.location || '').trim();
    const type = String(req.query.type || '').trim();
    const guests = Number(req.query.guests || 0);
    const minPrice = req.query.minPrice === undefined ? null : Number(req.query.minPrice);
    const maxPrice = req.query.maxPrice === undefined ? null : Number(req.query.maxPrice);

    if (search) filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { city: { $regex: search, $options: 'i' } },
      { country: { $regex: search, $options: 'i' } }
    ];
    if (location) filter.$and = [...(filter.$and || []), { $or: [
      { city: { $regex: location, $options: 'i' } },
      { country: { $regex: location, $options: 'i' } }
    ] }];
    if (type && TYPES.includes(type)) filter.propertyType = type;
    if (Number.isFinite(guests) && guests > 0) filter.maxGuests = { $gte: guests };
    if (minPrice !== null || maxPrice !== null) {
      filter.pricePerNight = {};
      if (minPrice !== null && Number.isFinite(minPrice)) filter.pricePerNight.$gte = minPrice;
      if (maxPrice !== null && Number.isFinite(maxPrice)) filter.pricePerNight.$lte = maxPrice;
    }

    let query = Listing.find(filter).populate('host', 'name');
    if (req.query.sort === 'price-low') query = query.sort({ pricePerNight: 1 });
    else if (req.query.sort === 'price-high') query = query.sort({ pricePerNight: -1 });
    else query = query.sort({ createdAt: -1 });
    const listings = await query.limit(100);
    res.json({ listings });
  } catch (error) { next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id).populate('host', 'name');
    if (!listing) return res.status(404).json({ message: 'Property not found.' });
    res.json({ listing });
  } catch (error) { next(error); }
});

router.post('/', requireAuth, uploadImages.array('images', 5), async (req, res, next) => {
  try {
    const data = listingInput(req.body);
    const images = (req.files || []).map((file) => `/uploads/${file.filename}`);
    const validationError = validateListing(data, images);
    if (validationError) return res.status(400).json({ message: validationError });

    const listing = await Listing.create({ ...data, images, host: req.user._id });
    await listing.populate('host', 'name');
    res.status(201).json({ listing });
  } catch (error) { next(error); }
});

router.put('/:id', requireAuth, uploadImages.array('images', 5), async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Property not found.' });
    if (listing.host.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Only the host can edit this property.' });

    const data = listingInput(req.body);
    let existingImages = [];
    try { existingImages = JSON.parse(req.body.existingImages || '[]'); } catch { existingImages = []; }
    if (!Array.isArray(existingImages)) existingImages = [];
    existingImages = existingImages.filter((url) => listing.images.includes(url));
    const newImages = (req.files || []).map((file) => `/uploads/${file.filename}`);
    const images = [...existingImages, ...newImages].slice(0, 5);
    const validationError = validateListing(data, images);
    if (validationError) return res.status(400).json({ message: validationError });

    Object.assign(listing, data, { images });
    await listing.save();
    await listing.populate('host', 'name');
    res.json({ listing });
  } catch (error) { next(error); }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Property not found.' });
    if (listing.host.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Only the host can delete this property.' });
    await Listing.findByIdAndDelete(req.params.id);
    await User.updateMany({ favorites: req.params.id }, { $pull: { favorites: req.params.id } });
    res.json({ message: 'Property deleted.' });
  } catch (error) { next(error); }
});

router.post('/:id/favorite', requireAuth, async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id).select('_id');
    if (!listing) return res.status(404).json({ message: 'Property not found.' });
    const hasSaved = req.user.favorites.some((id) => id.toString() === req.params.id);
    if (hasSaved) await User.findByIdAndUpdate(req.user._id, { $pull: { favorites: req.params.id } });
    else await User.findByIdAndUpdate(req.user._id, { $addToSet: { favorites: req.params.id } });
    res.json({ saved: !hasSaved });
  } catch (error) { next(error); }
});

export default router;

import { Router } from 'express';
import Booking from '../models/Booking.js';
import Listing from '../models/Listing.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const DAY_MS = 24 * 60 * 60 * 1000;

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { listingId, checkIn, checkOut } = req.body;
    const guests = Number(req.body.guests);
    const listing = await Listing.findById(listingId);
    if (!listing) return res.status(404).json({ message: 'Property not found.' });
    if (listing.host.toString() === req.user._id.toString()) return res.status(400).json({ message: 'You cannot book your own property.' });

    const start = new Date(`${checkIn}T00:00:00.000Z`);
    const end = new Date(`${checkOut}T00:00:00.000Z`);
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    if (!checkIn || !checkOut || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return res.status(400).json({ message: 'Choose valid check-in and check-out dates.' });
    }
    if (start < today) return res.status(400).json({ message: 'Check-in date cannot be in the past.' });
    if (end <= start) return res.status(400).json({ message: 'Check-out must be after check-in.' });
    if (!Number.isInteger(guests) || guests < 1 || guests > listing.maxGuests) {
      return res.status(400).json({ message: `This property allows 1 to ${listing.maxGuests} guests.` });
    }

    const overlap = await Booking.findOne({
      listing: listing._id,
      status: { $in: ['pending', 'confirmed'] },
      checkIn: { $lt: end },
      checkOut: { $gt: start }
    });
    if (overlap) return res.status(409).json({ message: 'These dates are not available. Please choose another range.' });

    const nights = Math.round((end - start) / DAY_MS);
    const subtotal = nights * listing.pricePerNight;
    const cleaningFee = listing.cleaningFee;
    const serviceFee = Math.round((subtotal + cleaningFee) * 0.08);
    const total = subtotal + cleaningFee + serviceFee;

    const booking = await Booking.create({
      listing: listing._id,
      guest: req.user._id,
      host: listing.host,
      checkIn: start,
      checkOut: end,
      guests,
      nights,
      subtotal,
      cleaningFee,
      serviceFee,
      total
    });
    await booking.populate([{ path: 'listing', select: 'title city country images' }, { path: 'guest', select: 'name email' }, { path: 'host', select: 'name email' }]);
    res.status(201).json({ booking, message: 'Booking request sent to the host.' });
  } catch (error) { next(error); }
});

router.get('/mine', requireAuth, async (req, res, next) => {
  try {
    const bookings = await Booking.find({ guest: req.user._id })
      .populate('listing', 'title city country images pricePerNight')
      .populate('host', 'name email')
      .sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (error) { next(error); }
});

router.get('/host', requireAuth, async (req, res, next) => {
  try {
    const bookings = await Booking.find({ host: req.user._id })
      .populate('listing', 'title city country images')
      .populate('guest', 'name email')
      .sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (error) { next(error); }
});

router.patch('/:id/status', requireAuth, async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    const { status } = req.body;

    if (booking.host.toString() === req.user._id.toString()) {
      if (!['confirmed', 'declined'].includes(status)) return res.status(400).json({ message: 'Hosts can confirm or decline requests.' });
      if (booking.status !== 'pending') return res.status(400).json({ message: 'Only pending requests can be updated by the host.' });
      if (status === 'confirmed') {
        const conflict = await Booking.findOne({
          _id: { $ne: booking._id }, listing: booking.listing,
          status: 'confirmed', checkIn: { $lt: booking.checkOut }, checkOut: { $gt: booking.checkIn }
        });
        if (conflict) return res.status(409).json({ message: 'Another confirmed booking overlaps these dates.' });
      }
      booking.status = status;
    } else if (booking.guest.toString() === req.user._id.toString()) {
      if (status !== 'cancelled') return res.status(403).json({ message: 'Guests can only cancel their own booking.' });
      if (!['pending', 'confirmed'].includes(booking.status)) return res.status(400).json({ message: 'This booking cannot be cancelled.' });
      booking.status = 'cancelled';
    } else {
      return res.status(403).json({ message: 'You do not have permission to update this booking.' });
    }

    await booking.save();
    await booking.populate([{ path: 'listing', select: 'title city country images' }, { path: 'guest', select: 'name email' }, { path: 'host', select: 'name email' }]);
    res.json({ booking });
  } catch (error) { next(error); }
});

export default router;

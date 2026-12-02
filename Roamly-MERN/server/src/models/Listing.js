import mongoose from 'mongoose';

const listingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 3000 },
    city: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },
    propertyType: {
      type: String,
      enum: ['Apartment', 'House', 'Cabin', 'Villa', 'Guesthouse', 'Unique stay'],
      default: 'Apartment'
    },
    pricePerNight: { type: Number, required: true, min: 1 },
    cleaningFee: { type: Number, default: 0, min: 0 },
    maxGuests: { type: Number, required: true, min: 1, max: 30 },
    bedrooms: { type: Number, default: 1, min: 0 },
    bathrooms: { type: Number, default: 1, min: 0 },
    amenities: [{ type: String, trim: true }],
    images: [{ type: String }],
    host: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

listingSchema.index({ city: 1, country: 1, pricePerNight: 1 });
listingSchema.index({ title: 'text', description: 'text', city: 'text', country: 'text' });

export default mongoose.model('Listing', listingSchema);

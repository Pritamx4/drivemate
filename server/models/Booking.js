import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  carId: { type: mongoose.Schema.Types.ObjectId, ref: 'Car', required: true },
  carName: { type: String, required: true },
  fullName: { type: String, required: true },
  email: { type: String },
  phone: {
    type: String,
    required: true,
    match: [/^\d{10}$/, 'Phone number must be exactly 10 digits'],
  },
  address: { type: String, required: true },
  license: { type: String, required: true },
  pickupDate: { type: String, required: true },
  returnDate: { type: String, required: true },
  days: { type: Number, required: true },
  totalCost: { type: Number, required: true },
  status: { type: String, default: 'Pending' }, // Pending, Confirmed, Cancelled
}, { timestamps: true });

const Booking = mongoose.model('Booking', bookingSchema);
export default Booking;

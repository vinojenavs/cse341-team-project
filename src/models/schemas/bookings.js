import mongoose from 'mongoose';

const passengerSchema = new mongoose.Schema(
  {
    firstName: { type: String, trim: true },
    lastName: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true }
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    createdAt: { type: Date, default: Date.now },
    scheduleId: { type: mongoose.Schema.Types.Mixed },
    tripId: { type: String, trim: true },
    selectedDay: { type: String, trim: true },
    ticketClass: { type: String, trim: true },
    passengers: { type: [passengerSchema], default: [] }
  },
  { collection: 'bookings', strict: false, timestamps: false }
);

export default mongoose.model('Booking', bookingSchema, 'bookings');

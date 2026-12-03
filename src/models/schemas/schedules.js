import mongoose from 'mongoose';

const scheduleSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    tripId: { type: String, required: true, trim: true },
    departureTime: { type: String, required: true, trim: true },
    arrivalTime: { type: String, required: true, trim: true },
    daysOfWeek: { type: [String], default: [] },
    months: { type: [Number], default: [] },
    status: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default mongoose.model('Schedule', scheduleSchema, 'schedules');

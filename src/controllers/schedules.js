import { getSchedulesByTripId } from '../models/schedules.js';

const sendSchedules = async (res, tripId, month) => {
  try {
    const schedules = await getSchedulesByTripId(tripId, month);
    return res.status(200).json({ schedules });
  } catch (error) {
    if (error instanceof RangeError) {
      return res.status(400).json({ error: error.message });
    }

    console.error('Error fetching schedules:', error);
    return res.status(500).json({ error: 'Failed to fetch schedules' });
  }
};

export async function getSchedulesForTrip(req, res) {
  return sendSchedules(res, req.params.id);
}

export async function getSchedulesForTripAndMonth(req, res) {
  return sendSchedules(res, req.params.id, req.query.month);
}

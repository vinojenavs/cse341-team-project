import schedule from './schemas/schedules.js';

export async function getSchedulesByTripId(tripId, month) {
  const filter = { tripId, status: true };

  if (month !== undefined) {
    const monthNumber = Number(month);
    if (!Number.isInteger(monthNumber) || monthNumber < 1 || monthNumber > 12) {
      throw new RangeError('Month must be a number between 1 and 12');
    }
  }

  const schedules = await schedule.find(filter).sort({ id: 1 }).lean();

  if (month === undefined) {
    return schedules;
  }

  const monthNumber = Number(month);
  return schedules.filter((item) => {
    if (!Array.isArray(item.months) || item.months.length === 0) {
      return true;
    }
    return item.months.includes(monthNumber);
  });
}

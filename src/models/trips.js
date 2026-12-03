import trip from './schemas/trips.js';

export async function getAllTrips() {
  return trip.find({}).lean();
}

export async function getTripById(tripId) {
  return trip.findOne({ id: tripId }).lean();
}

export async function getTripRegions() {
  return trip.distinct('region');
}

export async function getTripSeasons() {
  return trip.distinct('bestSeason');
}

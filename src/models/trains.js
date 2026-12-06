//src/models/trains.js. 
import train from "./schemas/trains.js";

export async function getTrainById(id) {
  return train.findOne({ id }).lean();
}

export async function getAllTrains() {
  return train.find({}).lean();
}

// One page of trains plus the total number of matching trains.
// "filter" and "sort" are Mongoose options, so later work can add search and sorting.
export async function getTrainList({ filter, sort, page, limit }) {
  const skip = (page - 1) * limit;

  const [trains, total] = await Promise.all([
    train.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    train.countDocuments(filter),
  ]);

  return { trains, total };
}

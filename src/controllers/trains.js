//src/controllers/trains.js
import {
  getTrainById as findTrainById,
  getAllTrains as findAllTrains,
  getTrainList as findTrainList,
} from "../models/trains.js";
import { buildPaginationMeta, parsePagination } from "../includes/pagination.js";

// Sort by name, then by id. The id breaks ties, so the order never changes
// between requests and a train is never repeated or skipped across pages.
const DEFAULT_SORT = { name: 1, id: 1 };

export async function getTrainById(req, res) {
  try {
    const { id } = req.params;

    const train = await findTrainById(id);

    if (!train) {
      return res.status(404).json({
        error: "Train not found",
      });
    }

    return res.status(200).json(train);
  } catch (error) {
    console.error("Error fetching train:", error);

    return res.status(500).json({
      error: "Failed to fetch train",
    });
  }
}

export async function getAllTrains(req, res) {
  try {
    const trains = await findAllTrains();

    return res.status(200).json({ trains });
  } catch (error) {
    console.error("Error fetching trains:", error);

    return res.status(500).json({
      error: "Failed to fetch trains",
    });
  }
}

export async function getTrainList(req, res) {
  try {
    const { page, limit, errors } = parsePagination(req.query);

    if (errors.length > 0) {
      return res.status(400).json({
        error: errors.join(" "),
      });
    }

    const { trains, total } = await findTrainList({
      filter: {},
      sort: DEFAULT_SORT,
      page,
      limit,
    });

    return res.status(200).json({
      trains,
      meta: buildPaginationMeta({ page, limit, total, sort: "name", filters: {} }),
    });
  } catch (error) {
    console.error("Error fetching train list:", error);

    return res.status(500).json({
      error: "Failed to fetch trains",
    });
  }
}

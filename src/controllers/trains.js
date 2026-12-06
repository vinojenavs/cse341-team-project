//src/controllers/trains.js
import {
  getTrainById as findTrainById,
  getAllTrains as findAllTrains,
  getTrainList as findTrainList,
} from "../models/trains.js";
import { buildPaginationMeta, parsePagination } from "../includes/pagination.js";

const SORT_OPTIONS = {
  name: { sort: { name: 1, id: 1 }, label: "name" },
  "-name": { sort: { name: -1, id: 1 }, label: "-name" },
  maxSpeedKmh: { sort: { maxSpeedKmh: 1, id: 1 }, label: "maxSpeedKmh" },
  "-maxSpeedKmh": { sort: { maxSpeedKmh: -1, id: 1 }, label: "-maxSpeedKmh" },
  capacity: { sort: { capacity: 1, id: 1 }, label: "capacity" },
  "-capacity": { sort: { capacity: -1, id: 1 }, label: "-capacity" },
  type: { sort: { type: 1, id: 1 }, label: "type" },
  powerSource: { sort: { powerSource: 1, id: 1 }, label: "powerSource" },
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function parseQueryStringParam(value, fieldName, errors) {
  if (value === undefined) {
    return undefined;
  }
  if (Array.isArray(value) || typeof value !== "string") {
    errors.push(`Query parameter '${fieldName}' must be a single text value.`);
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function parseTrainFiltersAndSort(query) {
  const errors = [];
  const activeFilters = {};
  const mongoConditions = [];

  const q = parseQueryStringParam(query.q, "q", errors);
  const type = parseQueryStringParam(query.type, "type", errors);
  const powerSource = parseQueryStringParam(query.powerSource, "powerSource", errors);
  const rawSort = parseQueryStringParam(query.sort, "sort", errors);

  if (q !== undefined) {
    activeFilters.q = q;
    const escaped = new RegExp(escapeRegex(q), "i");
    mongoConditions.push({
      $or: [
        { name: escaped },
        { operator: escaped },
        { description: escaped },
        { bestFor: escaped },
      ],
    });
  }

  if (type !== undefined) {
    activeFilters.type = type;
    mongoConditions.push({
      type: new RegExp(`^${escapeRegex(type)}$`, "i"),
    });
  }

  if (powerSource !== undefined) {
    activeFilters.powerSource = powerSource;
    mongoConditions.push({
      powerSource: new RegExp(`^${escapeRegex(powerSource)}$`, "i"),
    });
  }

  let sortConfig = SORT_OPTIONS.name;
  if (rawSort !== undefined) {
    if (!Object.prototype.hasOwnProperty.call(SORT_OPTIONS, rawSort)) {
      errors.push(
        `Invalid sort '${rawSort}'. Allowed values: ${Object.keys(SORT_OPTIONS).join(", ")}.`
      );
    } else {
      sortConfig = SORT_OPTIONS[rawSort];
    }
  }

  const filter =
    mongoConditions.length === 0
      ? {}
      : mongoConditions.length === 1
        ? mongoConditions[0]
        : { $and: mongoConditions };

  return {
    errors,
    filter,
    sort: sortConfig.sort,
    sortLabel: sortConfig.label,
    activeFilters,
  };
}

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

    return res.status(200).json(trains);
  } catch (error) {
    console.error("Error fetching trains:", error);

    return res.status(500).json({
      error: "Failed to fetch trains",
    });
  }
}

export async function getTrainList(req, res) {
  try {
    const pagination = parsePagination(req.query);
    const queryOptions = parseTrainFiltersAndSort(req.query);
    const errors = [...pagination.errors, ...queryOptions.errors];

    if (errors.length > 0) {
      return res.status(400).json({
        error: errors.join(" "),
      });
    }

    const { trains, total } = await findTrainList({
      filter: queryOptions.filter,
      sort: queryOptions.sort,
      page: pagination.page,
      limit: pagination.limit,
    });

    return res.status(200).json({
      trains,
      meta: buildPaginationMeta({
        page: pagination.page,
        limit: pagination.limit,
        total,
        sort: queryOptions.sortLabel,
        filters: queryOptions.activeFilters,
      }),
    });
  } catch (error) {
    console.error("Error fetching train list:", error);

    return res.status(500).json({
      error: "Failed to fetch trains",
    });
  }
}
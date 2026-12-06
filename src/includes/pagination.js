// src/includes/pagination.js
// Shared helpers for list endpoints that return one page of results.

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 10;
export const MAX_LIMIT = 50;

const wholeNumberPattern = /^\d+$/;

// Turns a query value such as "3" into the number 3.
// Returns null if the value is not a whole number inside the allowed range.
const toWholeNumber = (value, min, max) => {
  if (typeof value !== 'string' || !wholeNumberPattern.test(value)) {
    return null;
  }

  const number = Number(value);

  if (!Number.isSafeInteger(number) || number < min || number > max) {
    return null;
  }

  return number;
};

// Reads and checks ?page= and ?limit=. Missing values use the defaults.
export const parsePagination = (query) => {
  const errors = [];
  let page = DEFAULT_PAGE;
  let limit = DEFAULT_LIMIT;

  if (query.page !== undefined) {
    page = toWholeNumber(query.page, 1, Number.MAX_SAFE_INTEGER);

    if (page === null) {
      errors.push('page must be a whole number of 1 or more.');
    }
  }

  if (query.limit !== undefined) {
    limit = toWholeNumber(query.limit, 1, MAX_LIMIT);

    if (limit === null) {
      errors.push(`limit must be a whole number from 1 to ${MAX_LIMIT}.`);
    }
  }

  return { page, limit, errors };
};

// Details about the query that was run, sent back next to the results.
export const buildPaginationMeta = ({ page, limit, total, sort, filters }) => {
  const totalPages = Math.ceil(total / limit);

  return {
    page,
    limit,
    total,
    totalPages,
    hasPreviousPage: page > 1,
    hasNextPage: page < totalPages,
    sort,
    filters,
  };
};

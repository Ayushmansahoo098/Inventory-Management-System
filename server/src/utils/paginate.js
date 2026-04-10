import { getPagination } from './query.js';

export const paginateQuery = async ({
  model,
  filter = {},
  query = {},
  sort = '-createdAt',
  populate = [],
  defaultLimit = 10,
  maxLimit = 100
}) => {
  const { page, limit, skip } = getPagination(query, defaultLimit, maxLimit);
  let dbQuery = model.find(filter).sort(sort).skip(skip).limit(limit);

  for (const item of populate) {
    dbQuery = dbQuery.populate(item);
  }

  const [items, total] = await Promise.all([
    dbQuery.exec(),
    model.countDocuments(filter)
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(Math.ceil(total / limit), 1)
    }
  };
};


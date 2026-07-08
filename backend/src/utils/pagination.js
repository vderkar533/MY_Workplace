function getPagination(query) {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 20, 1), 100);
  return { page, limit, offset: (page - 1) * limit };
}

function getSort(query, allowed, fallback = 'CreatedDate') {
  const sortBy = allowed.includes(query.sortBy) ? query.sortBy : fallback;
  const sortOrder = String(query.sortOrder || 'DESC').toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
  return { sortBy, sortOrder };
}

module.exports = { getPagination, getSort };

function buildTicketNumber(sequence, date = new Date()) {
  const year = date.getFullYear();
  return `HR-${year}-${String(sequence).padStart(6, '0')}`;
}

module.exports = { buildTicketNumber };

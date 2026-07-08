const { query } = require('../config/db');

async function create({ ticketId, rating, comments }) {
  await query(
    `INSERT INTO Feedback(TicketID, Rating, Comments) VALUES(:ticketId, :rating, :comments)
     ON DUPLICATE KEY UPDATE Rating = VALUES(Rating), Comments = VALUES(Comments), SubmittedDate = CURRENT_TIMESTAMP`,
    { ticketId, rating, comments }
  );
}

async function metrics() {
  const rows = await query('SELECT COUNT(*) totalResponses, ROUND(AVG(Rating), 2) averageRating FROM Feedback');
  return rows[0];
}

module.exports = { create, metrics };

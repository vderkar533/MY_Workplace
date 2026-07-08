const { query } = require('../config/db');

async function list({ categoryId, search }) {
  return query(
    `SELECT f.*, c.CategoryName FROM FAQ f JOIN Categories c ON c.CategoryID = f.CategoryID
     WHERE f.IsActive = TRUE
       AND (:categoryId IS NULL OR f.CategoryID = :categoryId)
       AND (:search IS NULL OR f.Question LIKE :likeSearch OR f.Answer LIKE :likeSearch)
     ORDER BY f.FAQID DESC`,
    { categoryId: categoryId || null, search: search || null, likeSearch: `%${search || ''}%` }
  );
}

async function create(data) {
  const result = await query(
    'INSERT INTO FAQ(CategoryID, Question, Answer, IsActive) VALUES(:categoryId, :question, :answer, TRUE)',
    data
  );
  return result.insertId;
}

async function update(id, data) {
  await query(
    `UPDATE FAQ SET CategoryID=COALESCE(:categoryId, CategoryID), Question=COALESCE(:question, Question),
      Answer=COALESCE(:answer, Answer), IsActive=COALESCE(:isActive, IsActive) WHERE FAQID=:id`,
    { id, categoryId: data.categoryId || null, question: data.question || null, answer: data.answer || null, isActive: data.isActive }
  );
}

async function remove(id) {
  await query('UPDATE FAQ SET IsActive = FALSE WHERE FAQID = :id', { id });
}

module.exports = { list, create, update, remove };

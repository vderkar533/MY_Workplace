function success(res, data = null, message = 'Success', statusCode = 200, meta = undefined) {
  return res.status(statusCode).json({ success: true, message, data, meta });
}

function created(res, data = null, message = 'Created') {
  return success(res, data, message, 201);
}

module.exports = { success, created };

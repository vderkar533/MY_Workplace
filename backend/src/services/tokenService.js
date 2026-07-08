const jwt = require('jsonwebtoken');
const env = require('../config/env');

function issueToken(employee) {
  return jwt.sign(
    {
      employeeId: employee.EmployeeID,
      email: employee.Email,
      roleId: employee.RoleID,
      roleName: employee.roleName
    },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn }
  );
}

module.exports = { issueToken };

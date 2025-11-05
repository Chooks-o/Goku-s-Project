const db = require('../config/database');

const auditLog = async (req, res, next) => {
  const originalSend = res.send;

  res.send = function (data) {
    // Log after response is sent
    if (req.user && req.method !== 'GET') {
      const action = `${req.method} ${req.route?.path || req.path}`;
      const description = `User ${req.user.id} performed ${action}`;

      db.execute(
        'INSERT INTO audit_logs (user_id, action, description, ip_address, user_agent) VALUES (?, ?, ?, ?, ?)',
        [req.user.id, action, description, req.ip, req.get('User-Agent')]
      ).catch(console.error);
    }

    originalSend.call(this, data);
  };

  next();
};

module.exports = { auditLog };

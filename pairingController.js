const { query } = require('../config/db');
const whatsapp = require('../services/whatsappService');

async function generatePairingCode(req, res) {
  const { whatsapp_number } = req.body;
  if (!whatsapp_number) return res.status(400).json({ error: 'whatsapp_number is required' });

  const sessionName = `session_${whatsapp_number}_${Date.now()}`;
  const bot = await query(
    'INSERT INTO bots (admin_id, whatsapp_number, session_name, status) VALUES (?, ?, ?, ?)',
    [req.admin.id, whatsapp_number, sessionName, 'pairing']
  );

  try {
    const { pairingCode } = await whatsapp.startSession(sessionName, whatsapp_number, req.app.get('io'));
    await query('INSERT INTO pairing_history (bot_id, whatsapp_number, status) VALUES (?, ?, ?)', [
      bot.insertId, whatsapp_number, 'pairing',
    ]);
    res.json({ sessionName, pairingCode, botId: bot.insertId });
  } catch (err) {
    res.status(500).json({ error: 'Failed to start pairing session', detail: err.message });
  }
}

async function disconnect(req, res) {
  const { sessionName } = req.params;
  await whatsapp.disconnectSession(sessionName);
  await query('UPDATE bots SET status = ? WHERE session_name = ?', ['disconnected', sessionName]);
  res.json({ ok: true });
}

async function history(req, res) {
  const rows = await query('SELECT * FROM pairing_history ORDER BY created_at DESC LIMIT 50');
  res.json(rows);
}

module.exports = { generatePairingCode, disconnect, history };

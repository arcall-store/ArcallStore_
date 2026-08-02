/**
 * WhatsApp pairing/session service built on Baileys.
 *
 * This is a structural skeleton, not a drop-in finished integration —
 * Baileys' API shifts between versions, and running it for real requires
 * a live server, persistent session storage, and an actual WhatsApp
 * number to pair. Treat this as the shape to build from, and check the
 * @whiskeysockets/baileys docs for the exact API of the version you install.
 */
const path = require('path');
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
} = require('@whiskeysockets/baileys');

const SESSION_DIR = process.env.SESSION_DIR || './baileys_sessions';
const sessions = new Map(); // sessionName -> { sock, status }

async function startSession(sessionName, phoneNumber, io) {
  const sessionPath = path.join(SESSION_DIR, sessionName);
  const { state, saveCreds } = await useMultiFileAuthState(sessionPath);

  const sock = makeWASocket({ auth: state, printQRInTerminal: false });
  sessions.set(sessionName, { sock, status: 'pairing' });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect } = update;

    if (connection === 'open') {
      sessions.get(sessionName).status = 'connected';
      io.emit('bot:status', { sessionName, status: 'connected' });
    }

    if (connection === 'close') {
      const shouldReconnect =
        lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      sessions.get(sessionName).status = 'disconnected';
      io.emit('bot:status', { sessionName, status: 'disconnected' });
      if (shouldReconnect) startSession(sessionName, phoneNumber, io); // auto-reconnect
    }
  });

  // Request a pairing code for the given phone number instead of a QR scan.
  if (!sock.authState.creds.registered) {
    const code = await sock.requestPairingCode(phoneNumber.replace(/[^0-9]/g, ''));
    return { pairingCode: code };
  }
  return { pairingCode: null };
}

function getStatus(sessionName) {
  return sessions.get(sessionName)?.status || 'expired';
}

async function disconnectSession(sessionName) {
  const s = sessions.get(sessionName);
  if (s) {
    await s.sock.logout().catch(() => {});
    sessions.delete(sessionName);
  }
}

module.exports = { startSession, getStatus, disconnectSession };

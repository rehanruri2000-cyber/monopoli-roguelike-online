const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const crypto = require('crypto');
const { Pool } = require('pg');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' },
  // Avoid very large snapshots clogging a slow connection.
  maxHttpBufferSize: 2e6,
  pingInterval: 25000,
  pingTimeout: 60000
});
const PORT = process.env.PORT || 3000;
const rooms = new Map();
const persistQueues = new Map();
const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.PGSSL === 'true' ? { rejectUnauthorized: false } : undefined,
      max: 5,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000
    })
  : null;

app.use(express.static('public', {
  etag: true,
  lastModified: true,
  maxAge: process.env.NODE_ENV === 'production' ? '1h' : 0
}));
app.get('/health', (_req, res) => res.json({
  ok: true,
  rooms: rooms.size,
  database: pool ? 'configured' : 'missing'
}));

const dbReady = pool
  ? pool.query(`
      CREATE TABLE IF NOT EXISTS monopoli_rooms (
        room_code TEXT PRIMARY KEY,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS monopoli_rooms_updated_at_idx
      ON monopoli_rooms(updated_at);
    `).then(() => { console.log('[db] PostgreSQL ready'); return true; })
     .catch(err => { console.error('[db] PostgreSQL init failed:', err.message); return false; })
  : Promise.resolve(false);

function code() { return crypto.randomBytes(3).toString('hex').toUpperCase(); }
function token() { return crypto.randomBytes(32).toString('hex'); }
function safeColor(value) {
  const color = String(value || '#ff6b6b');
  return /^#[0-9a-fA-F]{6}$/.test(color) ? color : '#ff6b6b';
}
function safeName(value) { return String(value || 'Player').trim().slice(0, 16) || 'Player'; }
function publicRoom(room) {
  return {
    roomCode: room.code,
    maxPlayers: room.maxPlayers,
    started: room.started,
    players: room.players.map(p => ({
      id: p.id, name: p.name, color: p.color, ready: p.ready,
      connected: !!p.socketId
    }))
  };
}
function serializableRoom(room) {
  return {
    code: room.code,
    hostPlayerId: room.hostPlayerId,
    maxPlayers: room.maxPlayers,
    started: room.started,
    state: room.state || null,
    players: room.players.map(p => ({
      id: p.id, token: p.token, name: p.name, color: p.color,
      ready: p.ready, socketId: null
    }))
  };
}
function persistRoom(room) {
  if (!pool || !room) return Promise.resolve();
  const codeValue = room.code;
  const payload = JSON.stringify(serializableRoom(room));
  const previous = persistQueues.get(codeValue) || Promise.resolve();
  const next = previous.catch(() => {}).then(async () => {
    if (!await dbReady) return;
    await pool.query(
      `INSERT INTO monopoli_rooms(room_code,payload,updated_at)
       VALUES($1,$2::jsonb,NOW())
       ON CONFLICT(room_code) DO UPDATE
       SET payload=EXCLUDED.payload, updated_at=NOW()`,
      [codeValue, payload]
    );
  }).catch(err => {
    console.error('[db] Room save failed:', codeValue, err.message);
  });
  persistQueues.set(codeValue, next);
  return next;
}
async function deleteRoom(codeValue) {
  rooms.delete(codeValue);
  if (pool) {
    try { if (await dbReady) await pool.query('DELETE FROM monopoli_rooms WHERE room_code=$1', [codeValue]); }
    catch (err) { console.error('[db] Room delete failed:', err.message); }
  }
}
async function findRoom(codeValue) {
  const key = String(codeValue || '').toUpperCase();
  if (rooms.has(key)) return rooms.get(key);
  if (!pool) return null;
  try {
    if (!await dbReady) return null;
    const result = await pool.query('SELECT payload FROM monopoli_rooms WHERE room_code=$1', [key]);
    if (!result.rows.length) return null;
    const saved = result.rows[0].payload;
    const room = {
      code: saved.code,
      hostId: null,
      hostPlayerId: saved.hostPlayerId,
      maxPlayers: saved.maxPlayers,
      players: (saved.players || []).map(p => ({ ...p, socketId: null })),
      started: !!saved.started,
      state: saved.state || null
    };
    rooms.set(key, room);
    return room;
  } catch (err) {
    console.error('[db] Room load failed:', key, err.message);
    return null;
  }
}
function emitRoom(room) { io.to(room.code).emit('room-update', publicRoom(room)); }

io.on('connection', socket => {
  socket.on('create-room', async ({ name, color, maxPlayers = 10, resumeToken } = {}) => {
    let roomCode;
    do { roomCode = code(); } while (rooms.has(roomCode));
    const player = {
      id: crypto.randomUUID(), token: String(resumeToken || token()),
      socketId: socket.id, name: safeName(name), color: safeColor(color), ready: true
    };
    const room = {
      code: roomCode, hostId: socket.id, hostPlayerId: player.id,
      maxPlayers: Math.max(2, Math.min(10, +maxPlayers || 10)),
      players: [player], started: false, state: null
    };
    rooms.set(roomCode, room);
    socket.join(roomCode);
    socket.data.roomCode = roomCode;
    socket.data.playerId = player.id;
    await persistRoom(room);
    socket.emit('room-created', {
      ...publicRoom(room), playerId: player.id, myIndex: 0,
      isHost: true, resumeToken: player.token
    });
    emitRoom(room);
  });

  socket.on('join-room', async ({ roomCode, name, color, resumeToken } = {}) => {
    const room = await findRoom(roomCode);
    if (!room) return socket.emit('room-error', 'Room tidak ditemukan.');
    if (room.started) return socket.emit('room-error', 'Game sudah dimulai. Gunakan token untuk masuk kembali.');
    if (room.players.length >= room.maxPlayers) return socket.emit('room-error', 'Room sudah penuh.');
    const player = {
      id: crypto.randomUUID(), token: String(resumeToken || token()),
      socketId: socket.id, name: safeName(name), color: safeColor(color), ready: true
    };
    room.players.push(player);
    socket.join(room.code);
    socket.data.roomCode = room.code;
    socket.data.playerId = player.id;
    await persistRoom(room);
    socket.emit('room-joined', {
      ...publicRoom(room), playerId: player.id, myIndex: room.players.length - 1,
      isHost: false, resumeToken: player.token
    });
    emitRoom(room);
  });

  socket.on('resume-room', async ({ roomCode, resumeToken } = {}) => {
    const room = await findRoom(roomCode);
    if (!room) return socket.emit('resume-failed', 'Room tidak ditemukan atau sudah dihapus.');
    const player = room.players.find(p => p.token && p.token === String(resumeToken || ''));
    if (!player) return socket.emit('resume-failed', 'Token sesi tidak cocok. Periksa browser/perangkat yang digunakan.');
    // Invalidate the previous socket so it cannot issue commands from a stale tab.
    if (player.socketId && player.socketId !== socket.id) {
      const oldSocket = io.sockets.sockets.get(player.socketId);
      if (oldSocket) oldSocket.leave(room.code);
    }
    player.socketId = socket.id;
    player.ready = true;
    if (player.id === room.hostPlayerId) room.hostId = socket.id;
    socket.join(room.code);
    socket.data.roomCode = room.code;
    socket.data.playerId = player.id;
    const myIndex = room.players.findIndex(p => p.id === player.id);
    await persistRoom(room);
    socket.emit('room-resumed', {
      ...publicRoom(room), playerId: player.id, myIndex,
      isHost: player.id === room.hostPlayerId,
      resumeToken: player.token, state: room.state
    });
    emitRoom(room);
  });

  socket.on('update-player-profile', async ({ roomCode, name, color } = {}) => {
    const room = await findRoom(roomCode);
    if (!room || room.started || room.code !== socket.data.roomCode) return;
    const player = room.players.find(p => p.id === socket.data.playerId);
    if (!player || player.socketId !== socket.id) return;
    player.name = safeName(name);
    player.color = safeColor(color);
    await persistRoom(room);
    emitRoom(room);
  });

  socket.on('start-game', async () => {
    const room = await findRoom(socket.data.roomCode);
    if (!room || room.hostId !== socket.id || room.started) return;
    if (room.players.length < 2) return socket.emit('room-error', 'Minimal 2 pemain untuk memulai.');
    room.started = true;
    room.state = null;
    await persistRoom(room);
    room.players.forEach((p, i) => {
      if (p.socketId) io.to(p.socketId).emit('game-started', {
        roomCode: room.code,
        players: room.players.map(x => ({ id: x.id, name: x.name, color: x.color })),
        myIndex: i, hostId: room.hostId
      });
    });
    emitRoom(room);
  });

  socket.on('player-command', async data => {
    const room = await findRoom(data?.roomCode);
    if (!room || !room.started) return;
    const playerIndex = room.players.findIndex(p => p.id === socket.data.playerId && p.socketId === socket.id);
    if (playerIndex < 0) return;
    if (!room.state) return;
    const roomPlayer = room.players[playerIndex];
    const gamePlayerIndex = Array.isArray(room.state.players)
      ? room.state.players.findIndex(p => p && p.roomPlayerId === roomPlayer.id)
      : -1;
    const actorIndex = gamePlayerIndex >= 0 ? gamePlayerIndex : playerIndex;
    if (Number(data.playerIndex) !== actorIndex) return;

    const pendingFaction = room.state.pendingFactionAction;
    const factionController = Number(pendingFaction?.controllerIndex);
    const isFactionController = data.command === 'faction-choice' &&
      Number.isInteger(factionController) && factionController === actorIndex;
    const pendingBoardCard = room.state.pendingBoardCard;
    const isBoardCardController = data.command === 'popup-choice' &&
      pendingBoardCard &&
      Number(pendingBoardCard.playerIndex ?? room.state.turn) === actorIndex;

    // Skill targeting is validated by the live Host game state. The persisted
    // room snapshot may lag one broadcast behind, so do not reject a legitimate
    // Guest Skill because room.state.turn is stale. The Host handler checks the
    // live turn, actor identity, current Skill inventory, and target ownership.
    // Portal and modal choices are validated against the live Host state.
    // The persisted room snapshot can lag behind the Host by a broadcast cycle,
    // so it must not be used to reject a valid Portal destination click.
    if (!['skill', 'trade-offer', 'trade-response', 'trade-request', 'trade-request-response', 'portal-choice'].includes(data.command) &&
        room.state.turn !== actorIndex && !isFactionController && !isBoardCardController) {
      return socket.emit('room-error', 'Belum giliranmu atau bukan pemain yang ditunjuk.');
    }

    if (!['roll', 'buy', 'upgrade', 'end', 'skill', 'popup-choice', 'faction-choice', 'portal-choice', 'trade-offer', 'trade-response', 'trade-request', 'trade-request-response'].includes(data.command)) return;
    if (data.command === 'skill') {
      // room.state is a persisted snapshot and may lag behind the Host's live
      // state by a broadcast cycle. Validate payload shape here, but let the
      // Host validate current ownership of the Skill and target before execution.
      if (typeof data.skill !== 'string' || !data.skill ||
          typeof data.target !== 'string') {
        return socket.emit('room-error', 'Skill ditolak: data Skill atau target tidak valid.');
      }
    }

    if (data.command === 'faction-choice') {
      if (!pendingFaction || !data.actionId ||
          String(pendingFaction.id) !== String(data.actionId) ||
          Number(pendingFaction.controllerIndex) !== actorIndex) return;
    }

    if (data.command === 'portal-choice') {
      // Validate only payload shape here. The Host checks the live pending
      // action ID, controller identity, current turn, and destination bounds.
      // Checking room.state.pendingPortalAction here caused stale-snapshot races.
      if (typeof data.actionId !== 'string' || !data.actionId) return;
      const choice = Number(data.choice);
      if (!Number.isInteger(choice) || choice < -1 || choice > 100) return;
    }

    if (data.command === 'popup-choice') {
      const pending = room.state.pendingBoardCard;
      if (!pending || !data.cardId ||
          String(pending.id) !== String(data.cardId) ||
          Number(pending.playerIndex ?? room.state.turn) !== actorIndex ||
          !Number.isInteger(Number(data.choice)) || Number(data.choice) < 0) return;
    }

    if (room.hostId) io.to(room.hostId).emit('game-command', {
      command: data.command,
      choice: data.choice,
      cardId: data.cardId,
      actionId: data.actionId,
      playerIndex: data.playerIndex,
      encounterId: data.encounterId,
      skill: data.skill,
      target: data.target,
      targetIndex: data.targetIndex,
      type: data.type,
      asset: data.asset,
      price: data.price,
      offerId: data.offerId,
      accept: data.accept,
      from: actorIndex,
      fromPlayerId: roomPlayer.id
    });
  });

  socket.on('host-event', async ({ roomCode, event } = {}) => {
    const room = await findRoom(roomCode);
    if (!room || room.hostId !== socket.id || !room.started || !event || typeof event.type !== 'string') return;
    const allowed = [
      'board-card-drawn', 'board-card-popup', 'dice-roll-start', 'dice-result', 'token-step', 'movement-end', 'card-popup', 'card-close',
      'skill-activated', 'turn-notice', 'notice', 'portal-start', 'history-entry'
    ];
    if (!allowed.includes(event.type)) return;
    if (event.type === 'history-entry' && room.state) {
      const history = Array.isArray(room.state.history) ? room.state.history : [];
      if (event.id != null && !history.some(item => String(item.id) === String(event.id))) {
        history.push({ id: event.id, text: String(event.text || '') });
        room.state.history = history.slice(-150);
      }
      await persistRoom(room);
    }
    socket.to(room.code).emit('game-event', event);
  });

  socket.on('host-state', async ({ roomCode, state } = {}) => {
    const room = await findRoom(roomCode);
    if (!room || room.hostId !== socket.id || !room.started || !state) return;
    if (!Array.isArray(state.players) || state.players.length === 0) {
      if (Array.isArray(room.state?.players) && room.state.players.length > 0) return;
    }
    if (Array.isArray(room.state?.players) && room.state.players.length > 0 &&
        Array.isArray(state.players) && state.players.length < room.state.players.length) return;
    // Within one turn, a delayed snapshot must not roll the turn state backwards
    // after the host has completed movement and enabled end-turn.
    if (room.state && Number(state.turn) === Number(room.state.turn) &&
        room.state.rolled === true && state.rolled === false) return;
    const previousHistory = Array.isArray(room.state?.history) ? room.state.history : [];
    const incomingHistory = Array.isArray(state.history) ? state.history : [];
    const merged = new Map();
    for (const item of [...previousHistory, ...incomingHistory]) {
      if (item && item.id != null && typeof item.text === 'string') merged.set(String(item.id), {id:item.id,text:item.text});
    }
    state.history = [...merged.values()].slice(-150);
    room.state = state;
    await persistRoom(room);
    socket.to(room.code).emit('game-state', state);
  });


  socket.on('exit-game', async ({ roomCode, playerId } = {}) => {
    const room = await findRoom(roomCode);
    if (!room || !room.started || socket.data.roomCode !== room.code) return;
    const roomPlayer = room.players.find(p => p.id === socket.data.playerId && p.socketId === socket.id);
    if (!roomPlayer || (playerId && String(playerId) !== String(roomPlayer.id))) return;
    const state = room.state;
    if (!state || !Array.isArray(state.players)) return;
    const gameIndex = state.players.findIndex(p => String(p?.roomPlayerId || '') === String(roomPlayer.id));
    if (gameIndex < 0) return;
    const gamePlayer = state.players[gameIndex];
    if (!gamePlayer.alive) {
      socket.emit('game-exit-confirmed', { message: 'Kamu sudah tidak aktif dalam permainan.' });
      return;
    }

    gamePlayer.alive = false;
    gamePlayer.cash = 0;
    gamePlayer.skills = [];
    for (const propertyIndex of (gamePlayer.props || [])) {
      if (gamePlayer.levels) delete gamePlayer.levels[propertyIndex];
    }
    gamePlayer.props = [];
    gamePlayer.rareMaterial = false;
    gamePlayer.freeRent = false;
    gamePlayer.doubleStart = false;
    gamePlayer.discountBuy = false;

    const history = Array.isArray(state.history) ? state.history : [];
    history.push({ id: `exit-${Date.now()}-${roomPlayer.id}`, text: `${gamePlayer.name} memilih keluar dari permainan. Seluruh wilayahnya kembali netral.` });
    state.history = history.slice(-150);

    if (Number(state.turn) === gameIndex) {
      let next = gameIndex, checked = 0;
      do { next = (next + 1) % state.players.length; checked++; }
      while (!state.players[next]?.alive && checked < state.players.length);
      if (state.players[next]?.alive) {
        state.turn = next;
        state.rolled = false;
        state.rollingInProgress = false;
        state.pendingBuy = -1;
        state.turnActions = [];
      }
    }

    if (state.pendingBoardCard && Number(state.pendingBoardCard.playerIndex) === gameIndex) state.pendingBoardCard = null;
    if (state.pendingFactionAction && Number(state.pendingFactionAction.controllerIndex) === gameIndex) state.pendingFactionAction = null;
    if (state.pendingPortalAction && Number(state.pendingPortalAction.playerIndex) === gameIndex) { state.pendingPortalAction = null; state.pendingPortalMove = false; }

    const alive = state.players.filter(p => p?.alive);
    if (alive.length <= 1) {
      state.game = false;
      if (alive.length === 1) {
        state.turn = state.players.indexOf(alive[0]);
        state.history.push({ id: `winner-${Date.now()}`, text: `🏆 ${alive[0].name} menjadi penguasa tunggal dan memenangkan permainan!` });
      }
    }

    const wasHost = room.hostId === socket.id;
    room.players = room.players.filter(p => p.id !== roomPlayer.id);
    socket.leave(room.code);
    socket.data.roomCode = null;
    socket.data.playerId = null;

    if (wasHost) {
      const nextHost = room.players.find(p => p.socketId);
      room.hostPlayerId = nextHost?.id || room.players[0]?.id || null;
      room.hostId = nextHost?.socketId || null;
    }

    await persistRoom(room);
    socket.emit('game-exit-confirmed', { message: 'Kamu berhasil keluar dari permainan.' });

    if (room.players.length) {
      if (wasHost && room.hostId) {
        const promoted = room.players.find(p => p.id === room.hostPlayerId);
        io.to(room.hostId).emit('host-promoted', {
          roomCode: room.code,
          playerId: promoted.id,
          myIndex: state.players.findIndex(p => String(p?.roomPlayerId || '') === String(promoted.id)),
          players: room.players.map(p => ({ id: p.id, name: p.name, color: p.color })),
          state
        });
      }
      io.to(room.code).emit('game-state', state);
      emitRoom(room);
    } else {
      await deleteRoom(room.code);
    }
  });

  socket.on('leave-room', async () => {
    const room = await findRoom(socket.data.roomCode);
    if (!room) return;
    const player = room.players.find(p => p.id === socket.data.playerId);
    if (player) {
      player.socketId = null;
      room.players = room.players.filter(p => p.id !== player.id);
    }
    socket.leave(room.code);
    socket.data.roomCode = null;
    socket.data.playerId = null;
    if (!room.players.length) {
      await deleteRoom(room.code);
    } else {
      if (player?.id === room.hostPlayerId) {
        const nextHost = room.players.find(p => p.socketId);
        room.hostPlayerId = nextHost ? nextHost.id : room.players[0].id;
        room.hostId = nextHost?.socketId || null;
        if (nextHost?.socketId && room.started) {
          io.to(nextHost.socketId).emit('host-promoted', {
            roomCode: room.code,
            playerId: nextHost.id,
            myIndex: room.players.findIndex(p => p.id === nextHost.id),
            players: room.players.map(p => ({ name: p.name, color: p.color })),
            state: room.state
          });
        }
      }
      await persistRoom(room);
      emitRoom(room);
    }
  });

  socket.on('disconnect', async () => {
    const room = await findRoom(socket.data.roomCode);
    if (!room) return;
    const player = room.players.find(p => p.id === socket.data.playerId);
    if (player && player.socketId === socket.id) player.socketId = null;
    if (room.hostId === socket.id) room.hostId = null;
    await persistRoom(room);
    emitRoom(room);
  });
});

server.listen(PORT, () => {
  console.log(`Monopoli 141 online server: http://localhost:${PORT}`);
  if (!pool) console.warn('[db] DATABASE_URL belum disetel. Room hanya tersimpan di memori sampai server restart.');
});
process.on('SIGTERM', async () => {
  try { await pool?.end(); } finally { process.exit(0); }
});

const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const GameEngine = require('./src/game/GameEngine');
const RoomManager = require('./src/room/RoomManager');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const roomManager = new RoomManager();
const gameEngine = new GameEngine();

// REST API endpoints
app.get('/api/rooms', (req, res) => {
  res.json(roomManager.getPublicRooms());
});

app.post('/api/rooms', (req, res) => {
  const { roomName, maxPlayers, gameMode, isPrivate } = req.body;
  const roomId = uuidv4().substring(0, 8);
  const room = roomManager.createRoom(roomId, {
    name: roomName || `Room ${roomId}`,
    maxPlayers: maxPlayers || 4,
    gameMode: gameMode || 'classic',
    isPrivate: isPrivate || false,
    host: null
  });
  res.json({ roomId, room });
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-room', (data) => {
    const { roomId, playerName, avatar } = data;
    const room = roomManager.getRoom(roomId);
    
    if (!room) {
      socket.emit('error', { message: 'Room not found' });
      return;
    }

    if (room.players.length >= room.maxPlayers) {
      socket.emit('error', { message: 'Room is full' });
      return;
    }

    const player = {
      id: socket.id,
      name: playerName,
      avatar: avatar || '🎮',
      isReady: false,
      isHost: room.players.length === 0
    };

    room.players.push(player);
    socket.join(roomId);
    socket.roomId = roomId;

    if (player.isHost) {
      room.host = socket.id;
    }

    socket.emit('joined-room', { room, player });
    io.to(roomId).emit('player-joined', { player, room });
  });

  socket.on('leave-room', () => {
    if (socket.roomId) {
      const room = roomManager.getRoom(socket.roomId);
      if (room) {
        room.players = room.players.filter(p => p.id !== socket.id);
        
        if (socket.id === room.host && room.players.length > 0) {
          room.host = room.players[0].id;
          io.to(room.players[0].id).emit('host-changed');
        }

        if (room.players.length === 0) {
          roomManager.deleteRoom(socket.roomId);
        } else {
          io.to(socket.roomId).emit('player-left', { playerId: socket.id, room });
        }
      }
      socket.leave(socket.roomId);
      socket.roomId = null;
    }
  });

  socket.on('toggle-ready', () => {
    if (socket.roomId) {
      const room = roomManager.getRoom(socket.roomId);
      if (room) {
        const player = room.players.find(p => p.id === socket.id);
        if (player) {
          player.isReady = !player.isReady;
          io.to(socket.roomId).emit('player-ready-changed', { player, room });
        }
      }
    }
  });

  socket.on('start-game', () => {
    if (socket.roomId) {
      const room = roomManager.getRoom(socket.roomId);
      if (room && socket.id === room.host) {
        const allReady = room.players.every(p => p.isReady);
        if (allReady && room.players.length >= 2) {
          const gameState = gameEngine.startGame(room.players, room.gameMode);
          room.gameState = gameState;
          io.to(socket.roomId).emit('game-started', gameState);
        }
      }
    }
  });

  socket.on('play-card', (data) => {
    if (socket.roomId) {
      const room = roomManager.getRoom(socket.roomId);
      if (room && room.gameState) {
        const result = gameEngine.playCard(room.gameState, socket.id, data.card);
        if (result.success) {
          io.to(socket.roomId).emit('card-played', result);
        } else {
          socket.emit('play-error', result.error);
        }
      }
    }
  });

  socket.on('draw-card', () => {
    if (socket.roomId) {
      const room = roomManager.getRoom(socket.roomId);
      if (room && room.gameState) {
        const result = gameEngine.drawCard(room.gameState, socket.id);
        if (result.success) {
          io.to(socket.roomId).emit('card-drawn', result);
        }
      }
    }
  });

  socket.on('chat-message', (data) => {
    if (socket.roomId) {
      const room = roomManager.getRoom(socket.roomId);
      if (room) {
        const player = room.players.find(p => p.id === socket.id);
        if (player) {
          io.to(socket.roomId).emit('chat-message', {
            player: player.name,
            message: data.message,
            timestamp: new Date().toISOString()
          });
        }
      }
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    if (socket.roomId) {
      const room = roomManager.getRoom(socket.roomId);
      if (room) {
        room.players = room.players.filter(p => p.id !== socket.id);
        
        if (socket.id === room.host && room.players.length > 0) {
          room.host = room.players[0].id;
          io.to(room.players[0].id).emit('host-changed');
        }

        if (room.players.length === 0) {
          roomManager.deleteRoom(socket.roomId);
        } else {
          io.to(socket.roomId).emit('player-left', { playerId: socket.id, room });
        }
      }
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

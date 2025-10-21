class RoomManager {
  constructor() {
    this.rooms = new Map();
  }

  createRoom(roomId, options) {
    const room = {
      id: roomId,
      name: options.name,
      maxPlayers: options.maxPlayers,
      gameMode: options.gameMode,
      isPrivate: options.isPrivate,
      host: options.host,
      players: [],
      gameState: null,
      createdAt: new Date().toISOString()
    };

    this.rooms.set(roomId, room);
    return room;
  }

  getRoom(roomId) {
    return this.rooms.get(roomId);
  }

  deleteRoom(roomId) {
    this.rooms.delete(roomId);
  }

  getPublicRooms() {
    return Array.from(this.rooms.values())
      .filter(room => !room.isPrivate && room.players.length < room.maxPlayers)
      .map(room => ({
        id: room.id,
        name: room.name,
        players: room.players.length,
        maxPlayers: room.maxPlayers,
        gameMode: room.gameMode
      }));
  }

  getAllRooms() {
    return Array.from(this.rooms.values());
  }
}

module.exports = RoomManager;

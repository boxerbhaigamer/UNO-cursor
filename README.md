# UNO Game - Real-time Multiplayer

A modern, real-time multiplayer UNO game built with Node.js, Socket.IO, and vanilla JavaScript. Play with friends online with voice chat, multiple game modes, and a beautiful responsive UI.

## Features

### MVP Features ✅
- **Classic UNO Rules** - Full implementation of standard UNO gameplay
- **Multiple Game Modes** - Classic, Reverse, and Mercy modes
- **Real-time Multiplayer** - Socket.IO powered real-time synchronization
- **Private Rooms** - Create/join rooms with room codes
- **Player Management** - Host controls, ready system, player limits (2-10)
- **Voice Chat** - WebRTC peer-to-peer voice communication
- **Responsive UI** - Beautiful, modern interface that works on desktop and mobile
- **Text Chat** - In-game messaging system

### Advanced Features 🚀
- **Game State Management** - Server-side authoritative game logic
- **Card Animations** - Smooth card dealing and play animations
- **Sound Effects** - Audio feedback for game actions
- **Theme Support** - Multiple visual themes
- **Reconnection Logic** - Resume games after disconnection
- **Input Validation** - Prevent cheating with server-side validation

## Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd uno-game
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `  http://localhost:3000`

### Development Mode

For development with auto-restart:
```bash
npm run dev
```

## Game Modes

### Classic UNO
Standard UNO rules with all traditional cards and mechanics.

### UNO Reverse
Special rules where Reverse cards have enhanced effects and behaviors.

### UNO Mercy
Alternate mercy rules including mercy draws and penalty swaps.

## How to Play

1. **Create or Join a Room**
   - Create a private room with custom settings
   - Join an existing room with a room code
   - Use Quick Match for instant gameplay

2. **Set Up Your Player**
   - Choose a name and avatar
   - Wait for other players to join

3. **Start the Game**
   - Host can start when all players are ready
   - Game begins with 7 cards per player

4. **Play Cards**
   - Match color, number, or symbol with the top card
   - Use special cards (Skip, Reverse, Draw 2, Wild, Wild Draw 4)
   - Call "UNO!" when you have one card left

5. **Win the Game**
   - First player to play all cards wins!

## Technical Architecture

### Backend
- **Node.js + Express** - Web server and API
- **Socket.IO** - Real-time communication
- **Game Engine** - Server-side game logic and validation
- **Room Manager** - Multiplayer room management

### Frontend
- **Vanilla JavaScript** - No framework dependencies
- **Responsive CSS** - Mobile-first design
- **WebRTC** - Voice chat implementation
- **Canvas/WebGL** - Card animations (future)

### Key Components

```
src/
├── game/
│   └── GameEngine.js      # Core game logic
├── room/
    └── RoomManager.js    # Room management
public/
├── js/
│   ├── app.js            # Main application
│   ├── game.js           # Client game logic
│   ├── ui.js             # UI management
│   └── voice.js          # Voice chat
├── styles.css            # Responsive styling
└── index.html            # Main HTML
```

## API Endpoints

### REST API
- `GET /api/rooms` - Get public rooms
- `POST /api/rooms` - Create new room

### Socket.IO Events
- `join-room` - Join a game room
- `leave-room` - Leave current room
- `toggle-ready` - Toggle ready status
- `start-game` - Start the game
- `play-card` - Play a card
- `draw-card` - Draw from deck
- `chat-message` - Send chat message

## Configuration

### Environment Variables
```bash
PORT=3000                    # Server port
NODE_ENV=production         # Environment
```

### Game Settings
- Max players: 2-10
- Turn timer: 30 seconds (configurable)
- Card dealing: 7 cards per player
- Room privacy: Public/Private

## Deployment

### Docker (Recommended)
```bash
# Build image
docker build -t uno-game .

# Run container
docker run -p 3000:3000 uno-game
```

### Manual Deployment
1. Install dependencies: `npm install`
2. Set environment variables
3. Start server: `npm start`
4. Use PM2 for process management: `pm2 start server.js`

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Roadmap

### Phase 1 (Current) ✅
- [x] Core game mechanics
- [x] Real-time multiplayer
- [x] Basic voice chat
- [x] Responsive UI

### Phase 2 (Next)
- [ ] Advanced animations
- [ ] Sound effects
- [ ] Tournament mode
- [ ] AI bots
- [ ] Mobile app

### Phase 3 (Future)
- [ ] Cosmetics system
- [ ] Battle pass
- [ ] Spectator mode
- [ ] Cross-platform play

## License

MIT License - see LICENSE file for details.

## Support

For issues and questions:
- Create an issue on GitHub
- Check the documentation
- Join our Discord community

---

**Enjoy playing UNO with friends! 🎮**

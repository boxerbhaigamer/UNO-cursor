class UnoApp {
    constructor() {
        this.socket = null;
        this.currentScreen = 'loading';
        this.currentRoom = null;
        this.currentPlayer = null;
        this.gameState = null;
        this.selectedAvatar = '🎮';
        
        this.init();
    }

    init() {
        try {
            this.setupEventListeners();
            this.connectToServer();
            this.showScreen('loading');
            
            // Simulate loading
            setTimeout(() => {
                this.showScreen('main-menu');
            }, 2000);
        } catch (error) {
            console.error('Error in app initialization:', error);
            this.showError('Failed to initialize game. Please refresh the page.');
        }
    }

    connectToServer() {
        try {
            if (typeof io === 'undefined') {
                throw new Error('Socket.IO not loaded');
            }
            this.socket = io();
        } catch (error) {
            console.error('Failed to connect to server:', error);
            this.showError('Cannot connect to game server. Please check your connection.');
            return;
        }
        
        this.socket.on('connect', () => {
            console.log('Connected to server');
        });

        this.socket.on('disconnect', () => {
            console.log('Disconnected from server');
        });

        this.socket.on('error', (data) => {
            this.showError(data.message);
        });

        this.socket.on('joined-room', (data) => {
            this.currentRoom = data.room;
            this.currentPlayer = data.player;
            this.showScreen('lobby');
            this.updateLobbyUI();
        });

        this.socket.on('player-joined', (data) => {
            this.currentRoom = data.room;
            this.updateLobbyUI();
        });

        this.socket.on('player-left', (data) => {
            this.currentRoom = data.room;
            this.updateLobbyUI();
        });

        this.socket.on('player-ready-changed', (data) => {
            this.currentRoom = data.room;
            this.updateLobbyUI();
        });

        this.socket.on('host-changed', () => {
            this.updateLobbyUI();
        });

        this.socket.on('game-started', (gameState) => {
            this.gameState = gameState;
            this.showScreen('game');
            this.updateGameUI();
        });

        this.socket.on('card-played', (data) => {
            this.gameState = data.gameState;
            this.updateGameUI();
        });

        this.socket.on('card-drawn', (data) => {
            this.gameState = data.gameState;
            this.updateGameUI();
        });

        this.socket.on('chat-message', (data) => {
            this.addChatMessage(data);
        });
    }

    setupEventListeners() {
        // Main menu buttons
        document.getElementById('create-room-btn').addEventListener('click', () => {
            this.showModal('create-room-modal');
        });

        document.getElementById('join-room-btn').addEventListener('click', () => {
            this.showModal('join-room-modal');
        });

        document.getElementById('quick-match-btn').addEventListener('click', () => {
            this.quickMatch();
        });

        // Modal close buttons
        document.querySelectorAll('.close-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.hideModal(e.target.closest('.modal'));
            });
        });

        // Create room form
        document.getElementById('create-room-confirm').addEventListener('click', () => {
            this.createRoom();
        });

        // Join room form
        document.getElementById('join-room-confirm').addEventListener('click', () => {
            this.joinRoom();
        });

        // Player setup
        document.getElementById('join-game-btn').addEventListener('click', () => {
            this.joinGame();
        });

        // Avatar selection
        document.querySelectorAll('.avatar-option').forEach(option => {
            option.addEventListener('click', (e) => {
                document.querySelectorAll('.avatar-option').forEach(o => o.classList.remove('selected'));
                e.target.classList.add('selected');
                this.selectedAvatar = e.target.dataset.avatar;
            });
        });

        // Lobby actions
        document.getElementById('leave-room-btn').addEventListener('click', () => {
            this.leaveRoom();
        });

        document.getElementById('toggle-ready-btn').addEventListener('click', () => {
            this.toggleReady();
        });

        document.getElementById('start-game-btn').addEventListener('click', () => {
            this.startGame();
        });

        // Chat
        document.getElementById('send-message-btn').addEventListener('click', () => {
            this.sendChatMessage();
        });

        document.getElementById('chat-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendChatMessage();
            }
        });

        // Game actions
        document.getElementById('draw-card-btn').addEventListener('click', () => {
            this.drawCard();
        });

        document.getElementById('call-uno-btn').addEventListener('click', () => {
            this.callUno();
        });

        // Voice controls
        document.getElementById('voice-toggle').addEventListener('click', () => {
            this.toggleVoiceChat();
        });

        document.getElementById('mute-btn').addEventListener('click', () => {
            this.toggleMute();
        });
    }

    showScreen(screenName) {
        console.log('Showing screen:', screenName);
        
        // Hide all screens
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.add('hidden');
        });
        
        // Show the requested screen
        const targetScreen = document.getElementById(`${screenName}-screen`);
        if (targetScreen) {
            targetScreen.classList.remove('hidden');
            console.log('Screen shown:', screenName);
        } else {
            console.error('Screen not found:', `${screenName}-screen`);
        }
        
        this.currentScreen = screenName;
    }

    showModal(modalId) {
        document.getElementById(modalId).classList.remove('hidden');
    }

    hideModal(modal) {
        modal.classList.add('hidden');
    }

    showError(message) {
        console.error('App Error:', message);
        alert(message); // In a real app, you'd use a proper notification system
    }

    createRoom() {
        const roomName = document.getElementById('room-name').value || `Room ${Math.random().toString(36).substr(2, 6)}`;
        const maxPlayers = parseInt(document.getElementById('max-players').value);
        const gameMode = document.getElementById('game-mode').value;
        const isPrivate = document.getElementById('private-room').checked;

        fetch('/api/rooms', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                roomName,
                maxPlayers,
                gameMode,
                isPrivate
            })
        })
        .then(response => response.json())
        .then(data => {
            this.showModal('player-setup-modal');
            this.pendingRoomId = data.roomId;
        })
        .catch(error => {
            this.showError('Failed to create room');
        });
    }

    joinRoom() {
        const roomCode = document.getElementById('room-code').value;
        if (!roomCode) {
            this.showError('Please enter a room code');
            return;
        }
        
        this.pendingRoomId = roomCode;
        this.showModal('player-setup-modal');
    }

    quickMatch() {
        // Find a public room or create one
        fetch('/api/rooms')
        .then(response => response.json())
        .then(rooms => {
            if (rooms.length > 0) {
                this.pendingRoomId = rooms[0].id;
                this.showModal('player-setup-modal');
            } else {
                // Create a quick match room
                this.createRoom();
            }
        });
    }

    joinGame() {
        const playerName = document.getElementById('player-name').value;
        if (!playerName) {
            this.showError('Please enter your name');
            return;
        }

        this.socket.emit('join-room', {
            roomId: this.pendingRoomId,
            playerName,
            avatar: this.selectedAvatar
        });

        this.hideModal(document.getElementById('player-setup-modal'));
    }

    leaveRoom() {
        this.socket.emit('leave-room');
        this.showScreen('main-menu');
        this.currentRoom = null;
        this.currentPlayer = null;
    }

    toggleReady() {
        this.socket.emit('toggle-ready');
    }

    startGame() {
        this.socket.emit('start-game');
    }

    playCard(card) {
        this.socket.emit('play-card', { card });
    }

    drawCard() {
        this.socket.emit('draw-card');
    }

    callUno() {
        // Implement UNO calling logic
        console.log('Calling UNO!');
    }

    sendChatMessage() {
        const input = document.getElementById('chat-input');
        const message = input.value.trim();
        if (message) {
            this.socket.emit('chat-message', { message });
            input.value = '';
        }
    }

    addChatMessage(data) {
        const chatMessages = document.getElementById('chat-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = 'chat-message';
        messageDiv.innerHTML = `<span class="player">${data.player}:</span> ${data.message}`;
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    updateLobbyUI() {
        if (!this.currentRoom) return;

        // Update room info
        document.getElementById('room-name-display').textContent = this.currentRoom.name;
        document.getElementById('room-code-display').textContent = `Code: ${this.currentRoom.id}`;
        document.getElementById('game-mode-display').textContent = this.getGameModeName(this.currentRoom.gameMode);
        document.getElementById('max-player-count').textContent = this.currentRoom.maxPlayers;
        document.getElementById('player-count').textContent = this.currentRoom.players.length;

        // Update players list
        const playersList = document.getElementById('players-list');
        playersList.innerHTML = '';

        this.currentRoom.players.forEach(player => {
            const playerCard = document.createElement('div');
            playerCard.className = 'player-card';
            if (player.isReady) playerCard.classList.add('ready');
            if (player.isHost) playerCard.classList.add('host');

            playerCard.innerHTML = `
                <div class="player-avatar">${player.avatar}</div>
                <div class="player-info">
                    <div class="player-name">${player.name} ${player.isHost ? '(Host)' : ''}</div>
                    <div class="player-status">${player.isReady ? 'Ready' : 'Not Ready'}</div>
                </div>
            `;

            playersList.appendChild(playerCard);
        });

        // Update ready button
        const readyBtn = document.getElementById('toggle-ready-btn');
        if (this.currentPlayer) {
            readyBtn.textContent = this.currentPlayer.isReady ? 'Not Ready' : 'Ready';
        }

        // Update start game button
        const startBtn = document.getElementById('start-game-btn');
        const allReady = this.currentRoom.players.every(p => p.isReady);
        const canStart = this.currentPlayer && this.currentPlayer.isHost && allReady && this.currentRoom.players.length >= 2;
        startBtn.disabled = !canStart;
    }

    updateGameUI() {
        if (!this.gameState) return;

        // Update current player
        const currentPlayer = this.gameState.players[this.gameState.currentPlayer];
        document.getElementById('current-player-name').textContent = `${currentPlayer.name}'s Turn`;

        // Update discard pile
        this.updateDiscardPile();

        // Update player hands
        this.updatePlayerHands();

        // Update draw pile count
        document.querySelector('.pile-count').textContent = this.gameState.deck.length;
    }

    updateDiscardPile() {
        const discardPile = document.getElementById('discard-pile');
        const topCard = this.gameState.discardPile[this.gameState.discardPile.length - 1];
        
        discardPile.innerHTML = '';
        if (topCard) {
            const cardElement = this.createCardElement(topCard);
            discardPile.appendChild(cardElement);
        }
    }

    updatePlayerHands() {
        const playerHand = document.getElementById('player-hand');
        playerHand.innerHTML = '';

        // Find current player's hand
        const currentPlayer = this.gameState.players.find(p => p.id === this.socket.id);
        if (currentPlayer) {
            currentPlayer.hand.forEach(card => {
                const cardElement = this.createCardElement(card);
                cardElement.addEventListener('click', () => {
                    this.playCard(card);
                });
                playerHand.appendChild(cardElement);
            });
        }
    }

    createCardElement(card) {
        const cardDiv = document.createElement('div');
        cardDiv.className = `card ${card.color || 'wild'}`;
        
        const content = document.createElement('div');
        content.className = 'card-content';
        
        if (card.type === 'number') {
            content.innerHTML = `<div class="card-number">${card.value}</div>`;
        } else if (card.type === 'skip') {
            content.innerHTML = `<div class="card-symbol">⛔</div>`;
        } else if (card.type === 'reverse') {
            content.innerHTML = `<div class="card-symbol">🔄</div>`;
        } else if (card.type === 'draw2') {
            content.innerHTML = `<div class="card-symbol">+2</div>`;
        } else if (card.type === 'wild') {
            content.innerHTML = `<div class="card-symbol">🌈</div>`;
        } else if (card.type === 'wild4') {
            content.innerHTML = `<div class="card-symbol">+4</div>`;
        }
        
        cardDiv.appendChild(content);
        return cardDiv;
    }

    getGameModeName(mode) {
        const modes = {
            'classic': 'Classic UNO',
            'reverse': 'UNO Reverse',
            'mercy': 'UNO Mercy'
        };
        return modes[mode] || mode;
    }

    toggleVoiceChat() {
        // Implement voice chat toggle
        console.log('Toggling voice chat');
    }

    toggleMute() {
        // Implement mute toggle
        console.log('Toggling mute');
    }
}

// App initialization is now handled in index.html

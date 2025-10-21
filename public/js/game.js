class GameLogic {
    constructor() {
        this.gameState = null;
        this.localPlayer = null;
    }

    initializeGame(gameState, localPlayerId) {
        this.gameState = gameState;
        this.localPlayer = gameState.players.find(p => p.id === localPlayerId);
    }

    canPlayCard(card) {
        if (!this.gameState || !this.localPlayer) return false;
        
        const topCard = this.gameState.discardPile[this.gameState.discardPile.length - 1];
        if (!topCard) return true;

        // Check if it's the player's turn
        const playerIndex = this.gameState.players.findIndex(p => p.id === this.localPlayer.id);
        if (playerIndex !== this.gameState.currentPlayer) return false;

        // Wild cards can always be played
        if (card.type === 'wild' || card.type === 'wild4') return true;

        // Same color or same value/type
        return card.color === topCard.color || 
               card.type === topCard.type || 
               (card.type === 'number' && card.value === topCard.value);
    }

    getPlayableCards() {
        if (!this.gameState || !this.localPlayer) return [];
        
        return this.localPlayer.hand.filter(card => this.canPlayCard(card));
    }

    getCardDisplayName(card) {
        if (card.type === 'number') {
            return `${card.color} ${card.value}`;
        } else if (card.type === 'skip') {
            return `${card.color} Skip`;
        } else if (card.type === 'reverse') {
            return `${card.color} Reverse`;
        } else if (card.type === 'draw2') {
            return `${card.color} Draw 2`;
        } else if (card.type === 'wild') {
            return 'Wild Card';
        } else if (card.type === 'wild4') {
            return 'Wild Draw 4';
        }
        return 'Unknown Card';
    }

    getGameStatus() {
        if (!this.gameState) return 'waiting';
        
        if (this.gameState.status === 'finished') {
            return 'finished';
        }
        
        if (this.gameState.status === 'playing') {
            return 'playing';
        }
        
        return 'waiting';
    }

    getCurrentPlayer() {
        if (!this.gameState) return null;
        return this.gameState.players[this.gameState.currentPlayer];
    }

    isMyTurn() {
        if (!this.gameState || !this.localPlayer) return false;
        return this.gameState.players[this.gameState.currentPlayer].id === this.localPlayer.id;
    }

    getPlayerCount() {
        return this.gameState ? this.gameState.players.length : 0;
    }

    getRemainingCards(playerId) {
        if (!this.gameState) return 0;
        const player = this.gameState.players.find(p => p.id === playerId);
        return player ? player.cardsLeft : 0;
    }

    getWinner() {
        if (!this.gameState || this.gameState.status !== 'finished') return null;
        return this.gameState.players.find(p => p.id === this.gameState.winner);
    }

    getGameMode() {
        return this.gameState ? this.gameState.gameMode : 'classic';
    }

    getTurnDirection() {
        return this.gameState ? this.gameState.direction : 1;
    }

    getLastAction() {
        return this.gameState ? this.gameState.lastAction : null;
    }

    // Special game mode logic
    handleReverseMode(card) {
        if (this.getGameMode() !== 'reverse') return;
        
        if (card.type === 'reverse') {
            // In reverse mode, reverse cards have special behavior
            // This could include additional effects or different rules
            console.log('Reverse mode: Special reverse card behavior');
        }
    }

    handleMercyMode(card) {
        if (this.getGameMode() !== 'mercy') return;
        
        // Mercy mode could include mercy draws, penalty swaps, etc.
        if (card.type === 'draw2' || card.type === 'wild4') {
            console.log('Mercy mode: Special draw card behavior');
        }
    }

    // Animation helpers
    getCardAnimationType(card) {
        if (card.type === 'wild' || card.type === 'wild4') {
            return 'wild';
        } else if (card.type === 'skip') {
            return 'skip';
        } else if (card.type === 'reverse') {
            return 'reverse';
        } else if (card.type === 'draw2') {
            return 'draw';
        }
        return 'normal';
    }

    // Sound effects (placeholder)
    getCardSound(card) {
        const sounds = {
            'number': 'card-play',
            'skip': 'skip',
            'reverse': 'reverse',
            'draw2': 'draw2',
            'wild': 'wild',
            'wild4': 'wild4'
        };
        return sounds[card.type] || 'card-play';
    }

    // Validation helpers
    validateCardPlay(card) {
        if (!this.canPlayCard(card)) {
            return { valid: false, reason: 'Cannot play this card' };
        }

        if (!this.isMyTurn()) {
            return { valid: false, reason: 'Not your turn' };
        }

        return { valid: true };
    }

    // Game state helpers
    getGameSummary() {
        if (!this.gameState) return null;

        return {
            mode: this.getGameMode(),
            players: this.gameState.players.map(p => ({
                name: p.name,
                cardsLeft: p.cardsLeft,
                isCurrentPlayer: p.id === this.getCurrentPlayer()?.id
            })),
            currentPlayer: this.getCurrentPlayer()?.name,
            direction: this.getTurnDirection(),
            status: this.getGameStatus(),
            deckCount: this.gameState.deck.length,
            discardCount: this.gameState.discardPile.length
        };
    }
}

// Export for use in other modules
window.GameLogic = GameLogic;

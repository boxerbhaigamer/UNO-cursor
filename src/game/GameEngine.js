class GameEngine {
  constructor() {
    this.games = new Map();
  }

  createDeck() {
    const colors = ['red', 'blue', 'green', 'yellow'];
    const deck = [];

    // Number cards (0-9, two of each except 0)
    colors.forEach(color => {
      deck.push({ type: 'number', color, value: 0 });
      for (let i = 1; i <= 9; i++) {
        deck.push({ type: 'number', color, value: i });
        deck.push({ type: 'number', color, value: i });
      }
    });

    // Action cards (2 of each per color)
    colors.forEach(color => {
      deck.push({ type: 'skip', color });
      deck.push({ type: 'skip', color });
      deck.push({ type: 'reverse', color });
      deck.push({ type: 'reverse', color });
      deck.push({ type: 'draw2', color });
      deck.push({ type: 'draw2', color });
    });

    // Wild cards (4 of each)
    for (let i = 0; i < 4; i++) {
      deck.push({ type: 'wild' });
      deck.push({ type: 'wild4' });
    }

    return this.shuffleDeck(deck);
  }

  shuffleDeck(deck) {
    const shuffled = [...deck];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  dealCards(deck, playerCount) {
    const cardsPerPlayer = 7;
    const hands = Array(playerCount).fill().map(() => []);
    
    for (let i = 0; i < cardsPerPlayer; i++) {
      for (let j = 0; j < playerCount; j++) {
        if (deck.length > 0) {
          hands[j].push(deck.pop());
        }
      }
    }
    
    return hands;
  }

  startGame(players, gameMode = 'classic') {
    const deck = this.createDeck();
    const hands = this.dealCards(deck, players.length);
    
    const gameState = {
      id: Date.now().toString(),
      players: players.map((player, index) => ({
        ...player,
        hand: hands[index],
        cardsLeft: hands[index].length
      })),
      deck: deck,
      discardPile: [deck.pop()],
      currentPlayer: 0,
      direction: 1,
      gameMode,
      status: 'playing',
      turnTimer: 30,
      lastAction: null,
      winner: null
    };

    this.games.set(gameState.id, gameState);
    return gameState;
  }

  canPlayCard(gameState, playerId, card) {
    const currentPlayer = gameState.players.find(p => p.id === playerId);
    if (!currentPlayer) return false;
    
    const topCard = gameState.discardPile[gameState.discardPile.length - 1];
    
    // Check if it's the player's turn
    const playerIndex = gameState.players.findIndex(p => p.id === playerId);
    if (playerIndex !== gameState.currentPlayer) return false;

    // Wild cards can always be played
    if (card.type === 'wild' || card.type === 'wild4') return true;

    // Same color or same value/type
    return card.color === topCard.color || 
           card.type === topCard.type || 
           (card.type === 'number' && card.value === topCard.value);
  }

  playCard(gameState, playerId, card) {
    if (!this.canPlayCard(gameState, playerId, card)) {
      return { success: false, error: 'Cannot play this card' };
    }

    const playerIndex = gameState.players.findIndex(p => p.id === playerId);
    const player = gameState.players[playerIndex];
    
    // Remove card from player's hand
    const cardIndex = player.hand.findIndex(c => 
      c.type === card.type && c.color === card.color && c.value === card.value
    );
    
    if (cardIndex === -1) {
      return { success: false, error: 'Card not in hand' };
    }

    const playedCard = player.hand.splice(cardIndex, 1)[0];
    player.cardsLeft = player.hand.length;
    gameState.discardPile.push(playedCard);

    // Handle special card effects
    this.handleCardEffect(gameState, playedCard, playerIndex);

    // Check for win condition
    if (player.cardsLeft === 0) {
      gameState.status = 'finished';
      gameState.winner = playerId;
      return { success: true, gameState, gameFinished: true };
    }

    // Move to next player
    this.nextTurn(gameState);

    return { success: true, gameState };
  }

  handleCardEffect(gameState, card, playerIndex) {
    switch (card.type) {
      case 'skip':
        this.nextTurn(gameState);
        break;
      case 'reverse':
        gameState.direction *= -1;
        if (gameState.players.length === 2) {
          this.nextTurn(gameState);
        }
        break;
      case 'draw2':
        this.nextTurn(gameState);
        const nextPlayer = gameState.players[gameState.currentPlayer];
        this.drawCards(gameState, nextPlayer, 2);
        break;
      case 'wild4':
        this.nextTurn(gameState);
        const nextPlayer2 = gameState.players[gameState.currentPlayer];
        this.drawCards(gameState, nextPlayer2, 4);
        break;
    }
  }

  nextTurn(gameState) {
    gameState.currentPlayer = (gameState.currentPlayer + gameState.direction + gameState.players.length) % gameState.players.length;
  }

  drawCard(gameState, playerId) {
    const player = gameState.players.find(p => p.id === playerId);
    if (!player) return { success: false };

    if (gameState.deck.length === 0) {
      // Reshuffle discard pile (except top card)
      const topCard = gameState.discardPile.pop();
      gameState.deck = this.shuffleDeck(gameState.discardPile);
      gameState.discardPile = [topCard];
    }

    if (gameState.deck.length > 0) {
      const drawnCard = gameState.deck.pop();
      player.hand.push(drawnCard);
      player.cardsLeft = player.hand.length;
    }

    return { success: true, gameState };
  }

  drawCards(gameState, player, count) {
    for (let i = 0; i < count; i++) {
      if (gameState.deck.length === 0) {
        const topCard = gameState.discardPile.pop();
        gameState.deck = this.shuffleDeck(gameState.discardPile);
        gameState.discardPile = [topCard];
      }
      
      if (gameState.deck.length > 0) {
        const drawnCard = gameState.deck.pop();
        player.hand.push(drawnCard);
      }
    }
    player.cardsLeft = player.hand.length;
  }

  getGameState(gameId) {
    return this.games.get(gameId);
  }
}

module.exports = GameEngine;

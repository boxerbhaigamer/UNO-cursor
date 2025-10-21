class UIManager {
    constructor() {
        this.animations = new Map();
        this.soundEnabled = true;
        this.theme = 'default';
    }

    // Screen management
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.add('hidden');
        });
        document.getElementById(screenId).classList.remove('hidden');
    }

    showModal(modalId) {
        document.getElementById(modalId).classList.remove('hidden');
    }

    hideModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }

    // Card animations
    animateCardPlay(cardElement, fromHand = true) {
        if (fromHand) {
            cardElement.style.transform = 'translateY(-50px) scale(1.1)';
            cardElement.style.zIndex = '1000';
            
            setTimeout(() => {
                cardElement.style.transform = 'translateY(0) scale(1)';
                cardElement.style.zIndex = '1';
            }, 300);
        }
    }

    animateCardDraw(cardElement) {
        cardElement.style.opacity = '0';
        cardElement.style.transform = 'scale(0.5)';
        
        setTimeout(() => {
            cardElement.style.transition = 'all 0.3s ease';
            cardElement.style.opacity = '1';
            cardElement.style.transform = 'scale(1)';
        }, 100);
    }

    animateCardDeal(cards, delay = 100) {
        cards.forEach((card, index) => {
            setTimeout(() => {
                this.animateCardDraw(card);
            }, index * delay);
        });
    }

    // Game table animations
    animateDiscardPileUpdate() {
        const discardPile = document.getElementById('discard-pile');
        discardPile.style.transform = 'scale(1.1)';
        
        setTimeout(() => {
            discardPile.style.transform = 'scale(1)';
        }, 200);
    }

    animateTurnChange() {
        const gameMessage = document.getElementById('game-message');
        gameMessage.style.opacity = '0';
        
        setTimeout(() => {
            gameMessage.style.opacity = '1';
        }, 300);
    }

    // Player hand animations
    animateHandUpdate() {
        const playerHand = document.getElementById('player-hand');
        playerHand.style.transform = 'translateY(10px)';
        
        setTimeout(() => {
            playerHand.style.transform = 'translateY(0)';
        }, 200);
    }

    // Notification system
    showNotification(message, type = 'info', duration = 3000) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Style the notification
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            background: type === 'error' ? '#e74c3c' : type === 'success' ? '#27ae60' : '#3498db',
            color: 'white',
            padding: '1rem 1.5rem',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            zIndex: '10000',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease'
        });
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Animate out and remove
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, duration);
    }

    // Card hover effects
    setupCardHoverEffects() {
        document.addEventListener('mouseover', (e) => {
            if (e.target.closest('.card')) {
                const card = e.target.closest('.card');
                if (this.canPlayCard(card)) {
                    card.style.transform = 'translateY(-15px) scale(1.05)';
                    card.style.boxShadow = '0 8px 20px rgba(0,0,0,0.4)';
                }
            }
        });

        document.addEventListener('mouseout', (e) => {
            if (e.target.closest('.card')) {
                const card = e.target.closest('.card');
                card.style.transform = 'translateY(0) scale(1)';
                card.style.boxShadow = '0 4px 8px rgba(0,0,0,0.2)';
            }
        });
    }

    canPlayCard(cardElement) {
        // This would integrate with the game logic
        return !cardElement.classList.contains('disabled');
    }

    // Theme management
    setTheme(theme) {
        this.theme = theme;
        document.body.className = `theme-${theme}`;
        localStorage.setItem('uno-theme', theme);
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('uno-theme') || 'default';
        this.setTheme(savedTheme);
    }

    // Responsive helpers
    isMobile() {
        return window.innerWidth <= 768;
    }

    adjustForMobile() {
        if (this.isMobile()) {
            document.body.classList.add('mobile');
        } else {
            document.body.classList.remove('mobile');
        }
    }

    // Sound effects
    playSound(soundName) {
        if (!this.soundEnabled) return;
        
        // In a real implementation, you'd have actual sound files
        console.log(`Playing sound: ${soundName}`);
    }

    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        localStorage.setItem('uno-sound-enabled', this.soundEnabled);
    }

    // Loading states
    showLoading(elementId, message = 'Loading...') {
        const element = document.getElementById(elementId);
        if (element) {
            element.innerHTML = `
                <div class="loading-spinner"></div>
                <p>${message}</p>
            `;
        }
    }

    hideLoading(elementId, content = '') {
        const element = document.getElementById(elementId);
        if (element) {
            element.innerHTML = content;
        }
    }

    // Chat UI
    addChatMessage(player, message, timestamp) {
        const chatMessages = document.getElementById('chat-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = 'chat-message';
        
        const time = new Date(timestamp).toLocaleTimeString();
        messageDiv.innerHTML = `
            <span class="player">${player}:</span> 
            <span class="message">${message}</span>
            <span class="timestamp">${time}</span>
        `;
        
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Game status updates
    updateGameStatus(message, type = 'info') {
        const gameMessage = document.getElementById('game-message');
        if (gameMessage) {
            gameMessage.textContent = message;
            gameMessage.className = `game-message ${type}`;
        }
    }

    // Player status indicators
    updatePlayerStatus(playerId, status) {
        const playerElement = document.querySelector(`[data-player-id="${playerId}"]`);
        if (playerElement) {
            playerElement.className = `player-card ${status}`;
        }
    }

    // Timer display
    updateTimer(seconds) {
        const timerElement = document.getElementById('turn-timer');
        if (timerElement) {
            timerElement.textContent = `${seconds}s`;
            
            // Change color based on time remaining
            if (seconds <= 10) {
                timerElement.style.color = '#e74c3c';
            } else if (seconds <= 20) {
                timerElement.style.color = '#f39c12';
            } else {
                timerElement.style.color = '#27ae60';
            }
        }
    }

    // Confetti effect for wins
    showConfetti() {
        // Simple confetti effect
        const colors = ['#e74c3c', '#3498db', '#f1c40f', '#27ae60', '#9b59b6'];
        
        for (let i = 0; i < 50; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.style.cssText = `
                    position: fixed;
                    width: 10px;
                    height: 10px;
                    background: ${colors[Math.floor(Math.random() * colors.length)]};
                    top: -10px;
                    left: ${Math.random() * 100}vw;
                    z-index: 10000;
                    animation: confetti-fall 3s linear forwards;
                `;
                
                document.body.appendChild(confetti);
                
                setTimeout(() => {
                    document.body.removeChild(confetti);
                }, 3000);
            }, i * 50);
        }
    }

    // Initialize UI
    init() {
        this.loadTheme();
        this.adjustForMobile();
        this.setupCardHoverEffects();
        
        // Load sound preference
        this.soundEnabled = localStorage.getItem('uno-sound-enabled') !== 'false';
        
        // Handle window resize
        window.addEventListener('resize', () => {
            this.adjustForMobile();
        });
    }
}

// Add confetti animation CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes confetti-fall {
        0% {
            transform: translateY(-100vh) rotate(0deg);
            opacity: 1;
        }
        100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
        }
    }
    
    .notification {
        font-family: 'Inter', sans-serif;
        font-weight: 500;
    }
    
    .game-message {
        text-align: center;
        font-weight: 600;
        padding: 0.5rem;
        border-radius: 8px;
        margin: 1rem 0;
    }
    
    .game-message.info {
        background: rgba(52, 152, 219, 0.2);
        color: #3498db;
    }
    
    .game-message.success {
        background: rgba(39, 174, 96, 0.2);
        color: #27ae60;
    }
    
    .game-message.warning {
        background: rgba(241, 196, 15, 0.2);
        color: #f1c40f;
    }
    
    .game-message.error {
        background: rgba(231, 76, 60, 0.2);
        color: #e74c3c;
    }
`;
document.head.appendChild(style);

// Export for use in other modules
window.UIManager = UIManager;

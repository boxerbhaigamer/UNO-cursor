class VoiceChat {
    constructor() {
        this.localStream = null;
        this.peerConnections = new Map();
        this.isMuted = false;
        this.isEnabled = false;
        this.audioContext = null;
        this.analyser = null;
        this.microphone = null;
        this.dataArray = null;
        this.animationId = null;
        
        this.init();
    }

    async init() {
        try {
            // Request microphone access
            this.localStream = await navigator.mediaDevices.getUserMedia({ 
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true
                } 
            });
            
            this.setupAudioContext();
            this.setupEventListeners();
            this.updateUI();
            
        } catch (error) {
            console.error('Error accessing microphone:', error);
            this.showMicrophoneError();
        }
    }

    setupAudioContext() {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.analyser = this.audioContext.createAnalyser();
        this.microphone = this.audioContext.createMediaStreamSource(this.localStream);
        
        this.analyser.fftSize = 256;
        this.microphone.connect(this.analyser);
        
        const bufferLength = this.analyser.frequencyBinCount;
        this.dataArray = new Uint8Array(bufferLength);
    }

    setupEventListeners() {
        // Mute button
        const muteBtn = document.getElementById('mute-btn');
        if (muteBtn) {
            muteBtn.addEventListener('click', () => this.toggleMute());
        }

        // Push to talk
        const pushToTalkBtn = document.getElementById('push-to-talk-btn');
        if (pushToTalkBtn) {
            pushToTalkBtn.addEventListener('mousedown', () => this.startPushToTalk());
            pushToTalkBtn.addEventListener('mouseup', () => this.stopPushToTalk());
            pushToTalkBtn.addEventListener('mouseleave', () => this.stopPushToTalk());
        }

        // Voice toggle
        const voiceToggle = document.getElementById('voice-toggle');
        if (voiceToggle) {
            voiceToggle.addEventListener('click', () => this.toggleVoiceChat());
        }
    }

    async toggleVoiceChat() {
        this.isEnabled = !this.isEnabled;
        
        if (this.isEnabled) {
            await this.startVoiceChat();
        } else {
            this.stopVoiceChat();
        }
        
        this.updateUI();
    }

    async startVoiceChat() {
        if (!this.localStream) return;
        
        // In a real implementation, you'd establish peer connections here
        // For now, we'll just show the voice overlay
        this.showVoiceOverlay();
        this.startVoiceActivityDetection();
    }

    stopVoiceChat() {
        this.hideVoiceOverlay();
        this.stopVoiceActivityDetection();
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        
        if (this.localStream) {
            this.localStream.getAudioTracks().forEach(track => {
                track.enabled = !this.isMuted;
            });
        }
        
        this.updateUI();
    }

    startPushToTalk() {
        if (this.localStream) {
            this.localStream.getAudioTracks().forEach(track => {
                track.enabled = true;
            });
        }
    }

    stopPushToTalk() {
        if (this.localStream && !this.isMuted) {
            this.localStream.getAudioTracks().forEach(track => {
                track.enabled = false;
            });
        }
    }

    startVoiceActivityDetection() {
        if (!this.analyser) return;
        
        const detectVoice = () => {
            this.analyser.getByteFrequencyData(this.dataArray);
            
            // Calculate average volume
            const average = this.dataArray.reduce((a, b) => a + b) / this.dataArray.length;
            
            // Update voice activity indicator
            this.updateVoiceActivity(average > 30);
            
            if (this.isEnabled) {
                this.animationId = requestAnimationFrame(detectVoice);
            }
        };
        
        detectVoice();
    }

    stopVoiceActivityDetection() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    updateVoiceActivity(isSpeaking) {
        const voiceOverlay = document.getElementById('voice-chat-overlay');
        if (voiceOverlay) {
            if (isSpeaking) {
                voiceOverlay.classList.add('speaking');
            } else {
                voiceOverlay.classList.remove('speaking');
            }
        }
    }

    showVoiceOverlay() {
        const voiceOverlay = document.getElementById('voice-chat-overlay');
        if (voiceOverlay) {
            voiceOverlay.classList.remove('hidden');
        }
    }

    hideVoiceOverlay() {
        const voiceOverlay = document.getElementById('voice-chat-overlay');
        if (voiceOverlay) {
            voiceOverlay.classList.add('hidden');
        }
    }

    updateUI() {
        const muteBtn = document.getElementById('mute-btn');
        const voiceToggle = document.getElementById('voice-toggle');
        
        if (muteBtn) {
            muteBtn.textContent = this.isMuted ? '🔇' : '🎤';
            muteBtn.disabled = !this.isEnabled;
        }
        
        if (voiceToggle) {
            voiceToggle.textContent = this.isEnabled ? '🎤' : '🔇';
            voiceToggle.style.background = this.isEnabled ? '#27ae60' : '#e74c3c';
        }
    }

    showMicrophoneError() {
        // Show error notification
        const notification = document.createElement('div');
        notification.className = 'notification notification-error';
        notification.textContent = 'Microphone access denied. Voice chat will not be available.';
        
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            background: '#e74c3c',
            color: 'white',
            padding: '1rem 1.5rem',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            zIndex: '10000'
        });
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 5000);
    }

    // WebRTC peer connection methods (simplified)
    async createPeerConnection(playerId) {
        const configuration = {
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' }
            ]
        };
        
        const peerConnection = new RTCPeerConnection(configuration);
        
        // Add local stream
        if (this.localStream) {
            this.localStream.getTracks().forEach(track => {
                peerConnection.addTrack(track, this.localStream);
            });
        }
        
        // Handle remote stream
        peerConnection.ontrack = (event) => {
            this.handleRemoteStream(playerId, event.streams[0]);
        };
        
        // Handle ICE candidates
        peerConnection.onicecandidate = (event) => {
            if (event.candidate) {
                // Send candidate to other player
                this.sendIceCandidate(playerId, event.candidate);
            }
        };
        
        this.peerConnections.set(playerId, peerConnection);
        return peerConnection;
    }

    handleRemoteStream(playerId, stream) {
        // Create audio element for remote stream
        const audio = document.createElement('audio');
        audio.srcObject = stream;
        audio.autoplay = true;
        audio.volume = 0.8;
        
        // Add to voice participants
        const participants = document.querySelector('.voice-participants');
        if (participants) {
            const participant = document.createElement('div');
            participant.className = 'voice-participant';
            participant.dataset.playerId = playerId;
            participant.textContent = '🎤';
            participants.appendChild(participant);
        }
    }

    sendIceCandidate(playerId, candidate) {
        // In a real implementation, you'd send this through your socket connection
        console.log('Sending ICE candidate to', playerId, candidate);
    }

    // Cleanup
    cleanup() {
        if (this.localStream) {
            this.localStream.getTracks().forEach(track => track.stop());
        }
        
        this.peerConnections.forEach(pc => pc.close());
        this.peerConnections.clear();
        
        if (this.audioContext) {
            this.audioContext.close();
        }
        
        this.stopVoiceActivityDetection();
    }
}

// Export for use in other modules
window.VoiceChat = VoiceChat;

// ========================================
// SUPABASE CLIENT & CONFIGURATION
// ========================================

const SUPABASE_URL = 'https://bpyvfxciddwdkyszcpxp.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJweXZmeGNpZGR3ZGt5c3pjcHhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwMzMzNzIsImV4cCI6MjA4MjYwOTM3Mn0._tnaYTTbgw7c1dvkXjn319RMSFOh5PDaxPObs6PABMk';

// Create Supabase client - use different name to avoid conflict with global 'supabase' library
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// ========================================
// APPLICATION STATE
// ========================================

const appState = {
    currentView: 'home',
    currentRoomCode: null,
    currentRoomId: null,
    currentPlayer: {
        id: null,
        name: null,
        team: null,
        role: null
    },
    gameState: {
        currentTeam: 'red',
        redScore: 9,
        blueScore: 8,
        board: [],
        status: 'lobby' // lobby, playing, finished
    },
    mode: 'standard', // 'standard', 'duo'
    realtimeChannel: null
};

// ========================================
// VIEW MANAGEMENT
// ========================================

function showView(viewName) {
    // Hide all views
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });

    // Show requested view
    const view = document.getElementById(`${viewName}-view`);
    if (view) {
        view.classList.add('active');
        appState.currentView = viewName;
    }
}

function toggleMode(radio) {
    document.querySelectorAll('.mode-card').forEach(card => card.classList.remove('active'));
    radio.closest('.mode-card').classList.add('active');
}

function showLoading(show = true) {
    const loading = document.getElementById('loading');
    if (show) {
        loading.classList.add('active');
    } else {
        loading.classList.remove('active');
    }
}

function showModal(title, message) {
    const modal = document.getElementById('victory-modal');
    document.getElementById('victory-title').textContent = title;
    document.getElementById('victory-message').textContent = message;
    modal.classList.add('active');
}

function hideModal() {
    document.getElementById('victory-modal').classList.remove('active');
}

// ========================================
// ROOM MANAGEMENT
// ========================================

function generateRoomCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let code = '';
    for (let i = 0; i < 4; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

async function createRoom() {
    try {
        showLoading(true);

        const roomCode = generateRoomCode();
        const mode = document.querySelector('input[name="game-mode"]:checked').value;

        // Create room in database
        const { data: room, error } = await supabaseClient
            .from('codenames_rooms')
            .insert({
                code: roomCode,
                mode: mode,
                current_team: Math.random() < 0.5 ? 'red' : 'blue',
                red_score: 9,
                blue_score: mode === 'duo' ? 9 : 8, // Duo: 9 cartes chacun, Standard: 8/9 selon qui commence (ajusté après création si besoin)
                status: 'lobby'
            })
            .select()
            .single();

        if (error) throw error;

        appState.mode = room.mode; // Mise à jour de l'état local !
        appState.currentRoomCode = roomCode;
        appState.currentRoomId = room.id;

        // Show lobby
        document.getElementById('current-room-code').textContent = roomCode;
        document.getElementById('name-selection').style.display = 'block';
        showView('lobby');

        showLoading(false);
    } catch (error) {
        console.error('Error creating room:', error);
        alert('Erreur lors de la création de la salle. Veuillez réessayer.');
        showLoading(false);
    }
}

async function joinRoom(roomCode) {
    try {
        showLoading(true);

        // Check if room exists
        const { data: room, error } = await supabaseClient
            .from('codenames_rooms')
            .select('*')
            .eq('code', roomCode.toUpperCase())
            .single();

        if (error || !room) {
            throw new Error('Salle introuvable');
        }

        appState.currentRoomCode = roomCode.toUpperCase();
        appState.currentRoomId = room.id;

        // Load room state
        appState.gameState.currentTeam = room.current_team;
        appState.gameState.redScore = room.red_score;
        appState.gameState.blueScore = room.blue_score;
        appState.gameState.status = room.status;
        appState.mode = room.mode || 'standard';

        // Show lobby
        document.getElementById('current-room-code').textContent = roomCode.toUpperCase();
        document.getElementById('name-selection').style.display = 'block';
        showView('lobby');

        // Load existing players
        await loadPlayers();

        // Subscribe to realtime updates
        subscribeToRoom(appState.currentRoomId);

        showLoading(false);
    } catch (error) {
        console.error('Error joining room:', error);
        alert(error.message || 'Impossible de rejoindre la salle');
        showLoading(false);
    }
}

async function setPlayerName(name) {
    try {
        if (!name || name.trim().length === 0) {
            alert('Veuillez entrer un nom valide');
            return;
        }

        appState.currentPlayer.name = name.trim();

        // Add player to database
        const { data: player, error } = await supabaseClient
            .from('codenames_players')
            .insert({
                room_id: appState.currentRoomId,
                username: appState.currentPlayer.name,
                team: null,
                role: null,
                is_host: false,
                online: true
            })
            .select()
            .single();

        if (error) throw error;

        appState.currentPlayer.id = player.id;

        // Hide name selection
        document.getElementById('name-selection').style.display = 'none';

        // Load all players
        await loadPlayers();

        // Subscribe to realtime if not already subscribed
        if (!appState.realtimeChannel) {
            subscribeToRoom(appState.currentRoomId);
        }
    } catch (error) {
        console.error('Error setting player name:', error);
        alert('Erreur lors de l\'ajout du joueur');
    }
}

async function loadPlayers() {
    try {
        const { data: players, error } = await supabaseClient
            .from('codenames_players')
            .select('*')
            .eq('room_id', appState.currentRoomId);

        if (error) throw error;

        // Clear player displays
        document.getElementById('red-spymaster').innerHTML = '<button class="join-role-btn" data-team="red" data-role="spymaster">Devenir Maître-Espion</button>';
        document.getElementById('blue-spymaster').innerHTML = '<button class="join-role-btn" data-team="blue" data-role="spymaster">Devenir Maître-Espion</button>';
        document.getElementById('red-agents').innerHTML = '<button class="join-role-btn" data-team="red" data-role="operative">Rejoindre les Agents</button>';
        document.getElementById('blue-agents').innerHTML = '<button class="join-role-btn" data-team="blue" data-role="operative">Rejoindre les Agents</button>';

        // Hide agents section in Duo mode
        if (appState.mode === 'duo') {
            document.querySelectorAll('.role-section').forEach(section => {
                if (section.querySelector('h3').textContent.includes('Agents')) {
                    section.style.display = 'none';
                }
            });
        } else {
            document.querySelectorAll('.role-section').forEach(section => {
                if (section.querySelector('h3').textContent.includes('Agents')) {
                    section.style.display = 'block';
                }
            });
        }

        // Display players
        players.forEach(player => {
            if (player.team && player.role) {
                addPlayerToDisplay(player);
            }
        });

        // Re-attach event listeners
        attachRoleButtonListeners();

        // Check if we can start the game
        checkCanStartGame(players);
    } catch (error) {
        console.error('Error loading players:', error);
    }
}

function addPlayerToDisplay(player) {
    const isCurrentPlayer = player.id === appState.currentPlayer.id;
    const badge = document.createElement('div');
    badge.className = `player-badge ${isCurrentPlayer ? 'you' : ''}`;
    badge.innerHTML = `
        <span>${player.username}${isCurrentPlayer ? ' (Vous)' : ''}</span>
        ${player.role === 'spymaster' ? '🕵️' : ''}
    `;

    const containerId = `${player.team}-${player.role === 'spymaster' ? 'spymaster' : 'agents'}`;
    const container = document.getElementById(containerId);

    if (player.role === 'spymaster') {
        container.innerHTML = '';
        container.appendChild(badge);
    } else {
        // Remove the join button if it exists
        const joinBtn = container.querySelector('.join-role-btn');
        if (joinBtn && container.children.length === 1) {
            container.removeChild(joinBtn);
        }
        container.appendChild(badge);
    }
}

function checkCanStartGame(players) {
    // Need at least one spymaster per team
    const redSpymaster = players.some(p => p.team === 'red' && p.role === 'spymaster');
    const blueSpymaster = players.some(p => p.team === 'blue' && p.role === 'spymaster');

    let canStart = false;

    if (appState.mode === 'duo') {
        // Duo mode: just need 2 spymasters (one per team)
        canStart = redSpymaster && blueSpymaster;

        // Update UI text to indicate Duo mode requirements
        const btnText = canStart ? "🎯 Démarrer le Duo" : "En attente de 2 Maître-Espions...";
        const startBtn = document.getElementById('start-game-btn');
        if (startBtn.textContent.includes('Démarrer')) {
            // Only update if we are not already clicking it or something
        }
    } else {
        // Standard mode: need spymasters AND agents
        const redAgent = players.some(p => p.team === 'red' && p.role === 'operative');
        const blueAgent = players.some(p => p.team === 'blue' && p.role === 'operative');
        canStart = redSpymaster && blueSpymaster && redAgent && blueAgent;
    }

    document.getElementById('start-game-btn').disabled = !canStart;
}

async function assignRole(team, role) {
    try {
        if (!appState.currentPlayer.id) {
            alert('Veuillez d\'abord entrer votre nom');
            return;
        }

        const { error } = await supabaseClient
            .from('codenames_players')
            .update({
                team: team,
                role: role
            })
            .eq('id', appState.currentPlayer.id);

        if (error) throw error;

        appState.currentPlayer.team = team;
        appState.currentPlayer.role = role;

        // Reload players to update display
        await loadPlayers();
    } catch (error) {
        console.error('Error assigning role:', error);
        alert('Erreur lors de l\'assignation du rôle');
    }
}

async function startGame() {
    try {
        showLoading(true);

        // Create room in database first to get the ID, but we do that in createRoom
        // Here we just update status

        // 1. Clear any existing board (prevent duplicates/race conditions)
        await supabaseClient
            .from('codenames_board')
            .delete()
            .eq('room_id', appState.currentRoomId);

        // 2. Generate board
        await generateBoard();

        // 3. Update room status
        const { error } = await supabaseClient
            .from('codenames_rooms')
            .update({ status: 'playing' })
            .eq('id', appState.currentRoomId);

        if (error) throw error;

        // Show game view
        showGameView();

        showLoading(false);
    } catch (error) {
        console.error('Error starting game:', error);
        alert('Erreur lors du démarrage de la partie');
        showLoading(false);
    }
}

function showGameView() {
    // Update room code display
    document.getElementById('game-room-code').textContent = appState.currentRoomCode;

    // Update player role display
    const roleText = `Vous êtes: ${appState.currentPlayer.role === 'spymaster' ? 'Maître-Espion' : 'Agent'} - Équipe ${appState.currentPlayer.team === 'red' ? 'Rouge' : 'Bleue'}`;
    document.getElementById('player-role-text').textContent = roleText;

    // Update scores
    updateScoresDisplay();

    // Update turn indicator
    updateTurnDisplay();

    // Enable/disable end turn button
    const canEndTurn = appState.currentPlayer.team === appState.gameState.currentTeam &&
        appState.currentPlayer.role === 'spymaster';
    document.getElementById('end-turn-btn').disabled = !canEndTurn;

    // Render board
    renderBoard();

    showView('game');
}

async function leaveRoom() {
    try {
        if (appState.currentPlayer.id) {
            // Delete player from room
            await supabaseClient
                .from('codenames_players')
                .delete()
                .eq('id', appState.currentPlayer.id);
        }

        // Unsubscribe from realtime
        if (appState.realtimeChannel) {
            supabaseClient.removeChannel(appState.realtimeChannel);
            appState.realtimeChannel = null;
        }

        // Reset state
        appState.currentRoomCode = null;
        appState.currentRoomId = null;
        appState.currentPlayer = { id: null, name: null, team: null, role: null };
        appState.gameState = {
            currentTeam: 'red',
            redScore: 9,
            blueScore: 8,
            board: [],
            status: 'waiting'
        };

        // Clear input
        document.getElementById('room-code-input').value = '';

        showView('home');
    } catch (error) {
        console.error('Error leaving room:', error);
        showView('home');
    }
}

// ========================================
// EVENT LISTENERS
// ========================================

function attachRoleButtonListeners() {
    document.querySelectorAll('.join-role-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const team = btn.dataset.team;
            const role = btn.dataset.role;
            assignRole(team, role);
        });
    });
}

// ========================================
// INITIALIZATION
// ========================================

// Define initialization function
function initializeApp() {
    // Home view events
    document.getElementById('create-room-btn').addEventListener('click', createRoom);

    document.getElementById('join-room-btn').addEventListener('click', () => {
        const code = document.getElementById('room-code-input').value.trim();
        if (code.length === 4) {
            joinRoom(code);
        } else {
            alert('Veuillez entrer un code à 4 lettres');
        }
    });

    // Allow Enter key to join room
    document.getElementById('room-code-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            document.getElementById('join-room-btn').click();
        }
    });

    // Lobby view events
    document.getElementById('set-name-btn').addEventListener('click', () => {
        const name = document.getElementById('player-name-input').value;
        setPlayerName(name);
    });

    document.getElementById('player-name-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            document.getElementById('set-name-btn').click();
        }
    });

    document.getElementById('start-game-btn').addEventListener('click', startGame);
    document.getElementById('leave-lobby-btn').addEventListener('click', leaveRoom);

    // Game view events
    document.getElementById('end-turn-btn').addEventListener('click', endTurn);
    document.getElementById('leave-game-btn').addEventListener('click', leaveRoom);

    // Modal events
    document.getElementById('close-modal-btn').addEventListener('click', () => {
        hideModal();
        leaveRoom();
    });

    // Initial role button listeners
    attachRoleButtonListeners();

    // Auto-refresh when coming back to tab
    document.addEventListener('visibilitychange', async () => {
        if (document.visibilityState === 'visible' && appState.currentRoomId) {
            console.log('🔄 Tab visible, refreshing state...');

            // Re-fetch room status
            const { data: room } = await supabaseClient
                .from('codenames_rooms')
                .select('*')
                .eq('id', appState.currentRoomId)
                .single();

            if (room) {
                appState.gameState.currentTeam = room.current_team;
                appState.gameState.redScore = room.red_score;
                appState.gameState.blueScore = room.blue_score;
                appState.gameState.status = room.status;
                appState.mode = room.mode || 'standard';

                // If game started while away
                if (appState.currentView === 'lobby' && room.status === 'playing') {
                    await loadBoard();
                    showGameView();
                } else if (appState.currentView === 'game') {
                    // Refresh board state (in case reveals happened)
                    await loadBoard();
                    updateScoresDisplay();
                    updateTurnDisplay();

                    // Force re-render to update spymaster view if needed
                    renderBoard();
                }

                // Refresh players (in case online status changed or new players)
                if (appState.currentView === 'lobby') {
                    await loadPlayers();
                }
            }
        }
    });

    // Periodic backup polling to catch missed realtime events
    setInterval(async () => {
        // Only poll if we're in an active game
        if (appState.currentRoomId && appState.currentView === 'game' && document.visibilityState === 'visible') {
            const { data: room } = await supabaseClient
                .from('codenames_rooms')
                .select('red_score, blue_score, current_team, status')
                .eq('id', appState.currentRoomId)
                .single();

            if (room) {
                // Check if anything changed
                const changed =
                    room.red_score !== appState.gameState.redScore ||
                    room.blue_score !== appState.gameState.blueScore ||
                    room.current_team !== appState.gameState.currentTeam ||
                    room.status !== appState.gameState.status;

                if (changed) {
                    console.log('⚠️ State desync detected by polling, refreshing...');
                    appState.gameState.redScore = room.red_score;
                    appState.gameState.blueScore = room.blue_score;
                    appState.gameState.currentTeam = room.current_team;
                    appState.gameState.status = room.status;

                    // Reload board to catch any missed card reveals
                    await loadBoard();
                    updateScoresDisplay();
                    updateTurnDisplay();
                }
            }
        }
    }, 10000); // Poll every 10 seconds

    console.log('✅ Codenames app initialized');
}

// Run initialization when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    // DOM already loaded
    initializeApp();
}

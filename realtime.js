// ========================================
// SUPABASE REALTIME INTEGRATION
// ========================================

function subscribeToRoom(roomId) {
    // Unsubscribe from previous channel if exists
    if (appState.realtimeChannel) {
        supabaseClient.removeChannel(appState.realtimeChannel);
    }

    // Create a channel for this room
    const channel = supabaseClient.channel(`room:${roomId}`, {
        config: {
            broadcast: { self: false }
        }
    });

    // Subscribe to database changes for this room

    // Listen to player changes
    channel.on(
        'postgres_changes',
        {
            event: '*',
            schema: 'public',
            table: 'codenames_players',
            filter: `room_id=eq.${roomId}`
        },
        (payload) => {
            console.log('Player change:', payload);
            handlePlayerChange(payload);
        }
    );

    // Listen to room changes (turn, scores, status)
    channel.on(
        'postgres_changes',
        {
            event: 'UPDATE',
            schema: 'public',
            table: 'codenames_rooms',
            filter: `id=eq.${roomId}`
        },
        (payload) => {
            console.log('Room change:', payload);
            handleRoomChange(payload);
        }
    );

    // Listens to board changes (UPDATE sur carte individuelle)
    channel.on(
        'postgres_changes',
        {
            event: 'UPDATE',
            schema: 'public',
            table: 'codenames_board',
            filter: `room_id=eq.${roomId}`
        },
        (payload) => {
            console.log('Board change:', payload);
            handleBoardChange(payload);
        }
    );

    // Subscribe to the channel
    channel.subscribe((status) => {
        if (status === 'SUBSCRIBED') {
            console.log('✅ Connected to realtime channel');
        }
    });

    appState.realtimeChannel = channel;
}

// ========================================
// REALTIME EVENT HANDLERS
// ========================================

async function handlePlayerChange(payload) {
    // Reload players when someone joins/leaves or changes role
    if (appState.currentView === 'lobby') {
        await loadPlayers();
    }
}

function handleRoomChange(payload) {
    const newData = payload.new;
    const oldData = payload.old;

    console.log('🔄 Room change detected:', { old: oldData, new: newData });

    // Update local state
    appState.gameState.currentTeam = newData.current_team;
    appState.gameState.redScore = newData.red_score;
    appState.gameState.blueScore = newData.blue_score;
    appState.gameState.status = newData.status;

    // Update UI based on current view
    if (appState.currentView === 'game') {
        // Always update scores and turn display
        updateScoresDisplay();
        updateTurnDisplay();

        // Re-render board if turn changed (important for duo mode visibility)
        if (oldData && oldData.current_team !== newData.current_team) {
            console.log('🔄 Turn changed, re-rendering board');
            renderBoard();
        }

        // Update end turn button state
        const canEndTurn = appState.currentPlayer.team === appState.gameState.currentTeam &&
            appState.currentPlayer.role === 'spymaster';
        document.getElementById('end-turn-btn').disabled = !canEndTurn;

        // Check if game ended (Status changed OR Score reached 0)
        if (appState.gameState.status !== 'finished') {
            if (newData.status === 'finished') {
                // Game marked finished in DB
                if (newData.red_score <= 0) {
                    endGame('red', 'complete', false);
                } else if (newData.blue_score <= 0) {
                    endGame('blue', 'complete', false);
                }
            } else if (newData.red_score <= 0) {
                // Red won by score (reactive update)
                endGame('red', 'complete', false);
            } else if (newData.blue_score <= 0) {
                // Blue won by score (reactive update)
                endGame('blue', 'complete', false);
            }
        }
    } else if (appState.currentView === 'lobby' && newData.status === 'playing') {
        // Game started by another player
        console.log('🎮 Game started by another player, loading board...');
        loadBoard().then(() => {
            showGameView();
        });
    }
}

async function handleBoardChange(payload) {
    const newCard = payload.new;

    console.log('🃏 Board change detected:', newCard);

    // Find card in local state
    const localCard = appState.gameState.board.find(c => c.position === newCard.position);

    if (localCard) {
        // Update local state
        localCard.revealed = newCard.is_revealed;

        // Render update
        if (appState.currentView === 'game') {
            renderBoard();

            // Force refresh of room state to sync scores
            const { data: roomData } = await supabaseClient
                .from('codenames_rooms')
                .select('red_score, blue_score, current_team, status')
                .eq('id', appState.currentRoomId)
                .single();

            if (roomData) {
                appState.gameState.redScore = roomData.red_score;
                appState.gameState.blueScore = roomData.blue_score;
                appState.gameState.currentTeam = roomData.current_team;
                appState.gameState.status = roomData.status;

                // Update displays
                updateScoresDisplay();
                updateTurnDisplay();
            }

            // Check for game end conditions if it was an assassin reveal
            if (newCard.is_revealed && (newCard.color === 'black' || newCard.color === 'black_red' || newCard.color === 'black_blue')) {
                const winningTeam = appState.gameState.currentTeam === 'red' ? 'blue' : 'red';
                showModal(
                    '💀 Assassin !',
                    `L'équipe ${appState.gameState.currentTeam === 'red' ? 'Rouge' : 'Bleue'} a trouvé l'assassin. Victoire des ${winningTeam === 'red' ? 'Rouges' : 'Bleus'} !`
                );
            }
        }
    }
}

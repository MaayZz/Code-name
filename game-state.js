// ========================================
// GAME STATE MANAGEMENT
// ========================================

async function switchTurn() {
    try {
        // Switch the current team
        appState.gameState.currentTeam = appState.gameState.currentTeam === 'red' ? 'blue' : 'red';

        // Update in database
        const { error } = await supabaseClient
            .from('codenames_rooms')
            .update({ current_team: appState.gameState.currentTeam })
            .eq('id', appState.currentRoomId);

        if (error) throw error;

        // Update UI
        updateTurnDisplay();

        // Update end turn button state
        const canEndTurn = appState.currentPlayer.team === appState.gameState.currentTeam &&
            appState.currentPlayer.role === 'spymaster';
        document.getElementById('end-turn-btn').disabled = !canEndTurn;
    } catch (error) {
        console.error('Error switching turn:', error);
    }
}

async function endTurn() {
    // Only spymaster of current team can end turn
    if (appState.currentPlayer.role !== 'spymaster') return;
    if (appState.currentPlayer.team !== appState.gameState.currentTeam) return;

    await switchTurn();
}

function updateTurnDisplay() {
    const turnTeamElement = document.getElementById('turn-team');
    const turnDisplay = document.getElementById('current-turn');

    const teamName = appState.gameState.currentTeam === 'red' ? 'Rouge' : 'Bleue';
    turnTeamElement.textContent = teamName;

    // Update styling
    turnDisplay.classList.remove('red', 'blue');
    turnDisplay.classList.add(appState.gameState.currentTeam);
}

async function endGame(winningTeam, reason, shouldUpdateDB = true) {
    try {
        if (shouldUpdateDB) {
            // Update room status
            const { error } = await supabaseClient
                .from('codenames_rooms')
                .update({ status: 'finished' })
                .eq('id', appState.currentRoomId);

            if (error) throw error;
        }

        appState.gameState.status = 'finished';

        // Show victory modal
        let title, message;

        if (reason === 'assassin') {
            const losingTeam = winningTeam === 'red' ? 'Bleue' : 'Rouge';
            title = '💀 Assassin révélé !';
            message = `L'équipe ${losingTeam} a révélé l'assassin ! L'équipe ${winningTeam === 'red' ? 'Rouge' : 'Bleue'} remporte la victoire !`;
        } else {
            title = '🎉 Victoire !';
            message = `L'équipe ${winningTeam === 'red' ? 'Rouge' : 'Bleue'} a trouvé tous ses mots et remporte la partie !`;
        }

        showModal(title, message);
    } catch (error) {
        console.error('Error ending game:', error);
    }
}

async function resetGame() {
    try {
        showLoading(true);

        // Delete old board
        await supabaseClient
            .from('codenames_board')
            .delete()
            .eq('room_id', appState.currentRoomId);

        // Reset room state
        await supabaseClient
            .from('codenames_rooms')
            .update({
                current_team: 'red',
                red_score: 9,
                blue_score: 8,
                status: 'lobby'
            })
            .eq('id', appState.currentRoomId);

        // Reset local state
        appState.gameState = {
            currentTeam: 'red',
            redScore: 9,
            blueScore: 8,
            board: [],
            status: 'lobby'
        };

        showLoading(false);
        showView('lobby');
    } catch (error) {
        console.error('Error resetting game:', error);
        showLoading(false);
    }
}

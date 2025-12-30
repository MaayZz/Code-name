// ========================================
// GAME BOARD GENERATION & RENDERING
// ========================================

async function generateBoard() {
    try {
        // Fetch 25 random words from library
        const { data: words, error } = await supabaseClient
            .from('codenames_library')
            .select('word')
            .limit(1000); // Get a large pool to randomize from

        if (error) throw error;

        // Shuffle and take 25
        const shuffled = words.sort(() => 0.5 - Math.random());
        const selectedWords = shuffled.slice(0, 25);

        // Determine which team starts (already set in room as 'red')
        const startingTeam = appState.gameState.currentTeam;

        let cardTypes;

        if (appState.mode === 'duo') {
            // DUO MODE DISTRIBUTION (User Request: 2 different assassins)
            // 9 Red, 9 Blue, 1 Assassin Red (visible to Red), 1 Assassin Blue (visible to Blue), 5 Neutral
            cardTypes = [
                ...Array(9).fill('red'),
                ...Array(9).fill('blue'),
                'black_red',  // Assassin visible to Red Spymaster
                'black_blue', // Assassin visible to Blue Spymaster
                ...Array(5).fill('neutral')
            ];
        } else {
            // STANDARD MODE DISTRIBUTION
            cardTypes = [
                ...Array(startingTeam === 'red' ? 9 : 8).fill('red'),
                ...Array(startingTeam === 'blue' ? 9 : 8).fill('blue'),
                'black',
                ...Array(7).fill('neutral')
            ];
        }

        // Shuffle card types
        const shuffledTypes = cardTypes.sort(() => 0.5 - Math.random());

        // Create board array for inserts (25 rows)
        const boardRows = selectedWords.map((wordObj, index) => ({
            room_id: appState.currentRoomId,
            word: wordObj.word,
            color: shuffledTypes[index],
            is_revealed: false,
            position: index
        }));

        // Save board to database (insert 25 rows)
        const { error: boardError } = await supabaseClient
            .from('codenames_board')
            .insert(boardRows);

        if (boardError) throw boardError;

        // Update local state (convert to format expected by UI)
        appState.gameState.board = boardRows.map(row => ({
            id: null, // we don't need IDs locally for now
            word: row.word,
            type: row.color, // map color -> type for UI compatibility
            revealed: row.is_revealed,
            position: row.position
        }));

        return appState.gameState.board;
    } catch (error) {
        console.error('Error generating board:', error);
        throw error;
    }
}

async function loadBoard() {
    try {
        const { data: cards, error } = await supabaseClient
            .from('codenames_board')
            .select('*')
            .eq('room_id', appState.currentRoomId)
            .order('position', { ascending: true });

        if (error) throw error;

        // Map DB rows to UI format
        appState.gameState.board = cards.map(card => ({
            id: card.id,
            word: card.word,
            type: card.color,
            revealed: card.is_revealed, // DB: is_revealed -> UI: revealed
            position: card.position
        }));

        renderBoard();
    } catch (error) {
        console.error('Error loading board:', error);
    }
}

function renderBoard() {
    const boardElement = document.getElementById('game-board');
    boardElement.innerHTML = '';

    const isSpymaster = appState.currentPlayer.role === 'spymaster';

    appState.gameState.board.forEach((card, index) => {
        const cardElement = document.createElement('div');
        cardElement.className = 'card-item';

        // Add spymaster view class (shows transparent colors)
        if (isSpymaster && !card.revealed) {
            let cssType = card.type;

            // DUO MODE VISIBILITY LOGIC
            if (appState.mode === 'duo') {
                // In Duo mode, you only see YOUR team's cards (which you want the other person to guess)
                // You should NOT see the other team's cards (which you will be guessing)
                const myTeam = appState.currentPlayer.team;

                if (cssType === myTeam) {
                    // See my own color
                    cssType = card.type;
                } else if (cssType === `black_${myTeam}`) {
                    // See my specific assassin
                    cssType = 'assassin';
                } else {
                    // Hide everything else (enemy words, enemy assassin, neutral)
                    cssType = 'neutral';
                }
            } else {
                // STANDARD MODE: See everything
                cssType = card.type === 'black' ? 'assassin' : card.type;
            }

            cardElement.classList.add('spymaster-view', `type-${cssType}`);
        }

        // Add revealed class if card is revealed
        if (card.revealed) {
            let cssType = card.type;
            // Normalize assassin types for CSS
            if (cssType === 'black' || cssType === 'black_red' || cssType === 'black_blue') {
                cssType = 'assassin';
            }
            cardElement.classList.add('revealed', `type-${cssType}`);
        }

        // Add word
        const wordElement = document.createElement('span');
        wordElement.className = 'word';
        wordElement.textContent = card.word.toUpperCase();
        cardElement.appendChild(wordElement);

        // Add click handler (pass ID if available, or index/position)
        cardElement.addEventListener('click', () => handleCardClick(index));

        boardElement.appendChild(cardElement);
    });
}

async function handleCardClick(cardIndex) {
    const card = appState.gameState.board[cardIndex];

    // Don't allow clicking revealed cards
    if (card.revealed) return;

    // VALIDATION LOGIC DEPENDING ON MODE
    if (appState.mode === 'duo') {
        // DUO MODE: 
        // If it's Red Team's turn -> Red Spymaster gave clue -> Blue Spymaster guesses (clicks)
        // If it's Blue Team's turn -> Blue Spymaster gave clue -> Red Spymaster guesses (clicks)

        // 1. Must be a Spymaster
        if (appState.currentPlayer.role !== 'spymaster') return;

        // 2. Must be the OPPOSITE team of the current turn
        if (appState.gameState.currentTeam === 'red') {
            if (appState.currentPlayer.team !== 'blue') return;
        } else {
            // current team is blue
            if (appState.currentPlayer.team !== 'red') return;
        }

    } else {
        // STANDARD MODE:
        // 1. Only operatives can click
        if (appState.currentPlayer.role !== 'operative') {
            return;
        }

        // 2. Only the current team can click
        if (appState.currentPlayer.team !== appState.gameState.currentTeam) {
            return;
        }
    }

    // Reveal the card
    await revealCard(cardIndex);
}

async function revealCard(cardIndex) {
    try {
        const card = appState.gameState.board[cardIndex];

        // Optimistic UI update
        card.revealed = true;
        renderBoard();

        // Update specific card in database
        // We use position + room_id to identify the card uniquely without needing to track DB IDs strictly in UI
        const { error } = await supabaseClient
            .from('codenames_board')
            .update({ is_revealed: true })
            .eq('room_id', appState.currentRoomId)
            .eq('position', card.position); // Use position to target correct card

        if (error) {
            // Revert on error
            card.revealed = false;
            renderBoard();
            throw error;
        }

        // Check game outcome
        await handleCardReveal(card.type);
    } catch (error) {
        console.error('Error revealing card:', error);
    }
}

async function handleCardReveal(cardType) {
    const currentTeam = appState.gameState.currentTeam;

    // CHECK ASSASSIN (Standard 'black' OR Duo 'black_red'/'black_blue')
    if (cardType === 'black' || cardType === 'black_red' || cardType === 'black_blue') {
        // Game over - current team loses
        const winningTeam = currentTeam === 'red' ? 'blue' : 'red';
        await endGame(winningTeam, 'assassin');
        return;
    }

    if (cardType === currentTeam) {
        // Correct guess - decrease score
        if (currentTeam === 'red') {
            appState.gameState.redScore--;
        } else {
            appState.gameState.blueScore--;
        }

        // Update scores in database
        await updateScores();

        // Check for victory
        if (appState.gameState.redScore <= 0) {
            await endGame('red', 'complete');
            return;
        }
        if (appState.gameState.blueScore <= 0) {
            await endGame('blue', 'complete');
            return;
        }

        // Update UI
        updateScoresDisplay();

        // Team can continue (don't switch turn automatically)
    } else {
        // Wrong guess - switch turn after a short delay
        setTimeout(async () => {
            await switchTurn();
        }, 1500);
    }
}

function updateScoresDisplay() {
    document.getElementById('red-score').textContent = appState.gameState.redScore;
    document.getElementById('blue-score').textContent = appState.gameState.blueScore;
}

async function updateScores() {
    try {
        const { error } = await supabaseClient
            .from('codenames_rooms')
            .update({
                red_score: appState.gameState.redScore,
                blue_score: appState.gameState.blueScore
            })
            .eq('id', appState.currentRoomId);

        if (error) throw error;
    } catch (error) {
        console.error('Error updating scores:', error);
    }
}

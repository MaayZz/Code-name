// ========================================
// GAME BOARD GENERATION & RENDERING
// ========================================

async function generateBoard() {
    try {
        // Fetch words with categories
        const { data: allWords, error } = await supabaseClient
            .from('codenames_library')
            .select('word, category') // Select category too
            .limit(1500);

        if (error) throw error;

        // Group by category
        const byCategory = {};
        allWords.forEach(item => {
            const cat = item.category || 'general';
            if (!byCategory[cat]) byCategory[cat] = [];
            byCategory[cat].push(item.word);
        });

        // Select 25 words with logic: try to get pairs/triplets
        let selectedWords = [];
        const categories = Object.keys(byCategory).sort(() => 0.5 - Math.random()); // Shuffle categories

        // First pass: take 2 words from each random category until we have enough or run out
        for (const cat of categories) {
            if (selectedWords.length >= 25) break;

            const wordsInCat = byCategory[cat].sort(() => 0.5 - Math.random()); // Shuffle words in category
            // Take 2 or 3 words if available
            const countToTake = Math.min(wordsInCat.length, Math.random() < 0.3 ? 3 : 2);

            selectedWords.push(...wordsInCat.slice(0, countToTake).map(w => ({ word: w, category: cat })));
        }

        // If not enough words (rare but possible), fill with random remaining words
        if (selectedWords.length < 25) {
            const usedWords = new Set(selectedWords.map(w => w.word));
            const remainingWords = allWords
                .filter(w => !usedWords.has(w.word))
                .sort(() => 0.5 - Math.random());

            selectedWords.push(...remainingWords.slice(0, 25 - selectedWords.length).map(w => ({ word: w.word, category: w.category })));
        }

        // Shuffle the final selection so categories aren't adjacent
        selectedWords = selectedWords.slice(0, 25).sort(() => 0.5 - Math.random());

        // Determine which team starts
        // We use the room status we just updated in app.js or fetch it? 
        // Actually generateBoard is called from app.js AFTER creating room or updating logic. 
        // But appState.gameState.currentTeam might be old if we just randomized it in DB but didn't update local state yet.
        // Wait, in app.js createRoom: we set appState.mode = room.mode. 
        // We need to make sure we know who starts.
        // For Standard mode: The starting team has 9 cards, the other 8.
        // We should fetch the current room to be sure, OR rely on appState if it was updated.
        // In app.js createRoom -> insert -> selects single -> updates appState.mode but NOT appState.gameState.currentTeam explicitly (it defaults to 'red').
        // We MUST ensure appState.gameState.currentTeam matches the DB.

        // Quick fetch to be safe, or pass as arg. Let's fetch to be robust.
        const { data: roomData } = await supabaseClient
            .from('codenames_rooms')
            .select('current_team')
            .eq('id', appState.currentRoomId)
            .single();

        const startingTeam = roomData ? roomData.current_team : 'red';
        appState.gameState.currentTeam = startingTeam; // Sync local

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
            // Starting team gets 9 cards, other gets 8.
            const redCount = startingTeam === 'red' ? 9 : 8;
            const blueCount = startingTeam === 'blue' ? 9 : 8;

            cardTypes = [
                ...Array(redCount).fill('red'),
                ...Array(blueCount).fill('blue'),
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

    // DEBUG: Log what mode we're in and player info
    console.log('🎨 Rendering board - Mode:', appState.mode, 'Role:', appState.currentPlayer.role, 'Team:', appState.currentPlayer.team);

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

                // DEBUG: Log card type and team
                if (index === 0) {
                    console.log('🔍 DUO Mode - My Team:', myTeam, 'Sample card type:', card.type);
                }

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

    // DEBUG: Log click attempt
    console.log('🖱️ Card click - Mode:', appState.mode, 'Current turn:', appState.gameState.currentTeam, 'Player team:', appState.currentPlayer.team, 'Player role:', appState.currentPlayer.role);

    // VALIDATION LOGIC DEPENDING ON MODE
    if (appState.mode === 'duo') {
        // DUO MODE: 
        // If it's Red Team's turn -> Red Spymaster gave clue -> Blue Spymaster guesses (clicks)
        // If it's Blue Team's turn -> Blue Spymaster gave clue -> Red Spymaster guesses (clicks)

        // 1. Must be a Spymaster
        if (appState.currentPlayer.role !== 'spymaster') {
            console.log('❌ Click rejected: not a spymaster');
            return;
        }

        // 2. Must be the OPPOSITE team of the current turn
        if (appState.gameState.currentTeam === 'red') {
            if (appState.currentPlayer.team !== 'blue') {
                console.log('❌ Click rejected: Red turn, but player is not Blue');
                return;
            }
        } else {
            // current team is blue
            if (appState.currentPlayer.team !== 'red') {
                console.log('❌ Click rejected: Blue turn, but player is not Red');
                return;
            }
        }

        console.log('✅ Click validated for Duo mode');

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

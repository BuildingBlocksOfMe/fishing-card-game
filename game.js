// ゲームの状態
let game = {
    players: [
        { id: 1, score: 0, hand: [], caughtFish: [] },
        { id: 2, score: 0, hand: [], caughtFish: [] }
    ],
    currentPlayer: 0,
    turn: 1,
    currentFish1: null,
    currentFish2: null,
    selectedRod: null,
    selectedBait: null,
    selectedFish: null,
    gameEnded: false,
    winScore: 20,  // 勝利条件を20ポイントに設定
    turnActions: {
        hasDrawnCard: false,
        hasDrawnFish: false,
        hasTriedFishing: false
    }
};

// 魚のデータ
const fishData = [
    { name: '小魚', emoji: '🐟', points: 1, rod: 'basic', bait: 'basic', chance: 0.8 },
    { name: '鯉', emoji: '🐠', points: 3, rod: 'basic', bait: 'bread', chance: 0.6 },
    { name: 'フナ', emoji: '🐟', points: 2, rod: 'medium', bait: 'basic', chance: 0.7 },
    { name: 'ブラックバス', emoji: '🐟', points: 4, rod: 'medium', bait: 'shrimp', chance: 0.5 },
    { name: 'マグロ', emoji: '🐟', points: 7, rod: 'advanced', bait: 'shrimp', chance: 0.2 },
    { name: 'サバ', emoji: '🐟', points: 5, rod: 'advanced', bait: 'basic', chance: 0.4 },
    { name: 'タイ', emoji: '🐟', points: 6, rod: 'advanced', bait: 'bread', chance: 0.3 },
    { name: 'サケ', emoji: '🐟', points: 8, rod: 'advanced', bait: 'shrimp', chance: 0.15 }
];

// 装備のデータ
const equipmentData = {
    rods: [
        { name: '竹竿', type: 'basic', emoji: '🎣' },
        { name: '大竿', type: 'medium', emoji: '🎣' },
        { name: '海竿', type: 'advanced', emoji: '🎣' }
    ],
    baits: [
        { name: 'ミミズ', type: 'basic', emoji: '🐛' },
        { name: 'パン', type: 'bread', emoji: '🍞' },
        { name: 'エビ', type: 'shrimp', emoji: '🦐' }
    ]
};

// 初期化
function initGame() {
    console.log('ゲームを初期化中...');
    
    // 各プレイヤーに初期装備を配る
    game.players.forEach((player, index) => {
        console.log(`プレイヤー${index + 1}に装備を配布中...`);
        for (let i = 0; i < 3; i++) {
            const rod = equipmentData.rods[Math.floor(Math.random() * equipmentData.rods.length)];
            const bait = equipmentData.baits[Math.floor(Math.random() * equipmentData.baits.length)];
            player.hand.push({ ...rod, cardType: 'rod' });
            player.hand.push({ ...bait, cardType: 'bait' });
        }
        console.log(`プレイヤー${index + 1}の手札:`, player.hand);
    });
    
    // 最初の2つの魚を表示
    drawRandomFish();
    
    console.log('現在のプレイヤー:', game.currentPlayer);
    console.log('ゲーム状態:', game);
    
    updateDisplay();
    setupEventListeners();
    showMessage('ゲーム開始！プレイヤー1のターンです', 'success');
}

// ランダムな魚を引く
function drawRandomFish() {
    // 2つの異なる魚を選択
    const fish1 = fishData[Math.floor(Math.random() * fishData.length)];
    let fish2;
    do {
        fish2 = fishData[Math.floor(Math.random() * fishData.length)];
    } while (fish1 === fish2); // 同じ魚が選ばれないようにする
    
    game.currentFish1 = fish1;
    game.currentFish2 = fish2;
    updateCurrentFishDisplay();
}

// イベントリスナー設定
function setupEventListeners() {
    console.log('イベントリスナーを設定中...');
    
    document.getElementById('draw-fish').addEventListener('click', () => {
        console.log('魚を引くボタンがクリックされました');
        drawFish();
    });
    
    document.getElementById('draw-card').addEventListener('click', () => {
        console.log('装備を引くボタンがクリックされました');
        drawCard();
    });
    
    document.getElementById('try-fishing').addEventListener('click', () => {
        console.log('釣りを試すボタンがクリックされました');
        tryFishing();
    });
    
    document.getElementById('pass').addEventListener('click', () => {
        console.log('パスボタンがクリックされました');
        passTurn();
    });
    
    // カードクリックイベント
    for (let playerId = 1; playerId <= 2; playerId++) {
        const handElement = document.getElementById(`hand-${playerId}`);
        handElement.addEventListener('click', (e) => {
            const cardElement = e.target.closest('.card');
            if (cardElement) {
                selectCard(playerId, cardElement);
            }
        });
    }
}

// 魚を引く
function drawFish() {
    if (game.gameEnded) {
        showMessage('ゲームは終了しています！', 'error');
        return;
    }
    
    if (game.turnActions.hasDrawnFish || game.turnActions.hasDrawnCard) {
        showMessage('このターンでは既にカードを引いています！', 'error');
        return;
    }
    
    drawRandomFish();
    game.turnActions.hasDrawnFish = true;
    
    updateButtonStates();
    showMessage(`新しい魚を引きました！`, 'success');
}

// 装備を引く
function drawCard() {
    if (game.gameEnded) {
        showMessage('ゲームは終了しています！', 'error');
        return;
    }
    
    if (game.turnActions.hasDrawnFish || game.turnActions.hasDrawnCard) {
        showMessage('このターンでは既にカードを引いています！', 'error');
        return;
    }
    
    const currentPlayer = game.players[game.currentPlayer];
    const rod = equipmentData.rods[Math.floor(Math.random() * equipmentData.rods.length)];
    const bait = equipmentData.baits[Math.floor(Math.random() * equipmentData.baits.length)];
    
    currentPlayer.hand.push({ ...rod, cardType: 'rod' });
    currentPlayer.hand.push({ ...bait, cardType: 'bait' });
    
    game.turnActions.hasDrawnCard = true;
    updateDisplay();
    updateButtonStates();
    showMessage(`竿「${rod.name}」と餌「${bait.name}」を手に入れました！`, 'success');
}

// 釣りを試す
function tryFishing() {
    if (game.gameEnded) {
        showMessage('ゲームは終了しています！', 'error');
        return;
    }
    
    if (game.turnActions.hasTriedFishing) {
        showMessage('このターンでは既に釣りを試しています！', 'error');
        return;
    }
    
    if (!game.selectedFish || !game.selectedRod || !game.selectedBait) {
        showMessage('魚、釣り竿、エサをすべて選択してください！', 'error');
        return;
    }
    
    const currentPlayer = game.players[game.currentPlayer];
    const success = canCatchFish(game.selectedFish, game.selectedRod, game.selectedBait);
    
    if (success) {
        currentPlayer.score += game.selectedFish.points;
        currentPlayer.caughtFish.push(game.selectedFish);
        showMessage(`🎉 釣り成功！${game.selectedFish.name}を釣りました！(+${game.selectedFish.points}ポイント)`, 'success');
        
        // 使用したカードを削除
        removeCardFromHand(currentPlayer, game.selectedRod);
        removeCardFromHand(currentPlayer, game.selectedBait);
        
        // 手札を補充
        refillHand(currentPlayer);
        
        // 勝利条件チェック
        if (checkWinCondition()) {
            return;
        }
    } else {
        showMessage(`😞 釣り失敗...${game.selectedFish.name}は逃げました`, 'error');
    }
    
    // 釣りを試した後は自動的にターン終了
    game.turnActions.hasTriedFishing = true;
    game.selectedRod = null;
    game.selectedBait = null;
    
    updateDisplay();
    updateButtonStates();
    
    // 自動的にターン終了
    setTimeout(() => {
        endTurn();
    }, 2000); // 2秒後に自動的にターン終了
}

// 釣り成功判定
function canCatchFish(fish, rod, bait) {
    console.log('釣り判定:', fish, rod, bait);
    
    let chance = fish.chance;
    
    if (rod.type === fish.rod && bait.type === fish.bait) {
        chance += 0.3; // 正しい装備で確率向上
        console.log('正しい装備！確率向上:', chance);
    } else {
        chance *= 0.5; // 装備が合わないと確率低下
        console.log('装備が合わない。確率低下:', chance);
    }
    
    const finalChance = Math.min(0.95, chance);
    const success = Math.random() < finalChance;
    
    console.log('最終確率:', finalChance, '結果:', success);
    return success;
}

// カードを手札から削除
function removeCardFromHand(player, cardToRemove) {
    const index = player.hand.findIndex(card => 
        card.name === cardToRemove.name && 
        card.type === cardToRemove.type && 
        card.cardType === cardToRemove.cardType
    );
    if (index !== -1) {
        player.hand.splice(index, 1);
        console.log('カードを削除:', cardToRemove.name);
    }
}

// パス
function passTurn() {
    if (game.gameEnded) {
        showMessage('ゲームは終了しています！', 'error');
        return;
    }
    
    showMessage('パスしました', 'success');
    endTurn();
}

// ターン終了
function endTurn() {
    // 勝利条件チェック
    if (checkWinCondition()) {
        return;
    }
    
    // 状態リセット
    game.turnActions = {
        hasDrawnCard: false,
        hasDrawnFish: false,
        hasTriedFishing: false
    };
    
    // 選択リセット
    game.selectedRod = null;
    game.selectedBait = null;
    game.selectedFish = null;
    document.querySelectorAll('.card.selected').forEach(el => {
        el.classList.remove('selected');
    });
    
    // 次のプレイヤー
    game.currentPlayer = (game.currentPlayer + 1) % 2;
    if (game.currentPlayer === 0) {
        game.turn++;
    }
    
    // プレイヤーが変わるごとに魚をランダムに変更
    drawRandomFish();
    
    updateDisplay();
    updateButtonStates();
    
    const playerName = `プレイヤー${game.currentPlayer + 1}`;
    showMessage(`${playerName}のターンです！新しい魚が現れました`, 'success');
}

// 勝利条件チェック
function checkWinCondition() {
    console.log('勝利条件チェック中...', game.players.map(p => `${p.id}: ${p.score}ポイント`));
    const winner = game.players.find(player => player.score >= game.winScore);
    if (winner) {
        console.log(`勝利者決定: プレイヤー${winner.id} (${winner.score}ポイント)`);
        game.gameEnded = true;
        showGameEnd(winner);
        return true;
    }
    console.log('勝利条件未達成');
    return false;
}

// ゲーム終了表示
function showGameEnd(winner) {
    const messageElement = document.getElementById('message');
    const winnerName = winner.id === 1 ? 'プレイヤー 1' : 'プレイヤー 2';
    const winnerScore = winner.score;
    
    messageElement.innerHTML = `
        <div style="
            background: linear-gradient(135deg, #d4edda, #c3e6cb);
            color: #155724;
            padding: 30px;
            border-radius: 20px;
            text-align: center;
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
            border: 3px solid #28a745;
            max-width: 500px;
            margin: 0 auto;
        ">
            <div style="font-size: 48px; margin-bottom: 15px;">🎉</div>
            <h2 style="margin: 0 0 10px 0; font-size: 28px; color: #155724;">ゲーム終了！</h2>
            <div style="font-size: 24px; margin: 15px 0; color: #0d4f1c;">
                🏆 勝者: ${winnerName} 🏆
            </div>
            <div style="font-size: 18px; margin: 10px 0; color: #155724;">
                最終スコア: <span style="font-weight: bold; color: #FF6347;">${winnerScore}ポイント</span>
            </div>
            <div style="font-size: 16px; margin: 15px 0; color: #155724;">
                おめでとうございます！
            </div>
            <button onclick="restartGame()" style="
                background: linear-gradient(135deg, #28a745, #20c997);
                color: white;
                border: none;
                padding: 15px 30px;
                border-radius: 25px;
                font-size: 18px;
                font-weight: bold;
                cursor: pointer;
                margin-top: 20px;
                box-shadow: 0 4px 15px rgba(40, 167, 69, 0.3);
                transition: all 0.3s;
            " onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 6px 20px rgba(40, 167, 69, 0.4)'" 
               onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 15px rgba(40, 167, 69, 0.3)'">
                🎣 もう一度やる
            </button>
        </div>
    `;
    messageElement.className = 'message success';
    
    // 勝利画面は自動消去しない
    console.log('勝利画面を表示しました（自動消去なし）');
}

// 表示更新
function updateDisplay() {
    document.getElementById('current-player').textContent = game.currentPlayer + 1;
    document.getElementById('turn-count').textContent = game.turn;
    
    // プレイヤーエリアのアクティブ状態
    document.querySelectorAll('.player-area').forEach((area, index) => {
        if (index === game.currentPlayer) {
            area.classList.add('active');
        } else {
            area.classList.remove('active');
        }
    });
    
    // 各プレイヤーの情報更新
    game.players.forEach((player, index) => {
        document.getElementById(`score-${player.id}`).textContent = player.score;
        
        const handElement = document.getElementById(`hand-${player.id}`);
        handElement.innerHTML = '';
        
        // 竿とエサを分けて表示
        const rods = player.hand.filter(card => card.cardType === 'rod');
        const baits = player.hand.filter(card => card.cardType === 'bait');
        
        // 竿の行
        if (rods.length > 0) {
            const rodRow = document.createElement('div');
            rodRow.className = 'hand-row';
            rodRow.innerHTML = '<h4>🎣 釣り竿</h4>';
            
            rods.forEach((card, cardIndex) => {
                // 実際の手札でのインデックスを取得
                const actualIndex = player.hand.findIndex(c => c === card);
                const cardElement = createCardElement(card, player.id, actualIndex);
                rodRow.appendChild(cardElement);
            });
            
            handElement.appendChild(rodRow);
        }
        
        // エサの行
        if (baits.length > 0) {
            const baitRow = document.createElement('div');
            baitRow.className = 'hand-row';
            baitRow.innerHTML = '<h4>🐛 エサ</h4>';
            
            baits.forEach((card, cardIndex) => {
                // 実際の手札でのインデックスを取得
                const actualIndex = player.hand.findIndex(c => c === card);
                const cardElement = createCardElement(card, player.id, actualIndex);
                baitRow.appendChild(cardElement);
            });
            
            handElement.appendChild(baitRow);
        }
    });
}

// カード要素を作成
function createCardElement(card, playerId, cardIndex) {
    const cardElement = document.createElement('div');
    cardElement.className = 'card';
    cardElement.dataset.cardId = `${playerId}_${cardIndex}`;
    cardElement.dataset.cardType = card.cardType;
    cardElement.dataset.cardName = card.name;
    cardElement.dataset.cardTypeValue = card.type;
    cardElement.innerHTML = `
        <div style="text-align: center; font-size: 12px;">
            ${card.emoji}<br>
            ${card.name}<br>
            <small>${card.cardType === 'rod' ? '竿' : 'エサ'}</small>
        </div>
    `;
    
    // クリックイベントリスナーを追加（簡略化）
    cardElement.addEventListener('click', function() {
        console.log('カードクリック:', card.name, 'playerId:', playerId, 'cardIndex:', cardIndex);
        console.log('現在のプレイヤー:', game.currentPlayer);
        
        // 現在のプレイヤーのカードのみ選択可能
        if (game.currentPlayer !== (playerId - 1)) {
            console.log('他のプレイヤーのカードです');
            return;
        }
        
        // 選択状態を切り替え
        if (cardElement.classList.contains('selected')) {
            // 選択解除
            cardElement.classList.remove('selected');
            if (card.cardType === 'rod') {
                game.selectedRod = null;
            } else if (card.cardType === 'bait') {
                game.selectedBait = null;
            }
        } else {
            // 同じタイプの他のカードの選択を解除
            document.querySelectorAll(`.card.selected[data-card-type="${card.cardType}"]`).forEach(el => {
                el.classList.remove('selected');
            });
            
            // 新しい選択
            cardElement.classList.add('selected');
            if (card.cardType === 'rod') {
                game.selectedRod = card;
            } else if (card.cardType === 'bait') {
                game.selectedBait = card;
            }
        }
        
        console.log('選択された竿:', game.selectedRod);
        console.log('選択されたエサ:', game.selectedBait);
        updateButtonStates();
    });
    
    return cardElement;
}

// 現在の魚表示更新
function updateCurrentFishDisplay() {
    const fishElement = document.getElementById('current-fish');
    if (game.currentFish1 && game.currentFish2) {
        const rodName1 = getRodName(game.currentFish1.rod);
        const baitName1 = getBaitName(game.currentFish1.bait);
        const rodName2 = getRodName(game.currentFish2.rod);
        const baitName2 = getBaitName(game.currentFish2.bait);
        
        fishElement.innerHTML = `
            <div style="display: flex; gap: 30px; justify-content: center; flex-wrap: wrap;">
                <div class="fish-card" onclick="selectFish(game.currentFish1)" style="cursor: pointer;">
                    <div class="fish-emoji">${game.currentFish1.emoji}</div>
                    <div class="fish-name">${game.currentFish1.name}</div>
                    <div class="fish-points">${game.currentFish1.points}ポイント</div>
                    <div class="fish-requirements">竿: ${rodName1}</div>
                    <div class="fish-requirements">エサ: ${baitName1}</div>
                    <div class="fish-chance">確率: ${Math.round(game.currentFish1.chance * 100)}%</div>
                </div>
                <div class="fish-card" onclick="selectFish(game.currentFish2)" style="cursor: pointer;">
                    <div class="fish-emoji">${game.currentFish2.emoji}</div>
                    <div class="fish-name">${game.currentFish2.name}</div>
                    <div class="fish-points">${game.currentFish2.points}ポイント</div>
                    <div class="fish-requirements">竿: ${rodName2}</div>
                    <div class="fish-requirements">エサ: ${baitName2}</div>
                    <div class="fish-chance">確率: ${Math.round(game.currentFish2.chance * 100)}%</div>
                </div>
            </div>
        `;
    } else {
        fishElement.innerHTML = '<div>魚を引いてください</div>';
    }
}

// 魚選択関数
function selectFish(fish) {
    if (game.gameEnded) {
        showMessage('ゲームは終了しています！', 'error');
        return;
    }
    
    game.selectedFish = fish;
    console.log('選択された魚:', fish.name);
    
    // 魚カードの選択状態を更新
    document.querySelectorAll('.fish-card').forEach(el => {
        el.classList.remove('selected');
    });
    
    // 選択された魚カードにハイライト
    const fishCards = document.querySelectorAll('.fish-card');
    if (fish === game.currentFish1) {
        fishCards[0].classList.add('selected');
    } else if (fish === game.currentFish2) {
        fishCards[1].classList.add('selected');
    }
    
    updateButtonStates();
    showMessage(`「${fish.name}」を選択しました！`, 'success', false);
}

// 竿の名前を取得
function getRodName(rodType) {
    const rodNames = {
        'basic': '竹竿',
        'medium': '大竿',
        'advanced': '海竿'
    };
    return rodNames[rodType] || rodType;
}

// エサの名前を取得
function getBaitName(baitType) {
    const baitNames = {
        'basic': 'ミミズ',
        'bread': 'パン',
        'shrimp': 'エビ'
    };
    return baitNames[baitType] || baitType;
}

// ボタン状態更新
function updateButtonStates() {
    const drawFishBtn = document.getElementById('draw-fish');
    const drawCardBtn = document.getElementById('draw-card');
    const tryFishingBtn = document.getElementById('try-fishing');
    const passBtn = document.getElementById('pass');
    
    // ゲーム終了時は全てのボタンを無効化
    if (game.gameEnded) {
        drawFishBtn.disabled = true;
        drawCardBtn.disabled = true;
        tryFishingBtn.disabled = true;
        passBtn.disabled = true;
        return;
    }
    
    // 釣りを試した後は全てのボタンを無効化
    if (game.turnActions.hasTriedFishing) {
        drawFishBtn.disabled = true;
        drawCardBtn.disabled = true;
        tryFishingBtn.disabled = true;
        passBtn.disabled = true;
        return;
    }
    
    // 通常の状態
    drawFishBtn.disabled = game.turnActions.hasDrawnFish || game.turnActions.hasDrawnCard;
    drawCardBtn.disabled = game.turnActions.hasDrawnFish || game.turnActions.hasDrawnCard;
    tryFishingBtn.disabled = !(game.selectedRod && game.selectedBait && game.selectedFish);
    passBtn.disabled = false;
}

// メッセージ表示
function showMessage(text, type, autoHide = true) {
    const messageElement = document.getElementById('message');
    messageElement.textContent = text;
    messageElement.className = `message ${type}`;
    
    // ゲーム終了画面の場合は自動消去しない
    if (autoHide && !messageElement.innerHTML.includes('ゲーム終了')) {
        setTimeout(() => {
            messageElement.textContent = '';
            messageElement.className = 'message';
        }, 3000);
    }
}

// 手札を補充
function refillHand(player) {
    const targetHandSize = 5;
    while (player.hand.length < targetHandSize) {
        const rod = equipmentData.rods[Math.floor(Math.random() * equipmentData.rods.length)];
        const bait = equipmentData.baits[Math.floor(Math.random() * equipmentData.baits.length)];
        player.hand.push({ ...rod, cardType: 'rod' });
        player.hand.push({ ...bait, cardType: 'bait' });
    }
}

// ゲーム再開
function restartGame() {
    console.log('ゲームを再開します...');
    
    // ゲーム状態をリセット
    game = {
        players: [
            { id: 1, score: 0, hand: [], caughtFish: [] },
            { id: 2, score: 0, hand: [], caughtFish: [] }
        ],
        currentPlayer: 0,
        turn: 1,
        currentFish1: null,
        currentFish2: null,
        selectedRod: null,
        selectedBait: null,
        selectedFish: null,
        gameEnded: false,
        winScore: 20,
        turnActions: {
            hasDrawnCard: false,
            hasDrawnFish: false,
            hasTriedFishing: false
        }
    };
    
    // メッセージエリアをクリア
    const messageElement = document.getElementById('message');
    messageElement.innerHTML = '';
    messageElement.className = 'message';
    
    // ゲームを初期化
    initGame();
}

// ゲーム開始
console.log('ゲームを開始します...');
initGame();
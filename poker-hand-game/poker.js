class PokerHandGame {
    constructor() {
        this.deck = [];
        this.currentHand = [];
        this.currentPosition = null;
        this.selectedAction = null;
        this.score = 0;
        this.totalHands = 0;
        this.correctHands = 0;
        
        this.ranks = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
        this.suits = ['hearts', 'diamonds', 'clubs', 'spades'];
        this.suitSymbols = {
            'hearts': '♥',
            'diamonds': '♦',
            'clubs': '♣',
            'spades': '♠'
        };
        
        this.positions = ['UTG', 'HJ', 'CO', 'BTN', 'SB', 'BB'];
        this.positionDescriptions = {
            'UTG': 'Under The Gun - 最初のアクション。最も厳しいポジションです。',
            'HJ': 'Hijack - ミドルポジション。比較的自由にプレイできます。',
            'CO': 'Cutoff - レイトポジション。多くのハンドで攻撃できます。',
            'BTN': 'Button - 最も有利なポジション。幅広いハンドでプレイできます。',
            'SB': 'Small Blind - 500点。BBの前にアクションがあります。',
            'BB': 'Big Blind - 1000点。最後のアクション。チェックまたはレイズできます。'
        };
        
        this.init();
    }
    
    init() {
        this.createDeck();
        this.bindEvents();
        this.updateScore();
        // 最初からカードを配る
        this.dealHand();
    }
    
    createDeck() {
        this.deck = [];
        for (let suit of this.suits) {
            for (let rank of this.ranks) {
                this.deck.push({ rank, suit });
            }
        }
    }
    
    shuffleDeck() {
        for (let i = this.deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
        }
    }
    
    dealHand() {
        if (this.deck.length < 2) {
            this.createDeck();
        }
        
        this.shuffleDeck();
        this.currentHand = [this.deck.pop(), this.deck.pop()];
        
        // ランダムなポジションを選択
        this.currentPosition = this.positions[Math.floor(Math.random() * this.positions.length)];
        
        this.displayHand();
        this.updateHandDescription();
        this.highlightCurrentPosition();
        this.hideStartOverlay();
        
        // アクションボタンを有効化
        document.getElementById('foldBtn').disabled = false;
        document.getElementById('raiseBtn').disabled = false;
    }
    
    highlightCurrentPosition() {
        // すべてのポジションのハイライトをクリア
        document.querySelectorAll('.player-position').forEach(pos => {
            pos.classList.remove('active');
        });
        
        // 現在のポジションをハイライト
        const currentPosElement = document.getElementById(this.currentPosition.toLowerCase());
        if (currentPosElement) {
            currentPosElement.classList.add('active');
        }
        
        // 現在のポジションを表示
        document.getElementById('currentPosition').textContent = this.currentPosition;
    }
    
    displayHand() {
        const card1 = document.getElementById('card1');
        const card2 = document.getElementById('card2');
        
        // カード1
        card1.querySelector('.card-rank').textContent = this.currentHand[0].rank;
        card1.querySelector('.card-suit').textContent = this.suitSymbols[this.currentHand[0].suit];
        card1.querySelector('.card-suit').className = `card-suit ${this.currentHand[0].suit}`;
        
        // カード2
        card2.querySelector('.card-rank').textContent = this.currentHand[1].rank;
        card2.querySelector('.card-suit').textContent = this.suitSymbols[this.currentHand[1].suit];
        card2.querySelector('.card-suit').className = `card-suit ${this.currentHand[1].suit}`;
    }
    
    updateHandDescription() {
        const hand = this.currentHand;
        const rank1 = hand[0].rank;
        const rank2 = hand[1].rank;
        const suit1 = hand[0].suit;
        const suit2 = hand[1].suit;
        
        let description = '';
        
        if (rank1 === rank2) {
            description = `${rank1}${rank1} (ペア)`;
        } else if (suit1 === suit2) {
            description = `${rank1}${rank2} スーテッド`;
        } else {
            description = `${rank1}${rank2} オフスート`;
        }
        
        document.getElementById('handDescription').textContent = description;
    }
    
    selectAction(action) {
        this.selectedAction = action;
        
        // アクションボタンを無効化
        document.getElementById('foldBtn').disabled = true;
        document.getElementById('raiseBtn').disabled = true;
        
        // 判定を実行
        this.evaluateHand();
    }
    
    evaluateHand() {
        const recommendedAction = this.getRecommendedAction();
        const isCorrect = this.selectedAction === recommendedAction;
        const handStrength = this.getHandStrength();
        
        if (isCorrect) {
            this.score += 10;
            this.correctHands++;
        }
        this.totalHands++;
        
        this.showResult(recommendedAction, handStrength, isCorrect);
        this.updateScore();
    }
    
    getRecommendedAction() {
        const hand = this.currentHand;
        const position = this.currentPosition;
        
        // ハンドの強度を計算
        const handStrength = this.calculateHandStrength(hand);
        
        // ポジション別の閾値を設定（2.5BBレイズを考慮）
        const thresholds = {
            'UTG': { fold: 0.3, raise: 0.7 },
            'HJ': { fold: 0.25, raise: 0.65 },
            'CO': { fold: 0.2, raise: 0.6 },
            'BTN': { fold: 0.15, raise: 0.55 },
            'SB': { fold: 0.1, raise: 0.5 },
            'BB': { fold: 0.05, raise: 0.45 }
        };
        
        const threshold = thresholds[position];
        
        if (handStrength >= threshold.raise) {
            return 'raise';
        } else {
            return 'fold';
        }
    }
    
    calculateHandStrength(hand) {
        const rank1 = hand[0].rank;
        const rank2 = hand[1].rank;
        const suit1 = hand[0].suit;
        const suit2 = hand[1].suit;
        
        let strength = 0;
        
        // ペアの強度
        if (rank1 === rank2) {
            const rankIndex = this.ranks.indexOf(rank1);
            strength = 0.5 + (rankIndex / this.ranks.length) * 0.5;
        } else {
            // ハイカードの強度
            const rank1Index = this.ranks.indexOf(rank1);
            const rank2Index = this.ranks.indexOf(rank2);
            const highRank = Math.max(rank1Index, rank2Index);
            const lowRank = Math.min(rank1Index, rank2Index);
            
            strength = (highRank / this.ranks.length) * 0.3 + (lowRank / this.ranks.length) * 0.1;
            
            // スーテッドのボーナス
            if (suit1 === suit2) {
                strength += 0.1;
            }
            
            // ブロードウェイカードのボーナス
            if (['J', 'Q', 'K', 'A'].includes(rank1) || ['J', 'Q', 'K', 'A'].includes(rank2)) {
                strength += 0.1;
            }
            
            // コネクテッドのボーナス
            const rankDiff = Math.abs(rank1Index - rank2Index);
            if (rankDiff <= 2) {
                strength += 0.05;
            }
        }
        
        return Math.min(strength, 1.0);
    }
    
    getHandStrength() {
        const strength = this.calculateHandStrength(this.currentHand);
        
        if (strength >= 0.8) return '非常に強い';
        if (strength >= 0.6) return '強い';
        if (strength >= 0.4) return '普通';
        if (strength >= 0.2) return '弱い';
        return '非常に弱い';
    }
    
    showResult(recommendedAction, handStrength, isCorrect) {
        const resultOverlay = document.getElementById('resultOverlay');
        const resultIcon = document.getElementById('resultIcon');
        const playerAction = this.getActionDescription(this.selectedAction);
        const recommendedActionDesc = this.getActionDescription(recommendedAction);
        
        // 結果アイコンを設定
        resultIcon.className = `result-icon ${isCorrect ? 'correct' : 'incorrect'}`;
        
        document.getElementById('playerAction').textContent = playerAction;
        document.getElementById('recommendedAction').textContent = recommendedActionDesc;
        document.getElementById('handStrength').textContent = handStrength;
        
        let explanation = this.getActionExplanation(recommendedAction, handStrength);
        if (isCorrect) {
            explanation += '\n\n✅ 正解です！素晴らしい判断です。';
        } else {
            explanation += `\n\n❌ 不正解です。推奨アクションは「${recommendedActionDesc}」でした。`;
        }
        
        document.getElementById('actionExplanation').textContent = explanation;
        
        resultOverlay.style.display = 'flex';
    }
    
    getActionDescription(action) {
        const descriptions = {
            'fold': 'フォールド',
            'raise': 'レイズ (2.5BB)'
        };
        
        return descriptions[action] || action;
    }
    
    getActionExplanation(action, handStrength) {
        const explanations = {
            'fold': 'このハンドは現在のポジションでは弱すぎます。フォールドが正解です。',
            'raise': 'このハンドは十分に強く、2.5BBでレイズしてポットを大きくしましょう。'
        };
        
        return explanations[action] || '';
    }
    
    updateScore() {
        document.getElementById('score').textContent = this.score;
        const accuracy = this.totalHands > 0 ? Math.round((this.correctHands / this.totalHands) * 100) : 0;
        document.getElementById('accuracy').textContent = `${accuracy}%`;
    }
    
    nextHand() {
        this.currentHand = [];
        this.selectedAction = null;
        
        // 新しいハンドを配る
        this.dealHand();
        
        // 結果表示を非表示
        document.getElementById('resultOverlay').style.display = 'none';
        document.getElementById('nextHandBtn').style.display = 'none';
    }
    
    closeResult() {
        document.getElementById('resultOverlay').style.display = 'none';
        document.getElementById('nextHandBtn').style.display = 'inline-block';
    }
    
    bindEvents() {
        // アクション選択
        document.getElementById('foldBtn').addEventListener('click', () => this.selectAction('fold'));
        document.getElementById('raiseBtn').addEventListener('click', () => this.selectAction('raise'));
        
        // ゲームコントロール
        document.getElementById('dealBtn').addEventListener('click', () => this.dealHand());
        document.getElementById('nextHandBtn').addEventListener('click', () => this.nextHand());
        document.getElementById('startGameBtn').addEventListener('click', () => this.hideStartOverlay());
        
        // 結果オーバーレイのボタン
        document.getElementById('closeResultBtn').addEventListener('click', () => this.closeResult());
        document.getElementById('nextHandFromResultBtn').addEventListener('click', () => this.nextHand());
    }
    
    hideStartOverlay() {
        document.getElementById('startOverlay').style.display = 'none';
    }
}

// ゲーム初期化
document.addEventListener('DOMContentLoaded', () => {
    new PokerHandGame();
});

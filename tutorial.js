const Tutorial = {

    active: false,
    step:   0,

    steps: [
        { message: "👋 환영해요! 하단 버튼으로 몬스터를 소환해보세요. 초록 칸에 놓을 수 있어요.", waitFor: "summon" },
        { message: "✅ 소환 성공! 몬스터를 클릭하고 초록 칸으로 이동해보세요.",                   waitFor: "move"   },
        { message: "⚔️ 상대가 쳐들어옵니다! 빨간 칸을 클릭해 공격하거나 분신(👑)을 노려보세요.", waitFor: "attack" },
        { message: "🪄 손패에서 마법 카드를 골라 대상을 클릭해 사용해보세요!",                    waitFor: "spell"  },
        { message: "⚗️ 합체 모드로 같은 몬스터 두 마리를 합체해보세요!",                          waitFor: "merge"  },
        { message: "🎉 완료! 상대 분신(👑)의 덱 체력을 0으로 만들면 승리예요. 파이팅!",           waitFor: null     },
    ],

    start() {
        this.active = true;
        this.step   = 0;
        this.render();
    },

    skip() {
        this.active = false;
        this.step   = 0;
        const banner = document.getElementById("tutorialBanner");
        if (banner) banner.style.display = "none";
    },

    next() {
        this.step++;
        if (this.step >= this.steps.length) { this.skip(); return; }
        this.render();
    },

    onEvent(eventType) {
        if (!this.active) return;
        const current = this.steps[this.step];
        if (current && current.waitFor === eventType) {
            setTimeout(() => this.next(), 600);
        }
    },

    render() {
        const banner = document.getElementById("tutorialBanner");
        if (!banner) return;
        if (!this.active) { banner.style.display = "none"; return; }

        const current  = this.steps[this.step];
        if (!current) return;

        const progress = `${this.step + 1} / ${this.steps.length}`;
        banner.style.display = "flex";
        banner.innerHTML = `
            <span style="flex:1;">
                <span style="font-size:13px;color:#999;margin-right:8px;">[${progress}]</span>
                ${current.message}
            </span>
            <button onclick="Tutorial.next()"
                style="margin-left:10px;background:#f5c842;font-size:14px;padding:5px 12px;">
                다음 ▶
            </button>
            <button onclick="Tutorial.skip()"
                style="margin-left:5px;background:#eee;font-size:14px;padding:5px 12px;">
                건너뛰기 ✕
            </button>
        `;
    }
};

// ─────────────────────────────────────────────────────────────
// TutorialAI
// ─────────────────────────────────────────────────────────────
const TutorialAI = {

    // [BUG #13 수정] UnlockSystem 기본 해금 목록과 일치하는 풀만 사용
    POOL: ["고양이", "개", "토끼", "슬라임"],

    _aggression() {
        const step = Tutorial.active ? Tutorial.step : 99;
        if (step <= 1) return 0;
        if (step <= 3) return 1;
        return 2;
    },

    act() {
        const board  = GameState.board;
        const player = GameState.currentPlayer;
        const aggr   = this._aggression();

        this._doSummon(board, player);

        const myUnits = [];
        for (let i = 0; i < board.length; i++) {
            if (board[i] && board[i].owner === player && !board[i].acted && !board[i].base)
                myUnits.push(i);
        }

        for (const unitIdx of myUnits) {
            const unit = board[unitIdx];
            if (!unit || unit.acted) continue;

            if (aggr >= 1) {
                const attacked = this._tryAttack(board, player, unitIdx);
                if (attacked) continue;
            }

            this._tryMove(board, player, unitIdx, aggr);

            if (aggr >= 2 && board[unitIdx]) {
                this._tryAttack(board, player, unitIdx);
            }

            if (board[unitIdx]) board[unitIdx].acted = true;
        }
    },

    _doSummon(board, player) {
        if (GameState.summonsThisTurn >= 2) return;

        // [BUG #13 수정] UnlockSystem 해금 여부 체크 후 소환
        const affordable = this.POOL
            .filter(name => {
                const m = monsters[name];
                if (!m || m.cost > GameState.paper[player]) return false;
                if (typeof UnlockSystem !== "undefined" &&
                    !UnlockSystem.isUnlocked(player, name)) return false;
                return true;
            })
            .sort((a, b) => monsters[a].cost - monsters[b].cost);

        if (affordable.length === 0) return;

        const name      = affordable[0];
        const summonRow = player === 2 ? 0 : 7;
        for (let c = 0; c < COLS; c++) {
            const idx = summonRow * COLS + c;
            if (!board[idx]) {
                summonAt(idx, name);
                break;
            }
        }
    },

    _tryAttack(board, player, unitIdx) {
        const unit = board[unitIdx];
        if (!unit) return false;

        const aRow = Math.floor(unitIdx / COLS);
        const aCol = unitIdx % COLS;

        for (let i = 0; i < board.length; i++) {
            const target = board[i];
            if (!target || target.owner === player) continue;

            const tRow    = Math.floor(i / COLS);
            const tCol    = i % COLS;
            const sameRow = aRow === tRow;
            const sameCol = aCol === tCol;
            if (!sameRow && !sameCol) continue;

            const dist = sameRow ? Math.abs(aCol - tCol) : Math.abs(aRow - tRow);
            if (dist > unit.range) continue;
            if (Combat.isBlocked(unitIdx, i)) continue;

            const result = Combat.resolve(unitIdx, i);
            if (result !== null) {
                if (board[unitIdx]) board[unitIdx].acted = true;
                return true;
            }
        }
        return false;
    },

    _tryMove(board, player, unitIdx, aggr) {
        const unit = board[unitIdx];
        if (!unit) return;

        const unitRow = Math.floor(unitIdx / COLS);
        const unitCol = unitIdx % COLS;

        const enemies = [];
        for (let i = 0; i < board.length; i++) {
            if (board[i] && board[i].owner !== player) enemies.push(i);
        }
        if (enemies.length === 0) return;

        let nearestEnemy = enemies[0];
        let minDist      = Infinity;
        for (const eIdx of enemies) {
            const d = Math.abs(unitRow - Math.floor(eIdx / COLS))
                    + Math.abs(unitCol - eIdx % COLS);
            if (d < minDist) { minDist = d; nearestEnemy = eIdx; }
        }

        const enemyRow  = Math.floor(nearestEnemy / COLS);
        const enemyCol  = nearestEnemy % COLS;
        const moveLimit = aggr === 0 ? Math.ceil(unit.move / 2) : unit.move;

        let bestMove = null;
        let bestDist = minDist;
        for (let i = 0; i < board.length; i++) {
            if (board[i] !== null) continue;
            const r = Math.floor(i / COLS);
            const c = i % COLS;
            if (Math.abs(unitRow - r) + Math.abs(unitCol - c) > moveLimit) continue;
            const d = Math.abs(r - enemyRow) + Math.abs(c - enemyCol);
            if (d < bestDist) { bestDist = d; bestMove = i; }
        }

        if (bestMove !== null) {
            board[bestMove] = board[unitIdx];
            board[unitIdx]  = null;
            if (board[bestMove]) board[bestMove].acted = true;
        }
    },
};
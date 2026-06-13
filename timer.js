const Timer = {
    TOTAL_POOL: 600,       // 플레이어당 총 시간 풀 (초)
    BASE_TURN_TIME: 60,    // 기본 턴 시간 (초)
    MIN_TURN_TIME: 10,     // 최소 턴 시간 (초)
    PENALTY_HP: 3,         // 총 풀 0 이후 매 턴 덱HP 감소

    pool: { 1: 600, 2: 600 },   // 플레이어별 남은 총 시간
    turnTime: 60,                // 현재 턴 제한 시간
    remaining: 60,               // 현재 턴 남은 시간
    _interval: null,             // setInterval 핸들러

    // 타이머 시작
    start(player) {
        this.stop();
        // 총 풀이 남아있으면 풀 기준, 아니면 BASE_TURN_TIME
        this.turnTime = this.pool[player] > 0
            ? Math.max(this.MIN_TURN_TIME, Math.min(this.BASE_TURN_TIME, this.pool[player]))
            : this.BASE_TURN_TIME;
        this.remaining = this.turnTime;
        this.render();

        this._interval = setInterval(() => {
            this.remaining--;
            this.render();
            if (this.remaining <= 0) {
                this.stop();
                log("⏰ 시간 초과! 자동 턴 종료");
                endTurn();
            }
        }, 1000);
    },

    // 턴 종료 시 호출 — 사용한 시간만큼 풀에서 차감
    onTurnEnd(player) {
        this.stop();
        const used = this.turnTime - this.remaining;
        if (this.pool[player] > 0) {
            this.pool[player] = Math.max(0, this.pool[player] - used);
        }
        this.render();
    },

    // 총 풀 0인 플레이어에게 패널티
    applyPenalty(player) {
        if (this.pool[player] <= 0) {
            GameState.deckHp[player] -= this.PENALTY_HP;
            if (GameState.deckHp[player] < 0) GameState.deckHp[player] = 0;
            log("⏳ 시간 패널티! 플레이어 " + player + " 덱HP -" + this.PENALTY_HP);
            if (GameState.deckHp[player] <= 0) gameOver(player === 1 ? 2 : 1);
        }
    },

    stop() {
        if (this._interval) {
            clearInterval(this._interval);
            this._interval = null;
        }
    },

    reset() {
        this.stop();
        this.pool = { 1: this.TOTAL_POOL, 2: this.TOTAL_POOL };
        this.remaining = this.BASE_TURN_TIME;
        this.turnTime = this.BASE_TURN_TIME;
        this.render();
    },

    _collapsed: false,

    toggleCollapse() {
        this._collapsed = !this._collapsed;
        this.render();
    },

    render() {
        const el = document.getElementById("timerDisplay");
        if (!el) return;
        const me =
            (typeof PvP !== "undefined" && PvP.active)
                ? PvP.myPlayer
                : 1;
        const enemy = me === 1 ? 2 : 1;
        const urgent = this.remaining <= this.MIN_TURN_TIME;
        const warn   = this.remaining <= 20;

        el.style.color = urgent ? "red" : warn ? "orange" : "";

        if (this._collapsed) {
            el.innerHTML =
                `<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                    <span style="font-size:15px;">⏱ ${this.remaining}s</span>
                    <button onclick="Timer.toggleCollapse()" style="
                        font-size:11px;padding:2px 6px;min-width:unset;
                        box-shadow:1px 1px 0 #333;outline:2px solid #333;border-radius:6px;
                    ">▼</button>
                </div>`;
        } else {
            el.innerHTML =
                `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
                    <span style="font-size:13px;font-weight:bold;">⏱ 타이머</span>
                    <button onclick="Timer.toggleCollapse()" style="
                        font-size:11px;padding:2px 6px;min-width:unset;
                        box-shadow:1px 1px 0 #333;outline:2px solid #333;border-radius:6px;
                    ">▲</button>
                </div>
                <div style="font-size:13px;">🟦 내 : ${this.pool[me]}s</div>
                <div style="font-size:13px;">🟥 상대 : ${this.pool[enemy]}s</div>
                <hr style="margin:4px 0;">
                <div style="font-size:16px;font-weight:bold;">현재 ${this.remaining}s</div>`;
        }
    },
};

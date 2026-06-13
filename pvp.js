import { dbSet, dbGet, dbUpdate, dbWatch, dbRemove } from "./firebase.js";

const PvP = {
    active:      false,
    roomId:      null,
    myPlayer:    null,
    isHost:      false,
    unsubscribe: null,
    roomTurn:    null,

    _heartbeatInterval: null,
    _HEARTBEAT_MS:      5000,
    _TIMEOUT_MS:        12000,

    _startHeartbeat() {
        this._stopHeartbeat();
        this._heartbeatInterval = setInterval(async () => {
            if (!this.roomId || !this.myPlayer) return;
            await dbUpdate(`rooms/${this.roomId}/online`, {
                [this.myPlayer]: Date.now()
            });
        }, this._HEARTBEAT_MS);
    },

    _stopHeartbeat() {
        if (this._heartbeatInterval) {
            clearInterval(this._heartbeatInterval);
            this._heartbeatInterval = null;
        }
    },

    _checkOpponentOnline(online) {
        if (!online || !this.myPlayer) return true;
        const enemy    = this.myPlayer === 1 ? 2 : 1;
        const lastSeen = online[enemy];
        if (!lastSeen) return true;
        return (Date.now() - lastSeen) < this._TIMEOUT_MS;
    },

    _genCode() {
        return Math.random().toString(36).substring(2, 8).toUpperCase();
    },

    async createRoom() {
        let code;
        let existing;
        do {
            code     = this._genCode();
            existing = await dbGet(`rooms/${code}`);
        } while (existing);

        this.roomId   = code;
        this.myPlayer = null;
        this.isHost   = true;
        await dbSet(`rooms/${code}`, {
            status:    "waiting",
            turn:      null,
            turnCount: 1,
            state:     null,
            online:    {}
        });
        this._watchRoom();
        return code;
    },

    async joinRoom(code) {
        code       = code.toUpperCase().trim();
        const room = await dbGet(`rooms/${code}`);
        if (!room)                     { alert("존재하지 않는 방 코드입니다."); return false; }
        if (room.status !== "waiting") { alert("이미 시작된 방입니다.");        return false; }

        this.roomId  = code;
        this.isHost  = false;
        const first  = Math.random() < 0.5 ? 1 : 2;
        await dbUpdate(`rooms/${code}`, {
            status:      "p2joined",
            hostPlayer:  first === 1 ? 1 : 2,
            guestPlayer: first === 1 ? 2 : 1,
            firstTurn:   first,
        });

        this.myPlayer = first === 1 ? 2 : 1;
        this._snapshotDeck();
        console.log(`[PvP] 입장자 myPlayer=${this.myPlayer}, firstTurn=${first}`);
        this._watchRoom();
        return true;
    },

    _watchRoom() {
        if (this.unsubscribe) this.unsubscribe();
        this.unsubscribe = dbWatch(`rooms/${this.roomId}`, (room) => {
            if (!room) return;

            if (this.active && room.online) {
                if (!this._checkOpponentOnline(room.online)) {
                    console.log("[PvP] 상대 연결 끊김 감지 → 승리 처리");
                    this._handleOpponentDisconnect();
                    return;
                }
            }

            // 방장: 상대 입장 감지
            if (this.isHost && room.status === "p2joined" && !this.active && room.hostPlayer) {
                this.myPlayer = room.hostPlayer;
                console.log(`[PvP] 방장 myPlayer=${this.myPlayer}, firstTurn=${room.firstTurn}`);
                this.active   = true;
                this._initAsHost(room.firstTurn);
                return;
            }

            // 입장자: 게임 시작 state 수신 (최초 1회만)
            if (!this.isHost && room.status === "playing" && !this.active && room.state) {
                this.active = true;
                console.log(`[PvP] 입장자 게임 시작 수신 myPlayer=${this.myPlayer}, turn=${room.turn}`);
                this._initAsGuest(room.state, room.turn, room.turnCount || 1);
                return;
            }

            // 게임 중: 상태 동기화
            if (this.active && room.status === "playing" && room.state) {
                console.log(`[PvP] _watchRoom 수신: room.turn=${room.turn}, myPlayer=${this.myPlayer}`);
                this._applyState(room.state, room.turn, room.turnCount || 1);
            }

            if (room.status === "ended") this._onGameEnd(room.winner);
        });
    },

    _handleOpponentDisconnect() {
        if (!this.active) return;
        this._stopHeartbeat();
        this.active = false;
        if (this.unsubscribe) { this.unsubscribe(); this.unsubscribe = null; }

        const roomId = this.roomId;
        if (roomId) {
            dbUpdate(`rooms/${roomId}`, { status: "ended", winner: this.myPlayer });
            setTimeout(() => dbRemove(`rooms/${roomId}`), 5000);
        }
        log("📡 상대방 연결이 끊어졌습니다. 승리 처리!");
        gameOver(this.myPlayer);
    },

    // ── 방장 초기화 ───────────────────────────────────────────────
    _initAsHost(firstTurn) {
        this._snapshotDeck();
        this._showGameScreen();

        // init() 내부에서 UnlockSystem.reset() 호출됨
        init();

        GameState.currentPlayer = firstTurn;
        GameState.turnCount     = 1;
        log(`✅ 내가 플레이어${this.myPlayer} (${this.myPlayer === firstTurn ? "⚔️ 선공" : "🛡 후공"})`);

        // UnlockSystem.reset() 완료 후 덱 복원 및 소환 버튼 생성
        this._restoreDeckAndButtons();

        GameState.currentPlayer = firstTurn;

        const state = this._serialize();
        dbUpdate(`rooms/${this.roomId}`, {
            status:    "playing",
            turn:      firstTurn,
            turnCount: 1,
            state:     state,
            deck:      this._deckSnapshot,
        });
        this._startHeartbeat();
        this._updateUI(firstTurn, 1);
        draw();
    },

    // ── 입장자 초기화 (최초 1회) ──────────────────────────────────
    _initAsGuest(state, turn, turnCount) {
        this._showGameScreen();

        // 입장자도 UnlockSystem을 초기화해야 기본 해금 몬스터가 풀림
        if (typeof UnlockSystem !== "undefined") UnlockSystem.reset();

        // 덱 복원 및 소환 버튼 생성
        this._restoreDeckAndButtons();

        // 게임 상태 적용 (소환 버튼은 이미 생성됐으므로 재생성 안 함)
        this._applyState(state, turn, turnCount, true);
    },

    // ── 덱 복원 + 소환 버튼 생성 (공통) ─────────────────────────
    _restoreDeckAndButtons() {
        if (this._deckSnapshot && typeof DeckSystem !== "undefined") {
            DeckSystem.current.monsters = [...(this._deckSnapshot.monsters || [])];
            DeckSystem.current.spells   = [...(this._deckSnapshot.spells   || [])];
            DeckSystem.current.region   = this._deckSnapshot.region || null;
        }
        if (typeof createSummonButtons === "function") {
            GameState.currentPlayer = this.myPlayer;
            createSummonButtons();
        }
    },

    _showGameScreen() {
        const board = document.getElementById("board");
        if (board) {
            if (this.myPlayer === 2) board.classList.add("pvp-player2-board");
            else                     board.classList.remove("pvp-player2-board");
        }
        document.getElementById("pvpLobby").style.display   = "none";
        document.getElementById("gameScreen").style.display = "block";
    },

    async onEndTurn() {
        if (!this.isMyTurn()) return;

        if (typeof Timer !== "undefined") Timer.onTurnEnd(this.myPlayer);
        _processTurnEnd(GameState.currentPlayer);

        const nextTurn  = GameState.currentPlayer === 1 ? 2 : 1;
        const nextCount = (GameState.turnCount || 1) + 1;
        GameState.currentPlayer = nextTurn;
        GameState.turnCount     = nextCount;

        const state = this._serialize();
        await dbUpdate(`rooms/${this.roomId}`, {
            state, turn: nextTurn, turnCount: nextCount,
        });

        this._updateUI(nextTurn, nextCount);
        draw();
    },

    // ── 상태 적용 (게임 중 동기화용) ─────────────────────────────
    // skipButtons: true면 소환 버튼 재생성 건너뜀 (_initAsGuest에서 이미 생성)
    _applyState(state, turn, turnCount, skipButtons = false) {
        if (!state) return;

        const rawBoard = state.board;
        const boardLen = ROWS * COLS;
        const boardArr = Array.isArray(rawBoard)
            ? rawBoard
            : Array.from({ length: boardLen }, (_, i) => rawBoard[i] ?? null);

        GameState.board  = boardArr.map(c => c ?? null);
        GameState.deckHp = state.deckHp;
        GameState.paper  = state.paper;
        GameState.hands  = { 1: state.hands?.[1] || [], 2: state.hands?.[2] || [] };
        this.roomTurn    = turn;

        GameState.currentPlayer   = turn;
        GameState.turnCount       = turnCount;
        GameState.summonsThisTurn = 0;
        GameState.terrain         = state.terrain ? Object.assign({}, state.terrain) : {};

        // 스냅샷 없을 때만 폴백
        if (state.deck && typeof DeckSystem !== "undefined" && !this._deckSnapshot) {
            this._snapshotDeck();
            console.log("[PvP] 덱 폴백 복원:", DeckSystem.current.monsters);
        }

        // 소환 버튼: 초기화 시에만 생성, 이후 동기화에서는 덱만 복원
        if (!skipButtons && typeof createSummonButtons === "function" && this.myPlayer) {
            this._restoreDeckAndButtons();
        }

        GameState.selected     = null;
        GameState.moveCells    = [];
        GameState.attackCells  = [];
        GameState.spellTargets = [];

        this._updateUI(turn, turnCount);

        if (typeof Timer !== "undefined") {
            if (turn === this.myPlayer) Timer.start(turn);
            else                        Timer.stop();
        }

        if (!this._heartbeatInterval) this._startHeartbeat();

        draw();
    },

    notifyGameOver(winner) {
        if (!this.roomId) return;
        this.active = false;
        this._stopHeartbeat();
        dbUpdate(`rooms/${this.roomId}`, { status: "ended", winner: winner });
    },

    syncState() {
        if (!this.active || !this.roomId) return;
        const state = this._serialize();
        dbUpdate(`rooms/${this.roomId}`, { state: state });
    },

    _deckSnapshot: null,

    _snapshotDeck() {
        if (typeof DeckSystem !== "undefined") {
            if (DeckSystem.current.monsters.length === 0) {
                DeckSystem.reset();
                console.log("[PvP] 덱이 비어있어 기본 덱으로 초기화");
            }
            console.log("[PvP] 덱 스냅샷:", DeckSystem.current.monsters);
            this._deckSnapshot = {
                monsters: [...DeckSystem.current.monsters],
                spells:   [...DeckSystem.current.spells],
                region:   DeckSystem.current.region,
            };
        }
    },

    _serialize() {
        return {
            board: GameState.board.map(c => {
                if (!c) return null;
                const { _foxMoved, ...rest } = c;
                return rest;
            }),
            deckHp:  GameState.deckHp,
            paper:   GameState.paper,
            hands:   { 1: GameState.hands[1] || [], 2: GameState.hands[2] || [] },
            terrain: GameState.terrain || {},
            deck:    this._deckSnapshot || null,
        };
    },

    _updateUI(turn, turnCount) {
        const mine = turn === this.myPlayer;

        const btn = document.querySelector("button[onclick='endTurn()']");
        if (btn) {
            btn.disabled       = !mine;
            btn.style.opacity  = mine ? "1" : "0.4";
            btn.textContent    = mine ? "턴 종료" : "⏳ 상대 턴...";
        }

        document.querySelectorAll("#summonButtons button").forEach(b => {
            b.disabled      = !mine;
            b.style.opacity = mine ? "1" : "0.4";
        });
        const mergeBtn = document.getElementById("mergeModeBtn");
        if (mergeBtn) { mergeBtn.disabled = !mine; mergeBtn.style.opacity = mine ? "1" : "0.4"; }

        const turnBox = document.getElementById("turnText");
        if (turnBox) {
            turnBox.innerHTML = mine
                ? `⚔️ 내 턴! &nbsp;<span style="font-size:15px;color:#4caf50;">P${this.myPlayer}</span> | ${turnCount}턴`
                : `⏳ 상대 턴 &nbsp;<span style="font-size:15px;color:#e53935;">P${this.myPlayer}</span> | ${turnCount}턴`;
            const box = turnBox.closest(".box");
            if (box) {
                box.style.background  = mine ? "#e8ffe8" : "#ffe8e8";
                box.style.borderColor = mine ? "#4caf50" : "#e53935";
            }
        }
    },

    isMyTurn() {
        if (!this.active) return true;
        return this.roomTurn === this.myPlayer;
    },

    _onGameEnd(winner) {
        if (!this.active) return;
        this.active = false;
        this._stopHeartbeat();
        if (this.unsubscribe) this.unsubscribe();
        const roomId = this.roomId;
        if (roomId) setTimeout(() => dbRemove(`rooms/${roomId}`), 5000);
        gameOver(winner);
    },

    async leaveRoom() {
        if (!this.roomId) return;
        this._stopHeartbeat();
        if (this.unsubscribe) this.unsubscribe();
        await dbUpdate(`rooms/${this.roomId}`, { status: "ended", winner: null });
        this.active = false; this.roomId = null; this.myPlayer = null;
    },
};

export default PvP;
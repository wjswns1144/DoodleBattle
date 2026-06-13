const PassiveEvent = Object.freeze({
    ON_SUMMON:         "onSummon",
    ON_KILL:           "onKill",
    ON_DEATH:          "onDeath",
    ON_COUNTER:        "onCounter",
    ON_COUNTER_IMMUNE: "onCounterImmune",
    ON_MOVE:           "onMove",
    ON_MOVE_CHECK:     "onMoveCheck",
    ON_ATTACK_WALL:    "onAttackWall",
    ON_TERRAIN_COST:   "onTerrainCost",
    ON_STAT_UPDATE:    "onStatUpdate",
    ON_ENEMY_APPROACH: "onEnemyApproach",
    ON_MERGE:          "onMerge",
    ON_TURN_END:       "onTurnEnd",
    ON_HIT:            "onHit",
    ON_GUARD:          "onGuard",
    ON_TAKE_DAMAGE:    "onTakeDamage",
    ON_PROTECT:    "onProtect",
    ON_LEAP:       "onLeap",
    ON_TURN_START: "onTurnStart",
});

const monsterEffects = {

    // 향후 성벽 공격 보너스 몬스터용 — 현재 미사용 (삭제하지 말 것)
    wallBonus(unit, event) {
        if (event !== "onAttackWall") return;
        return 1;
    },

    // 복수: 이 유닛을 공격한 적이 반격 피해를 추가로 1 받는다
    // 발동: 피격 시 (onHit) — 공격자에게 +1 피해 반사
    bearCounter(unit, event) {
        if (event !== "onHit") return;
        return 1;
    },

    tigerKill(unit, event) {
        if (event !== "onKill") return;
        unit.acted = false;
    },

    foxExtraAttack(unit, event) {
        if (event !== "onMove") return;
        unit.acted     = false;
        unit._foxMoved = true;
    },

    boarCharge(unit, event) {
        if (event !== "onMoveCheck") return;
        return "charge";
    },

    bearTigerPassive(unit, event) {
        if (event === "onCounter") return 1;
        if (event === "onKill") { unit.acted = false; }
    },

    slimeMergeBonus(unit, event) {
        if (event !== "onMerge") return;
        return 2;
    },

    skeletonRevive(unit, event) {
        if (event !== "onDeath") return;
        if (unit.revived) return;
        if (Math.random() < 0.5) {
            unit.hp      = 1;
            unit.revived = true;
            unit.acted   = true;
            if (typeof log === "function") log("💀 스켈레톤 부활!");
            return true;
        }
    },

    // ── 신속: 반격 면역 ──────────────────────────────────────────
    swift(unit, event) {
        if (event === "onCounterImmune") return true;
    },

    // ── 무리: 주변 8칸 아군 수만큼 공격력 보너스 (최대 +3) ──────
    pack(unit, event) {
        if (event !== "onStatUpdate") return;
        if (typeof GameState === "undefined") return 0;

        const idx = GameState.board.indexOf(unit);
        if (idx === -1) return 0;

        const row = Math.floor(idx / COLS);
        const col = idx % COLS;
        let allies = 0;

        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (dr === 0 && dc === 0) continue;
                const r = row + dr;
                const c = col + dc;
                if (r < 0 || r >= ROWS || c < 0 || c >= COLS) continue;
                const neighbor = GameState.board[r * COLS + c];
                if (neighbor && neighbor.owner === unit.owner && !neighbor.base) allies++;
            }
        }
        return Math.min(allies, 3);
    },

    // ── 회피: 인접 적 감지 시 자동으로 1칸 후퇴 ─────────────────
    evade(unit, event) {
        if (event !== "onEnemyApproach") return;
        if (typeof GameState === "undefined") return;

        const idx = GameState.board.indexOf(unit);
        if (idx === -1) return;

        const row  = Math.floor(idx / COLS);
        const col  = idx % COLS;
        const dirs = [
            { dr: -1, dc: 0 }, { dr: 1, dc: 0 },
            { dr: 0, dc: -1 }, { dr: 0, dc: 1 },
        ];

        let threatDr = 0, threatDc = 0, hasThreat = false;
        for (const { dr, dc } of dirs) {
            const nr = row + dr, nc = col + dc;
            if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
            const neighbor = GameState.board[nr * COLS + nc];
            if (neighbor && neighbor.owner !== unit.owner && !neighbor.base) {
                threatDr  += dr;
                threatDc  += dc;
                hasThreat  = true;
            }
        }

        if (!hasThreat) return;

        const escapeDr = -Math.sign(threatDr);
        const escapeDc = -Math.sign(threatDc);

        const candidates = [];
        if (escapeDr !== 0) candidates.push({ dr: escapeDr, dc: 0 });
        if (escapeDc !== 0) candidates.push({ dr: 0, dc: escapeDc });
        if (escapeDr !== 0 && escapeDc !== 0) candidates.push({ dr: escapeDr, dc: escapeDc });

        for (const { dr, dc } of candidates) {
            const nr = row + dr, nc = col + dc;
            if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
            const target = nr * COLS + nc;
            if (GameState.board[target] === null) {
                GameState.board[target] = unit;
                GameState.board[idx]    = null;
                if (typeof log === "function") log(`🕊 ${unit.name} 회피`);
                return;
            }
        }
    },

    // ── 더블점프: 같은 턴 이동 2회 ───────────────────────────────
    doubleJump(unit, event) {
        if (event === "onMove") {
            if (!unit._jumped) {
                unit._jumped = true;
                unit.acted   = false;
                return "first";
            }
            unit._jumped = false;
            unit.acted   = true;
            return "second";
        }
        if (event === "onTurnEnd") {
            unit._jumped = false;
        }
    },

    // 수호자: 바로 앞(적 방향)에 위치하며 뒤 아군 대신 피해를 받는다
    // combat.js의 _findGuardianFor()에서 위치 판단 후 onGuard 트리거
    mountainGuardian(unit, event) {
        if (event !== "onGuard") return;
        return true;
    },

    // 방패: 받는 피해 -1 (최소 1 보장은 combat.js에서 처리)
    shield(unit, event) {
        if (event !== "onTakeDamage") return;
        return -1;
    },

    // 보호: 인접 아군이 피해를 받을 때 대신 받는다
    // 수호자(mountainGuardian)가 뒤 아군을 보호하는 것과 달리
    // 보호는 인접(상하좌우) 아군 전체를 대상으로 함
    // combat.js의 _findProtectorFor()에서 판단
    protect(unit, event) {
        if (event !== "onProtect") return;
        return true;
    },

    // 도약: 이동 시 중간 장애물 무시하고 목표 칸으로 이동
    // doubleJump와 별개 패시브
    // game.js 이동 처리에서 onLeap 이벤트로 판단
    leap(unit, event) {
        if (event !== "onLeap") return;
        return true;
    },

    // 평화: 이 유닛이 처치될 때 해당 위치에 평화 토큰 생성
    // 평화 토큰: 다음 턴 동안 해당 칸에 소환 불가
    // TODO: 토큰 시스템 미구현 — 패시브 구조만 추가
    peace(unit, event) {
        if (event !== "onDeath") return;
        // TODO: 평화 토큰 생성 로직 구현 필요
        if (typeof log === "function") log(`☮ ${unit.name} 평화 발동`);
    },

    // 그림자: 이동 후 은신 상태 진입
    // 은신: 다음 공격을 받을 때까지 적의 공격 대상에서 제외
    // TODO: 은신 상태 시스템 미구현 — 패시브 구조만 추가
    shadow(unit, event) {
        if (event !== "onMove") return;
        // TODO: 은신 상태 부여 로직 구현 필요
        if (typeof log === "function") log(`🌑 ${unit.name} 그림자 진입`);
    },

    // 산군: 산악 필드 위에 있을 때 매 턴 체력 재생 + 우두머리 획득
    // TODO: 필드 시스템 미구현 — 패시브 구조만 추가
    mountainKing(unit, event) {
        if (event !== "onTurnStart") return;
        // TODO: 산악 필드 위치 체크 + 재생 + 우두머리 로직 구현 필요
    },

    // 암습: 이동 후 첫 공격 피해 +2 (여우★2 전용)
    // TODO: 여우★2 구현 시 연결 예정
    ambush(unit, event) {
        if (event !== "onFirstAttackAfterMove") return;
        return 2;
    },
};

// ── 무리 보너스 일괄 적용 (draw() 전에 호출) ────────────────────
function applyPackBonus() {
    if (typeof GameState === "undefined") return;
    GameState.board.forEach(unit => {
        if (!unit || unit.base) return;
        if (!unit.passiveKeys?.includes("pack")) return;
        if (unit.baseAtk === undefined) unit.baseAtk = unit.atk;
        const bonus = monsterEffects.pack(unit, "onStatUpdate");
        unit.atk = unit.baseAtk + (typeof bonus === "number" ? bonus : 0);
    });
}

function triggerPassives(unit, event) {
    if (!unit || !unit.passiveKeys || unit.passiveKeys.length === 0) return null;
    for (const key of unit.passiveKeys) {
        const fn = monsterEffects[key];
        if (!fn) continue;
        const result = fn(unit, event);
        if (result !== undefined && result !== null) return result;
    }
    return null;
}

// 하위 호환을 위해 triggerPassive는 triggerPassives의 별칭으로 유지
const triggerPassive = triggerPassives;

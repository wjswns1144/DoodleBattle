const Combat = {

    // 직선 경로에 유닛이 있는지 확인
    isBlocked(attackerIndex, defenderIndex) {
        const attackerRow = Math.floor(attackerIndex / COLS);
        const attackerCol = attackerIndex % COLS;
        const defenderRow = Math.floor(defenderIndex / COLS);
        const defenderCol = defenderIndex % COLS;

        const sameRow = attackerRow === defenderRow;
        const sameCol = attackerCol === defenderCol;

        if (sameRow) {
            const start = Math.min(attackerCol, defenderCol) + 1;
            const end   = Math.max(attackerCol, defenderCol);
            for (let c = start; c < end; c++) {
                if (GameState.board[attackerRow * COLS + c]) return true;
            }
        }

        if (sameCol) {
            const start = Math.min(attackerRow, defenderRow) + 1;
            const end   = Math.max(attackerRow, defenderRow);
            for (let r = start; r < end; r++) {
                if (GameState.board[r * COLS + attackerCol]) return true;
            }
        }

        return false;
    },

    // 공격 유효성 검사 — 실패 이유 반환, 통과하면 null
    validate(attackerIndex, defenderIndex) {
        const attackerRow = Math.floor(attackerIndex / COLS);
        const attackerCol = attackerIndex % COLS;
        const defenderRow = Math.floor(defenderIndex / COLS);
        const defenderCol = defenderIndex % COLS;

        const sameRow = attackerRow === defenderRow;
        const sameCol = attackerCol === defenderCol;

        if (!sameRow && !sameCol) return "직선 공격만 가능합니다.";

        const distance = sameRow
            ? Math.abs(attackerCol - defenderCol)
            : Math.abs(attackerRow - defenderRow);

        const attacker = GameState.board[attackerIndex];
        if (distance > attacker.range) return "사거리가 부족합니다.";

        if (this.isBlocked(attackerIndex, defenderIndex))
            return "중간에 유닛이 있어 공격할 수 없습니다.";

        return null;
    },

    // 분신 공격 처리
    attackBase(attacker, defender, bonusAtk = 0) {
        const totalDmg = attacker.atk + bonusAtk;
        GameState.deckHp[defender.owner] -= totalDmg;
        if (GameState.deckHp[defender.owner] < 0)
            GameState.deckHp[defender.owner] = 0;

        // [BUG #5 수정] bonusAtk 포함한 실제 데미지 로그
        log(`👑 P${defender.owner} 덱 -${totalDmg}`);

        if (GameState.deckHp[defender.owner] <= 0)
            gameOver(GameState.currentPlayer);
    },

    // [BUG #4 수정] 반격 처리 — 직선 거리로 사거리 체크
    counter(attacker, attackerIndex, defender, defenderIndex) {
        const immune = triggerPassive(attacker, "onCounterImmune");
        if (immune) return;

        const attackerRow = Math.floor(attackerIndex / COLS);
        const attackerCol = attackerIndex % COLS;
        const defenderRow = Math.floor(defenderIndex / COLS);
        const defenderCol = defenderIndex % COLS;

        // 반격은 직선(같은 행 또는 같은 열)일 때만 가능
        const sameRow = attackerRow === defenderRow;
        const sameCol = attackerCol === defenderCol;
        if (!sameRow && !sameCol) return; // 직선이 아니면 반격 없음

        const distance = sameRow
            ? Math.abs(attackerCol - defenderCol)
            : Math.abs(attackerRow - defenderRow);
        if (distance > defender.range) return;

        let counterPower = defender.atk;
        const bonus = triggerPassive(defender, "onCounter");
        if (typeof bonus === "number") counterPower += bonus;

        attacker.hp -= counterPower;

        if (attacker.hp <= 0) {
            log(`<span style="color:gray;">${attacker.name}</span> 반격에 사망`);
            GameState.board[attackerIndex] = null;

            if (typeof UnlockSystem !== "undefined") {
                UnlockSystem.recordCounterKill(defender.owner, defender.name);
            }
        }
    },

    // 메인 전투 실행
    // 반환값: "killed" | "survived" | "base" | null
    resolve(attackerIndex, defenderIndex) {
        const error = this.validate(attackerIndex, defenderIndex);
        if (error) {
            log(error);
            return null;
        }

        const attacker = GameState.board[attackerIndex];
        const defender = GameState.board[defenderIndex];

        // 분신 공격
        if (defender.base) {
            const wallBonus = triggerPassive(attacker, "onAttackWall");
            const bonusAtk  = typeof wallBonus === "number" ? wallBonus : 0;
            this.attackBase(attacker, defender, bonusAtk);
            attacker.acted = true;
            return "base";
        }

        // 일반 공격 — 수호자 체크
        let actualDefender    = defender;
        let actualDefenderIdx = defenderIndex;

        const guardianData = _findGuardianFor(defenderIndex);
        if (guardianData) {
            actualDefender    = guardianData.guardian;
            actualDefenderIdx = guardianData.guardianIdx;
            log(`🛡 ${actualDefender.name} 이(가) ${defender.name} 대신 피해를 받음`);
        }

        // 방패 패시브 피해 감소 계산
        let dmg = attacker.atk;
        const shieldBonus = triggerPassives(actualDefender, "onTakeDamage");
        if (typeof shieldBonus === "number") {
            dmg = Math.max(1, dmg + shieldBonus);
        }

        actualDefender.hp -= dmg;

        // 복수 패시브: 피격된 유닛이 bearCounter를 가지면 공격자에게 추가 피해
        const revengeBonus = triggerPassives(actualDefender, "onHit");
        if (typeof revengeBonus === "number" && revengeBonus > 0) {
            attacker.hp -= revengeBonus;
            log(`⚔️ 복수! ${attacker.name} 추가 피해 -${revengeBonus}`);
            if (attacker.hp <= 0) {
                log(`<span style="color:gray;">${attacker.name}</span> 복수로 사망`);
                GameState.board[attackerIndex] = null;
            }
        }

        if (actualDefender.hp <= 0) {
            const revived = triggerPassives(actualDefender, "onDeath");
            if (!revived) {
                log(`<span style="color:red;font-weight:bold;">${actualDefender.name}</span> 처치`);
                GameState.board[actualDefenderIdx] = null;

                if (typeof UnlockSystem !== "undefined" && GameState.board[attackerIndex]) {
                    UnlockSystem.recordKill(
                        GameState.board[attackerIndex].owner,
                        GameState.board[attackerIndex].name
                    );
                }

                if (GameState.board[attackerIndex]) {
                    GameState.board[attackerIndex].acted = true;
                    triggerPassives(GameState.board[attackerIndex], "onKill");
                }

                return "killed";
            }
        }

        // 반격은 원래 defender 기준 (수호자가 끼어들어도 반격은 원래 타겟이 함)
        this.counter(attacker, attackerIndex, defender, defenderIndex);
        return "survived";
    },

    // 돌진 패시브 처리 — onMoveCheck === "charge" 확인 후 호출부에서 실행
    applyCharge(unitIndex, fromIndex, toIndex) {
        const fromRow = Math.floor(fromIndex / COLS);
        const fromCol = fromIndex % COLS;
        const toRow   = Math.floor(toIndex / COLS);
        const toCol   = toIndex % COLS;

        const dr = Math.sign(toRow - fromRow);
        const dc = Math.sign(toCol - fromCol);
        if ((dr === 0) === (dc === 0)) return; // 직선 이동이 아니면 무효

        const unit     = GameState.board[unitIndex];
        const frontIdx = unitIndex + dr * COLS + dc;
        const pushIdx  = frontIdx  + dr * COLS + dc;

        if (frontIdx < 0 || frontIdx >= GameState.board.length) return;
        const frontUnit = GameState.board[frontIdx];
        if (!frontUnit || frontUnit.owner === GameState.currentPlayer || frontUnit.base) return;

        const pushable =
            pushIdx >= 0 &&
            pushIdx < GameState.board.length &&
            GameState.board[pushIdx] === null &&
            Math.floor(pushIdx / COLS) === Math.floor(frontIdx / COLS) + dr &&
            (pushIdx % COLS) === (frontIdx % COLS) + dc;

        if (pushable) {
            GameState.board[pushIdx]  = frontUnit;
            GameState.board[frontIdx] = null;
            log(`🐗 돌진 → ${frontUnit.name} 밀려남`);
        } else {
            frontUnit.hp -= unit.atk;
            log(`🐗 돌진 충돌 -${unit.atk}`);
            if (frontUnit.hp <= 0) {
                log(`${frontUnit.name} 처치`);
                GameState.board[frontIdx] = null;
            }
        }
    },
};

// 해당 인덱스 유닛을 보호하는 수호자 유닛을 탐색
// 수호자는 보호 대상의 "앞" 칸에 위치해야 함
// 플레이어1 수호자: 보호 대상보다 위(row-1)에 위치
// 플레이어2 수호자: 보호 대상보다 아래(row+1)에 위치
// 보호 대상 인덱스 기준으로 수호자 유닛을 탐색
// 수호자는 보호 대상의 "앞"(적 진영 방향) 같은 열에 위치해야 함
// 플레이어1 기준: 위쪽(row-1)이 앞
// 플레이어2 기준: 아래쪽(row+1)이 앞
function _findGuardianFor(defenderIndex) {
    const defender = GameState.board[defenderIndex];
    if (!defender || defender.base) return null;

    const defRow  = Math.floor(defenderIndex / COLS);
    const defCol  = defenderIndex % COLS;

    const frontRow = defender.owner === 1 ? defRow - 1 : defRow + 1;
    if (frontRow < 0 || frontRow >= ROWS) return null;

    const frontIdx  = frontRow * COLS + defCol;
    const frontUnit = GameState.board[frontIdx];
    if (!frontUnit) return null;
    if (frontUnit.owner !== defender.owner) return null;
    if (frontUnit.base) return null;
    if (!frontUnit.passiveKeys?.includes("mountainGuardian")) return null;

    return { guardian: frontUnit, guardianIdx: frontIdx };
}
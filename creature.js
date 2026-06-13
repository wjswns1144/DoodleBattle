function getCreatureGrade(totalCost) {
    if (totalCost <= 3) return "소형";
    if (totalCost <= 6) return "중형";
    return "대형";
}

function calcCreatureStat(unitA, unitB) {
    const atk   = Math.round((unitA.atk + unitB.atk) * 0.75);
    const hp    = Math.round((unitA.hp  + unitB.hp)  * 0.75);
    const range = Math.max(unitA.range, unitB.range);
    const move  = Math.max(unitA.move,  unitB.move);
    return { atk, hp, range, move };
}

function getUnitCost(unit) {
    const fromMonsters = monsters[unit.name];
    if (fromMonsters) return fromMonsters.cost;
    const fromMerged = mergedMonsters[unit.name];
    if (fromMerged) return fromMerged.cost;
    return 1;
}

function createCreature(unitA, unitB) {
    const stat      = calcCreatureStat(unitA, unitB);
    const totalCost = getUnitCost(unitA) + getUnitCost(unitB);
    const grade     = getCreatureGrade(totalCost);

    return {
        name:      grade + "괴물",
        isCreature: true,
        grade:     grade,
        owner:     null,
        acted:     false,
        hp:        stat.hp,
        maxHp:     stat.hp,
        atk:       stat.atk,
        range:     stat.range,
        move:      stat.move,
        special:   grade + " 괴물 — 랜덤 행동",
        image:     "images/creature_" + { "소형": "small", "중형": "medium", "대형": "large" }[grade] + ".png",
    };
}

function runCreatureAI() {
    const dirs = [-COLS, COLS, -1, 1];

    for (let i = 0; i < GameState.board.length; i++) {

        const creature = GameState.board[i];
        if (!creature || !creature.isCreature) continue;

        // ── 이동 ──────────────────────────────────────────────────
        const row = Math.floor(i / COLS);
        const col = i % COLS;

        // 4방향 섞기
        const shuffled = dirs
            .map(d => ({ d, r: Math.random() }))
            .sort((a, b) => a.r - b.r)
            .map(x => x.d);

        let newIndex = i;
        for (const dir of shuffled) {
            const target = i + dir;
            if (target < 0 || target >= GameState.board.length) continue;

            // 좌우 경계 처리 (행이 달라지면 무효)
            if (dir === -1 && col === 0) continue;
            if (dir ===  1 && col === COLS - 1) continue;

            if (GameState.board[target] === null) {
                GameState.board[target] = creature;
                GameState.board[i] = null;
                newIndex = target;
                break;
            }
        }

        // ── 공격 ──────────────────────────────────────────────────
        const newRow = Math.floor(newIndex / COLS);
        const newCol = newIndex % COLS;

        const targets = [];
        for (let j = 0; j < GameState.board.length; j++) {
            const unit = GameState.board[j];
            if (!unit || unit.isCreature) continue;

            const r = Math.floor(j / COLS);
            const c = j % COLS;
            const dist = Math.abs(newRow - r) + Math.abs(newCol - c);
            if (dist <= creature.range) targets.push(j);
        }

        if (targets.length > 0) {
            const pick = targets[Math.floor(Math.random() * targets.length)];
            const defender = GameState.board[pick];
            defender.hp -= creature.atk;

            if (defender.hp <= 0) {
                log(creature.name + "에게 " + defender.name + " 사망");
                GameState.board[pick] = null;
            } else {
                log(creature.name + "이 " + defender.name + " 공격 (-" + creature.atk + ")");
            }
        }

        log(creature.name + " 이 이상한 행동을 합니다!");
    }
}

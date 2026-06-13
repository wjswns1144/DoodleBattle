const ROWS = 8;
const COLS = 7;

const GameState = {
    board: [],
    currentPlayer: 1,
    selected: null,
    selectedSummon: null,
    summonsThisTurn: 0,
    moveCells: [],
    attackCells: [],
    spellTargets: [],
    deckHp: { 1: 20, 2: 20 },
    paper: { 1: 10, 2: 10 },
    hands: { 1: [], 2: [] },
    selectedSpell: null,
    mergeMode: false,
    turnCount: 1,
    terrain: {},
};

function startGame() {
    document.getElementById("mainMenu").style.display    = "none";
    document.getElementById("lobbyScreen").style.display = "none";
    document.getElementById("gameScreen").style.display  = "block";
    init();
}

function startTutorial() {
    document.getElementById("mainMenu").style.display    = "none";
    document.getElementById("lobbyScreen").style.display = "none";
    document.getElementById("gameScreen").style.display  = "block";
    init();
    if (typeof Tutorial !== "undefined") Tutorial.start();
}

function goToMenu() {
    const answer = confirm("게임을 종료하고 메인 화면으로 이동할까요?");
    if (answer) { location.reload(); }
}

function showGuide() {
    alert(
`낙서 전쟁

목표
상대 분신(👑) 공격

분신이 피해를 입으면
상대 덱 체력이 감소

덱 체력 0이 되면 승리`
    );
}

function showMonsterBook() {
    document.getElementById("mainMenu").style.display    = "none";
    document.getElementById("lobbyScreen").style.display = "none";
    document.getElementById("monsterBook").style.display = "block";
    renderMonsterBook("전체", "");
}

function closeMonsterBook() {
    document.getElementById("monsterBook").style.display = "none";
    const lobby = document.getElementById("lobbyScreen");
    if (lobby && lobby.style.display !== "none") {
        // 이미 로비가 열려 있으면 유지
    } else if (lobby) {
        lobby.style.display = "block";
    } else {
        document.getElementById("mainMenu").style.display = "block";
    }
}

function renderMonsterBook(tab, query) {
    const TABS = ["전체", "동물", "마법생물", "보스", "합체", "괴물", "산악", "숲", "해양", "마법"];
    const q = (query || "").trim().toLowerCase();

    const tabsHtml = TABS.map(t => `
        <button
            style="${t === tab ? "background:gold;" : ""}"
            onclick="renderMonsterBook('${t}', document.getElementById('bookSearch').value)">
            ${t}
        </button>`
    ).join("");

    let cardsHtml = "";

    if (tab === "괴물") {
        const grades = [
            { grade: "소형", costDesc: "합산 코스트 ≤ 3" },
            { grade: "중형", costDesc: "합산 코스트 4 ~ 6" },
            { grade: "대형", costDesc: "합산 코스트 7+" },
        ];
        grades
            .filter(g => !q || (g.grade + "괴물").includes(q))
            .forEach(g => {
                cardsHtml += `
                <div class="monsterCard">
                    <span class="tribeBadge">괴물</span>
                    <h3>${g.grade}괴물</h3>
                    <div style="color:#888;font-size:12px;">${g.costDesc}</div>
                    <hr>
                    <div>랜덤 행동 AI</div>
                    <div style="font-size:11px;color:#aaa;margin-top:4px;">이상한 합체로 탄생</div>
                </div>`;
            });
    } else {
        let entries = [];
        const regionTabs  = ["산악", "숲", "해양", "마법"];
        const isRegionTab = regionTabs.includes(tab);

        if (tab !== "합체") {
            for (let name in monsters) {
                const m = monsters[name];
                const regionMatch = isRegionTab
                    ? (m.region && m.region.split("|").includes(tab))
                    : m.tribe === tab;
                if (tab === "전체" || regionMatch)
                    entries.push({ name, data: m, source: "normal" });
            }
        }

        for (let name in mergedMonsters) {
            const m = mergedMonsters[name];
            const regionMatch = isRegionTab
                ? (m.region && m.region.split("|").includes(tab))
                : m.tribe === tab;
            if (tab === "합체" || tab === "전체" || regionMatch)
                entries.push({ name, data: m, source: "merged" });
        }

        if (q) entries = entries.filter(e => e.name.toLowerCase().includes(q));

        entries.forEach(({ name, data, source }) => {
            const imgHtml = data.image
                ? `<img src="${data.image}" width="80">`
                : `<div style="width:80px;height:80px;line-height:80px;background:#eee;display:inline-block;">?</div>`;
            const badgeHtml = data.tribe
                ? `<span class="tribeBadge">${data.tribe}</span>`
                : "";
            let recipeHtml = "";
            if (source === "merged") {
                const entry = Object.entries(mergeTable).find(([k, v]) => v === name);
                if (entry) recipeHtml = `<div style="font-size:11px;color:#666;margin-top:4px;">재료: ${entry[0].replace("+", " + ")}</div>`;
            }
            cardsHtml += `
            <div class="monsterCard">
                ${badgeHtml}
                ${imgHtml}
                <h3>${name}</h3>
                공격력: ${data.atk} / 체력: ${data.hp}<br>
                사거리: ${data.range} / 이동력: ${data.move}<br>
                코스트: ${data.cost}
                <hr>
                <div style="min-height:30px;">${data.special || ""}</div>
                ${recipeHtml}
            </div>`;
        });
    }

    if (!cardsHtml)
        cardsHtml = `<p style="color:#999;">해당하는 몬스터가 없습니다.</p>`;

    document.getElementById("monsterBook").innerHTML = `
        <div style="max-width:960px;margin:0 auto;padding:20px;">
            <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
                <button onclick="closeMonsterBook()"
                    style="font-size:14px;padding:5px 14px;flex-shrink:0;">← 로비</button>
                <h1 style="margin:0;">🎨 몬스터 도감</h1>
            </div>
            <input
                id="bookSearch"
                type="text"
                placeholder="몬스터 이름 검색..."
                value="${query || ""}"
                oninput="renderMonsterBook('${tab}', this.value)"
                style="padding:8px;width:260px;margin-bottom:12px;">
            <div style="margin-bottom:16px;">${tabsHtml}</div>
            <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:15px;">
                ${cardsHtml}
            </div>
        </div>
    `;
}

function init() {
    if (typeof UnlockSystem !== "undefined") UnlockSystem.reset();

    GameState.board          = [];
    GameState.currentPlayer  = 1;
    GameState.summonsThisTurn = 0;
    GameState.paper          = { 1: 10, 2: 10 };
    GameState.hands          = { 1: [], 2: [] };
    GameState.deckHp         = { 1: 20, 2: 20 };
    GameState.selectedSpell  = null;
    GameState.selected       = null;
    GameState.mergeMode      = false;
    GameState.moveCells      = [];
    GameState.attackCells    = [];
    GameState.spellTargets   = [];
    GameState.turnCount      = 1;
    GameState.terrain        = {};

    for (let i = 0; i < ROWS * COLS; i++) GameState.board.push(null);

    GameState.board[10] = { name: "👑", owner: 2, base: true };
    GameState.board[45] = { name: "👑", owner: 1, base: true };

    for (let i = 0; i < 3; i++) {
        GameState.hands[1].push(spellPool[Math.floor(Math.random() * spellPool.length)]);
        GameState.hands[2].push(spellPool[Math.floor(Math.random() * spellPool.length)]);
    }

    if (typeof PvP === "undefined" || !PvP.active) {
        createSummonButtons();
    }

    if (typeof Timer !== "undefined") Timer.reset();

    draw();
}

// ── 로그 토글 (변수명 충돌 방지: logEl 사용) ─────────────────────
function toggleLog() {
    const logEl = document.getElementById("log");
    logEl.style.display = logEl.style.display === "none" ? "block" : "none";
}

function updateMoveCells(index) {
    GameState.moveCells = [];
    const unit = GameState.board[index];
    if (!unit) return;

    const moveLimit     = unit.move;
    const row           = Math.floor(index / COLS);
    const col           = index % COLS;
    const ignoreTerrain = triggerPassive(unit, "onTerrainCost") === "ignore";

    for (let i = 0; i < GameState.board.length; i++) {
        if (GameState.board[i] !== null) continue;
        const r    = Math.floor(i / COLS);
        const c    = i % COLS;
        const dist = Math.abs(row - r) + Math.abs(col - c);
        if (dist > moveLimit) continue;
        const terrainCost = (!ignoreTerrain && GameState.terrain[i]) ? 1 : 0;
        if (dist + terrainCost <= moveLimit) GameState.moveCells.push(i);
    }
}

function updateAttackCells(index) {
    GameState.attackCells = [];
    const unit = GameState.board[index];
    if (!unit) return;

    const row = Math.floor(index / COLS);
    const col = index % COLS;

    for (let i = 0; i < GameState.board.length; i++) {
        if (!GameState.board[i] || GameState.board[i].owner === GameState.currentPlayer) continue;
        const r       = Math.floor(i / COLS);
        const c       = i % COLS;
        const sameRow = row === r;
        const sameCol = col === c;
        if (!sameRow && !sameCol) continue;
        const distance = sameRow ? Math.abs(col - c) : Math.abs(row - r);
        if (distance > unit.range) continue;
        if (Combat.isBlocked(index, i)) continue;
        GameState.attackCells.push(i);
    }
}

function createSummonButtons() {
    const container = document.getElementById("summonButtons");
    container.innerHTML = "";

    const nameList = (typeof DeckSystem !== "undefined" && DeckSystem.current.monsters.length > 0)
        ? DeckSystem.current.monsters
        : Object.keys(monsters);

    for (let name of nameList) {
        const m      = monsters[name];
        const locked = typeof UnlockSystem !== "undefined" &&
            !UnlockSystem.isUnlocked(GameState.currentPlayer, name);

        const btn = document.createElement("button");
        btn.style.width         = "90px";
        btn.style.display       = "inline-flex";
        btn.style.flexDirection = "column";
        btn.style.alignItems    = "center";
        btn.style.padding       = "6px 4px";

        if (locked) {
            btn.style.opacity = "0.5";
            btn.style.cursor  = "not-allowed";
            btn.innerHTML = `
                <span style="font-size:28px;line-height:40px;">🔒</span>
                <span style="font-size:13px;">???</span>
            `;
            btn.onclick = () => {
                if (typeof UnlockSystem !== "undefined") {
                    const progress = UnlockSystem.getProgress(GameState.currentPlayer, name);
                    log(`🔒 ${name}: ${progress}`);
                }
            };
        } else {
            const imgHtml = m.image
                ? `<img src="${m.image}" width="40" height="40" style="object-fit:contain;">`
                : `<span style="font-size:28px;line-height:40px;">?</span>`;
            btn.innerHTML = `
                ${imgHtml}
                <span style="font-size:13px;">${name}</span>
                <span style="font-size:12px;color:#888;">(${m.cost})</span>
            `;
            btn.onclick = () => selectSummon(name);
            btn.title =
`공격력 : ${m.atk}
체력 : ${m.hp}
사거리 : ${m.range}
이동력 : ${m.move}

특수능력 :
${m.special}`;
        }
        container.appendChild(btn);
    }
}

function selectSpell(index) {
    GameState.selectedSpell = index;
    GameState.spellTargets  = [];

    const card       = GameState.hands[GameState.currentPlayer][index];
    const targetType = spells[card].targets;

    // [BUG #8 수정] "선택" 로그 제거

    for (let i = 0; i < GameState.board.length; i++) {
        if (GameState.board[i] && targetType === "ally" &&
            GameState.board[i].owner === GameState.currentPlayer &&
            !GameState.board[i].base)
            GameState.spellTargets.push(i);

        if (GameState.board[i] && targetType === "enemy" &&
            GameState.board[i].owner !== GameState.currentPlayer &&
            !GameState.board[i].base)
            GameState.spellTargets.push(i);

        if (GameState.board[i] === null && targetType === "empty")
            GameState.spellTargets.push(i);
    }
    draw();
}

// [BUG #6 수정] drawSpell: player 인수를 받아 해당 플레이어 손패에만 드로우
function drawSpell(player) {
    const p = player || GameState.currentPlayer;

    if (GameState.hands[p].length >= 7) {
        GameState.hands[p].shift();
        // "버림" 로그 제거 (간결화)
    }

    const card = spellPool[Math.floor(Math.random() * spellPool.length)];
    GameState.hands[p].push(card);
    // "획득" 로그 제거 (간결화)
}

function toggleMergeMode() {
    if (!GameState.mergeMode) {
        GameState.mergeMode   = true;
        GameState.selected    = null;
        GameState.moveCells   = [];
        GameState.attackCells = [];
    } else {
        GameState.mergeMode = false;
        GameState.selected  = null;
    }
    draw();
}

function selectSummon(name) {
    GameState.moveCells      = [];
    GameState.attackCells    = [];
    GameState.selected       = null;
    GameState.selectedSummon = name;
    draw();
    // "소환 위치 선택 중" 로그 제거 (간결화)
}

function summonAt(index, name) {
    if (GameState.board[index] !== null) return;

    if (typeof UnlockSystem !== "undefined" &&
        !UnlockSystem.isUnlocked(GameState.currentPlayer, name)) {
        log(`🔒 ${name} 해금 조건: ${UnlockSystem.getProgress(GameState.currentPlayer, name)}`);
        return;
    }

    if (GameState.summonsThisTurn >= 3) {
        log("소환은 턴당 최대 3마리입니다.");
        return;
    }

    const monster = monsters[name];

    if (GameState.paper[GameState.currentPlayer] < monster.cost) {
        log("종이가 부족합니다.");
        return;
    }

    GameState.board[index] = {
        name:    name,
        level:   1,
        hp:      monster.hp,
        maxHp:   monster.hp,
        baseHp:  monster.hp,
        atk:     monster.atk,
        baseAtk: monster.atk,
        range:   monster.range,
        move:    monster.move,
        passiveKeys: [...(monster.passiveKeys || [])],
        special: monster.special,
        image:   monster.image,
        owner:   GameState.currentPlayer,
        acted:   true,
    };

    triggerPassive(GameState.board[index], "onSummon");
    GameState.paper[GameState.currentPlayer] -= monster.cost;
    GameState.summonsThisTurn++;

    log(`${name} 소환`);

    if (typeof UnlockSystem !== "undefined")
        UnlockSystem.recordSummon(GameState.currentPlayer, name);

    if (typeof Tutorial !== "undefined") Tutorial.onEvent("summon");
    if (typeof PvP !== "undefined" && PvP.active && PvP.isMyTurn()) PvP.syncState();
}

function selectMerge(index) {
    const unit = GameState.board[index];
    if (!unit || unit.owner !== GameState.currentPlayer || unit.base) return;

    if (GameState.selected === null) {
        GameState.selected  = index;
        GameState.mergeMode = true;
        draw();
        return;
    }

    const nameA  = GameState.board[GameState.selected].name;
    const nameB  = unit.name;
    const result = getMergeResult(nameA, nameB);

    const hasEvoA = nameA.includes("★");
    const hasEvoB = nameB.includes("★");
    if ((hasEvoA || hasEvoB) && !result) {
        log("진화한 몬스터는 합체할 수 없습니다.");
        GameState.selected  = null;
        GameState.mergeMode = false;
        draw();
        return;
    }

    if (result) {
        mergeAt(GameState.selected, index);
    } else {
        mergeCreature(GameState.selected, index);
    }
}

function mergeAt(indexA, indexB) {
    const nameA      = GameState.board[indexA].name;
    const nameB      = GameState.board[indexB].name;
    const resultName = getMergeResult(nameA, nameB);
    const data       = mergedMonsters[resultName];
    const bonus      = getMergeBonus(nameA, nameB);

    GameState.board[indexA] = {
        name:    resultName,
        level:   1,
        hp:      data.hp + bonus,
        maxHp:   data.hp + bonus,
        baseHp:  data.hp + bonus,
        atk:     data.atk,
        baseAtk: data.atk,
        range:   data.range,
        move:    data.move,
        passiveKeys: [...(data.passiveKeys || [])],
        special: data.special,
        image:   data.image || null,
        owner:   GameState.currentPlayer,
        acted:   true,
    };

    GameState.board[indexB] = null;
    GameState.mergeMode     = false;
    GameState.selected      = null;

    log(`합체 → ${resultName}`);
    if (typeof Tutorial !== "undefined") Tutorial.onEvent("merge");
    draw();
}

function mergeCreature(indexA, indexB) {
    const resultName = getMergeResult(
        GameState.board[indexA].name,
        GameState.board[indexB].name
    );
    if (resultName && typeof UnlockSystem !== "undefined" &&
        !UnlockSystem.isUnlocked(GameState.currentPlayer, resultName)) {
        log(`🔒 ${resultName}: ${UnlockSystem.getProgress(GameState.currentPlayer, resultName)}`);
        GameState.mergeMode = false;
        GameState.selected  = null;
        draw();
        return;
    }

    const ok = confirm("⚠️ 정체불명의 합체입니다! 괴물이 탄생할 수 있어요. 계속할까요?");
    if (!ok) {
        GameState.mergeMode = false;
        GameState.selected  = null;
        draw();
        return;
    }

    const creature = createCreature(GameState.board[indexA], GameState.board[indexB]);
    GameState.board[indexA] = creature;
    GameState.board[indexB] = null;
    GameState.mergeMode     = false;
    GameState.selected      = null;

    log(`괴물 탄생 → ${creature.name}`);
    draw();
}

function triggerEvadeForAll() {
    GameState.board.forEach((unit, idx) => {
        if (!unit || unit.base) return;
        const isEvade = unit.passiveKeys?.includes("evade");
        if (!isEvade) return;

        const row  = Math.floor(idx / COLS);
        const col  = idx % COLS;
        const dirs = [{ dr: -1, dc: 0 }, { dr: 1, dc: 0 }, { dr: 0, dc: -1 }, { dr: 0, dc: 1 }];
        const hasEnemy = dirs.some(({ dr, dc }) => {
            const r = row + dr, c = col + dc;
            if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return false;
            const n = GameState.board[r * COLS + c];
            return n && n.owner !== unit.owner && !n.base;
        });
        if (hasEnemy) triggerPassive(unit, "onEnemyApproach");
    });
}

function clickCell(index) {
    if (typeof PvP !== "undefined" && PvP.active && !PvP.isMyTurn()) return;

    // 같은 칸 클릭 → 선택 해제
    if (GameState.selected === index) {
        GameState.moveCells   = [];
        GameState.attackCells = [];
        GameState.selected    = null;
        GameState.mergeMode   = false;
        draw();
        return;
    }

    // 합체 모드
    if (GameState.mergeMode) {
        if (GameState.board[index] === null) {
            GameState.mergeMode = false;
            GameState.selected  = null;
            draw();
            return;
        }
        selectMerge(index);
        return;
    }

    // 소환 중
    if (GameState.selectedSummon) {
        const row        = Math.floor(index / COLS);
        const summonZone = GameState.currentPlayer === 1 ? row >= 6 : row <= 1;

        if (!summonZone) {
            GameState.selectedSummon = null;
            draw();
            return;
        }
        if (GameState.board[index] !== null) {
            GameState.selectedSummon = null;
            draw();
            return;
        }

        summonAt(index, GameState.selectedSummon);
        GameState.selectedSummon = null;
        draw();
        return;
    }

    // 마법 선택 중 → 빈 칸 클릭 시 취소 (empty 타겟 마법 제외)
    if (GameState.selectedSpell !== null && GameState.board[index] === null) {
        const _card = GameState.hands[GameState.currentPlayer][GameState.selectedSpell];
        if (spells[_card] && spells[_card].targets === "empty") {
            // empty 타겟은 통과
        } else {
            GameState.spellTargets  = [];
            GameState.selectedSpell = null;
            draw();
            return;
        }
    }

    // 마법 사용
    if (GameState.selectedSpell !== null) {
        const card      = GameState.hands[GameState.currentPlayer][GameState.selectedSpell];
        const spellData = spells[card];

        if (spellData.cost && GameState.paper[GameState.currentPlayer] < spellData.cost) {
            log(`종이가 부족합니다. (필요: ${spellData.cost})`);
            GameState.selectedSpell = null;
            GameState.spellTargets  = [];
            draw();
            return;
        }

        const success = spellEffects[spellData.effect](index);

        if (success) {
            GameState.hands[GameState.currentPlayer].splice(GameState.selectedSpell, 1);
            if (spellData.cost) {
                GameState.paper[GameState.currentPlayer] -= spellData.cost;
            }
            if (typeof Tutorial !== "undefined") Tutorial.onEvent("spell");
        }

        GameState.selectedSpell = null;
        GameState.spellTargets  = [];
        draw();
        return;
    }

    // 유닛 선택 (첫 클릭)
    if (GameState.selected === null) {
        if (GameState.board[index] &&
            GameState.board[index].owner === GameState.currentPlayer &&
            !GameState.board[index].acted &&
            !GameState.board[index].base) {
            GameState.selected  = index;
            GameState.moveCells = [];
            updateMoveCells(index);
            updateAttackCells(index);
            draw();
        }
        return;
    }

    // 이동
    if (GameState.board[index] === null) {
        if (GameState.moveCells.includes(index)) {
            const fromIdx = GameState.selected;
            const toIdx   = index;
            const fromRow = Math.floor(fromIdx / COLS);
            const fromCol = fromIdx % COLS;
            const toRow   = Math.floor(toIdx / COLS);
            const toCol   = toIdx % COLS;

            GameState.board[index]       = GameState.board[fromIdx];
            GameState.board[fromIdx]     = null;
            GameState.board[index].acted = true;
            GameState.attackCells        = [];
            GameState.moveCells          = [];
            GameState.selected           = null;

            if (typeof UnlockSystem !== "undefined")
                UnlockSystem.recordMove(GameState.currentPlayer, GameState.board[index].name);

            const movePassiveResult = triggerPassive(GameState.board[index], "onMove");

            // [BUG #1 #2 수정] 패시브별 후처리 명확히 분리
            if (GameState.board[index] && !GameState.board[index].acted) {
                GameState.selected = index;
                if (movePassiveResult === "first") {
                    // 더블점프: 이동 한 번 더 가능 (공격 칸은 아직 표시 안 함)
                    updateMoveCells(index);
                    GameState.attackCells = [];
                    log("🦘 더블 점프!");
                } else {
                    // 여우 기습: 이동 후 공격만 가능
                    GameState.moveCells = [];
                    updateAttackCells(index);
                    log("🦊 기습!");
                }
            }

            // [BUG #3 수정] 회피 트리거는 이동 처리 완전히 끝난 후
            triggerEvadeForAll();

            // 멧돼지 돌진
            if (GameState.board[index] &&
                triggerPassives(GameState.board[index], "onMoveCheck") === "charge") {
                Combat.applyCharge(index, fromIdx, toIdx);
            }

            if (typeof Tutorial !== "undefined") Tutorial.onEvent("move");
            if (typeof PvP !== "undefined" && PvP.active && PvP.isMyTurn()) PvP.syncState();
        }
        // "이동력이 부족합니다" 로그 제거 (간결화)
        draw();
        return;
    }

    // 공격
    if (GameState.board[index] && GameState.board[index].owner !== GameState.currentPlayer) {
        const result = Combat.resolve(GameState.selected, index);

        if (result !== null && result !== "killed") {
            if (GameState.board[GameState.selected])
                GameState.board[GameState.selected].acted = true;
        }

        GameState.attackCells = [];
        GameState.moveCells   = [];
        GameState.selected    = null;
        if (typeof Tutorial !== "undefined") Tutorial.onEvent("attack");
        if (typeof PvP !== "undefined" && PvP.active && PvP.isMyTurn()) PvP.syncState();
        draw();
        return;
    }
}

function _processTurnEnd(currentPlayer) {
    if (typeof runCreatureAI === "function") runCreatureAI();
    triggerEvadeForAll();

    GameState.paper[currentPlayer] += 3;

    for (let i = 0; i < GameState.board.length; i++) {
        if (GameState.board[i]) {
            GameState.board[i].acted = false;
            delete GameState.board[i]._foxMoved;
            triggerPassive(GameState.board[i], "onTurnEnd");
        }
    }

    GameState.summonsThisTurn = 0;
    GameState.moveCells       = [];
    GameState.attackCells     = [];
    GameState.spellTargets    = [];
    GameState.selectedSpell   = null;
    GameState.selected        = null;
    GameState.selectedSummon  = null;

    drawSpell(currentPlayer);
}

function endTurn() {
    if (typeof PvP !== "undefined" && PvP.active) {
        PvP.onEndTurn();
        return;
    }

    if (typeof Timer !== "undefined") Timer.onTurnEnd(GameState.currentPlayer);
    _processTurnEnd(GameState.currentPlayer);
    GameState.currentPlayer = GameState.currentPlayer === 1 ? 2 : 1;
    GameState.turnCount = (GameState.turnCount || 1) + 1;

    if (typeof Tutorial !== "undefined" && Tutorial.active &&
        typeof TutorialAI !== "undefined") {
        TutorialAI.act();
    }

    if (typeof Timer !== "undefined") {
        Timer.applyPenalty(GameState.currentPlayer);
        Timer.start(GameState.currentPlayer);
    }

    log(`── P${GameState.currentPlayer} 턴 ${GameState.turnCount} ──`);
    draw();
}

function gameOver(winner) {
    if (typeof PvP !== "undefined" && PvP.active) {
        PvP.notifyGameOver(winner);
    }

    document.body.innerHTML = `
    <div style="margin-top:100px;text-align:center;">
        <img src="images/trophy.png" width="250">
        <h1>🏆 플레이어 ${winner} 승리!</h1>
        <button onclick="location.reload()">다시 시작</button>
    </div>`;
}

// ── 공유 로그 — P1/P2 모두 같은 패널에 출력 ─────────────────────
function log(text) {
    const logEl = document.getElementById("log");
    if (!logEl) return;
    logEl.innerHTML = `<div>${text}</div>` + logEl.innerHTML;
    const logs = logEl.querySelectorAll("div");
    if (logs.length > 40) logs[logs.length - 1].remove();
}

document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
        GameState.mergeMode = false;
        GameState.selected  = null;
        draw();
    }
});
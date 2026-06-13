// renderer.js
// 화면 그리기 전담 — 게임 로직 없음
const Renderer = {

    draw() {

        const boardDiv = document.getElementById("board");
        if (!boardDiv) return;

        boardDiv.innerHTML = "";

        GameState.board.forEach((cell, index) => {

            const div = document.createElement("div");
            const row = Math.floor(index / COLS);
            const col = index % COLS;
            div.className = "cell";

            // 진영 배경 (빈 칸에만, 하이라이트보다 먼저 적용)
        if (!cell)
        {
            const topColor =
                (typeof PvP !== "undefined" &&
                PvP.active &&
                PvP.myPlayer === 2)
                ? "#f0f6ff"
                : "#fff0f0";

            const bottomColor =
                (typeof PvP !== "undefined" &&
                PvP.active &&
                PvP.myPlayer === 2)
                ? "#fff0f0"
                : "#f0f6ff";

            if(row <= 1)
                div.style.backgroundColor = topColor;

            else if(row >= 6)
                div.style.backgroundColor = bottomColor;
        }

            // 험지 타일
            if (GameState.terrain && GameState.terrain[index])
                div.style.backgroundColor = "#c8a96e";

            // 이동 가능 칸 (terrain 위에 덮어씀)
            if (GameState.moveCells.includes(index))
                div.style.backgroundColor = "#87ff87";

            // 공격 가능 칸
            if (GameState.attackCells.includes(index)) {
                div.style.outline = "3px solid red";
                div.style.boxShadow = "0 0 12px red";
            }

            // 마법 대상 칸
            if (GameState.spellTargets.includes(index))
                div.style.outline = "3px solid gold";

            // 소환 가능 칸
            if (GameState.selectedSummon) {
                const summonZone = GameState.currentPlayer === 1
                    ? row >= 6
                    : row <= 1;

                if (GameState.board[index] === null && summonZone)
                    div.style.backgroundColor = "#b6ffb6";
            }

            // 합체 대상 칸
            if (GameState.mergeMode && cell && !cell.base &&
                cell.owner === GameState.currentPlayer) {

                if (GameState.selected === null) {
                    div.style.outline = "3px solid blue";
                } else if (index !== GameState.selected) {
                    const selectedUnit = GameState.board[GameState.selected];
                    if (selectedUnit && getMergeResult(selectedUnit.name, cell.name) !== null) {
                        div.style.outline = "3px solid blue";
                    }
                }
            }

            // 유닛 그리기
            if (cell) {

                if (cell.isCreature) {
                    div.classList.add("creature");
                } else {
                    if (cell.owner === GameState.currentPlayer && !cell.acted && !cell.base)
                        div.style.boxShadow = "0 0 10px lime";

                    if (cell.acted)
                        div.style.opacity = "0.5";

                                        const isMine =
                        (typeof PvP !== "undefined" && PvP.active)
                            ? cell.owner === PvP.myPlayer
                            : cell.owner === 1;

                    div.classList.add(
                        isMine
                            ? "player1"
                            : "player2"
                    );
                }

                if (cell.base) {
                    div.innerHTML = cell.name;
                    div.onclick = () => clickCell(index);
                    boardDiv.appendChild(div);
                    return;
                }

                const statHtml = `<div class="stat-badges"><span class="badge-atk">${cell.atk}</span><span class="badge-hp">${cell.hp}</span></div>`;
                if (cell.isCreature) {
                    div.innerHTML = cell.image
                        ? `<img src="${cell.image}" width="70" height="70">${statHtml}`
                        : `${cell.grade}괴물${statHtml}`;
                } else {
                    div.innerHTML = `<img src="${cell.image}" width="70" height="70">${statHtml}`;
                }

                const terrainTag = (GameState.terrain && GameState.terrain[index]) ? "\n⛰ 험지 (이동력 +1 소모)" : "";
                div.title =
                    `${cell.name}\n체력 : ${cell.hp}/${cell.maxHp}\n공격력 : ${cell.atk}\n사거리 : ${cell.range}\n이동력 : ${cell.move}\n\n특수능력 :\n${cell.special || "없음"}${terrainTag}`;
            }

            div.onclick = () => clickCell(index);
            boardDiv.appendChild(div);
        });

        // HUD 업데이트
        document.getElementById("deck1").textContent = GameState.deckHp[1];
        document.getElementById("deck2").textContent = GameState.deckHp[2];
        document.getElementById("paper1").textContent = GameState.paper[1];
        document.getElementById("paper2").textContent = GameState.paper[2];

        const deck1 = document.getElementById("deck1");
        const deck2 = document.getElementById("deck2");

        deck1.style.color = GameState.deckHp[1] <= 7 ? "red"
            : GameState.deckHp[1] <= 14 ? "orange" : "green";
        deck2.style.color = GameState.deckHp[2] <= 7 ? "red"
            : GameState.deckHp[2] <= 14 ? "orange" : "green";

        // 손패
        const handDiv = document.getElementById("hand");
        handDiv.innerHTML =
            `<b>손패 (${GameState.hands[GameState.currentPlayer].length}/7)</b><br>`;

        const myHand = (typeof PvP !== "undefined" && PvP.active)
            ? GameState.hands[PvP.myPlayer]
            : GameState.hands[GameState.currentPlayer];
        myHand.forEach((card, index) => {
            handDiv.innerHTML +=
                `<button style="${GameState.selectedSpell === index ? 'background:gold;' : ''}"
                onclick="selectSpell(${index})">
                ${GameState.selectedSpell === index ? "⭐" : "🪄"} ${card}
                </button>`;
        });

        // 턴 표시 — PvP 중에는 pvp.js _updateUI()가 관리하므로 건드리지 않음
        if(typeof PvP === "undefined" || !PvP.active){
            document.getElementById("turnText").textContent =
                `플레이어 ${GameState.currentPlayer} | 종이 ${GameState.paper[GameState.currentPlayer]} | 소환 ${GameState.summonsThisTurn}/3 | ${GameState.turnCount}턴`;
        }

        // 합체 모드 버튼 색상
        const mergeModeBtn = document.getElementById("mergeModeBtn");
        if (mergeModeBtn) {
            mergeModeBtn.style.background = GameState.mergeMode ? "gold" : "";
        }
    }
};

// game.js에서 draw()를 그대로 쓸 수 있도록 연결
function draw() {
    applyPackBonus();
    Renderer.draw();
}
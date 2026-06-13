const DeckSystem = {

    defaultDeck: {
        monsters: ["고양이", "개", "곰", "사슴", "산양", "다람쥐", "복어", "슬라임", "토끼"],
        spells: ["지우개", "색칠하기"]
    },

    current: {
        monsters: [],
        spells: [],
        region: null
    },

    reset() {
        this.current = {
            monsters: [...this.defaultDeck.monsters],
            spells: [...this.defaultDeck.spells],
            region: "산악"
        };
    },

    toggleMonster(name) {
        const idx = this.current.monsters.indexOf(name);
        if (idx !== -1) {
            this.current.monsters.splice(idx, 1);
            this.updateRegion();
            return;
        }
        if (this.current.monsters.length >= 10) {
            alert("몬스터는 최대 10종까지 선택 가능합니다.");
            return;
        }
        const m = monsters[name];
        if (!this.canAdd(m.region)) {
            alert("다른 지역의 몬스터는 넣을 수 없습니다. (중립 제외)");
            return;
        }
        this.current.monsters.push(name);
        this.updateRegion();
    },

    toggleSpell(name) {
        const idx = this.current.spells.indexOf(name);
        if (idx !== -1) {
            this.current.spells.splice(idx, 1);
            return;
        }
        if (this.current.spells.length >= 10) {
            alert("마법/건물은 최대 10종까지 선택 가능합니다.");
            return;
        }
        this.current.spells.push(name);
    },

    canAdd(region) {
        if (region === "중립") return true;
        if (!this.current.region) return true;
        const regions = region.split("|");
        if (regions.includes(this.current.region)) return true;
        if (this.current.region.includes("|")) {
            const deckRegions = this.current.region.split("|");
            return regions.some(r => deckRegions.includes(r));
        }
        return false;
    },

    updateRegion() {
        const regionSets = this.current.monsters
            .map(name => monsters[name])
            .filter(m => m && m.region !== "중립")
            .map(m => m.region.split("|"));

        if (regionSets.length === 0) { this.current.region = null; return; }

        let common = regionSets[0];
        for (let i = 1; i < regionSets.length; i++) {
            common = common.filter(r => regionSets[i].includes(r));
        }

        if (common.length === 0) return;

        if (!this.current.region || !common.includes(this.current.region)) {
            this.current.region = common[0];
        }
    },

    setRegion(region) {
        this.current.monsters = this.current.monsters.filter(name => {
            const m = monsters[name];
            if (!m) return false;
            if (m.region === "중립") return true;
            return m.region.split("|").includes(region);
        });
        this.current.region = region;
    },

    isValid() {
        return this.current.monsters.length > 0;
    },

    // ── 저장 슬롯 (최대 5개, localStorage) ────────────────────
    SAVE_KEY: "doodleWar_decks",
    MAX_SLOTS: 5,

    _loadSavedDecks() {
        try {
            const raw = localStorage.getItem(this.SAVE_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch { return {}; }
    },

    _writeSavedDecks(data) {
        try {
            localStorage.setItem(this.SAVE_KEY, JSON.stringify(data));
        } catch { alert("덱 저장에 실패했습니다."); }
    },

    saveDeck(slotName) {
        if (!slotName || !slotName.trim()) { alert("덱 이름을 입력해주세요."); return false; }
        const saved = this._loadSavedDecks();
        if (!saved[slotName] && Object.keys(saved).length >= this.MAX_SLOTS) {
            alert(`덱 슬롯은 최대 ${this.MAX_SLOTS}개까지 저장 가능합니다.`);
            return false;
        }
        saved[slotName] = {
            monsters: [...this.current.monsters],
            spells:   [...this.current.spells],
            region:   this.current.region
        };
        this._writeSavedDecks(saved);
        return true;
    },

    loadDeck(slotName) {
        const saved = this._loadSavedDecks();
        const deck  = saved[slotName];
        if (!deck) { alert("저장된 덱을 찾을 수 없습니다."); return false; }
        this.current = {
            monsters: [...(deck.monsters || [])],
            spells:   [...(deck.spells   || [])],
            region:   deck.region || null
        };
        return true;
    },

    deleteDeck(slotName) {
        const saved = this._loadSavedDecks();
        if (!saved[slotName]) return;
        delete saved[slotName];
        this._writeSavedDecks(saved);
    },

    getSavedDeckNames() {
        return Object.keys(this._loadSavedDecks());
    },

    clearCurrent() {
        this.current = { monsters: [], spells: [], region: null };
    }
};

// ─── 지역 뱃지 색상 ───────────────────────────────────────────────
function _regionColor(r) {
    if (r === "중립") return "#888";
    if (r === "산악") return "#c0703a";
    if (r === "숲")   return "#4a9640";
    if (r === "마법") return "#8844cc";
    if (r === "해양") return "#1a7abf";
    if (r && r.includes("|")) return "#7a7a3a";
    return "#4a90d9";
}

// ─── 지역 선택 버튼 HTML 생성 ────────────────────────────────────
function _regionButtonsHtml(tab) {
    return ["산악","숲","해양","마법"].map(r => {
        const active = DeckSystem.current.region === r;
        const color  = _regionColor(r);
        return `<button onclick="DeckSystem.setRegion('${r}');renderDeckBuilder('${tab}')"
            style="background:${active ? color : '#eee'};color:${active ? '#fff' : '#333'};
            border:2px solid ${color};border-radius:6px;padding:3px 10px;margin:2px;font-size:13px;">${r}</button>`;
    }).join("");
}

// ─── 저장 슬롯 HTML ──────────────────────────────────────────────
function _savedSlotsHtml(tab) {
    const names = DeckSystem.getSavedDeckNames();
    if (!names.length) return `<span style="color:#aaa;font-size:13px;">저장된 덱 없음</span>`;
    return names.map(name => {
        const esc = name.replace(/'/g, "\\'");
        return `
        <div style="display:flex;align-items:center;gap:6px;padding:4px 0;border-bottom:1px dashed #ddd;">
            <span style="flex:1;font-size:14px;">📁 ${name}</span>
            <button onclick="DeckSystem.loadDeck('${esc}');renderDeckBuilder('${tab}')"
                style="font-size:12px;padding:2px 8px;background:#d4eeff;">불러오기</button>
            <button onclick="_deleteDeckConfirm('${esc}','${tab}')"
                style="font-size:12px;padding:2px 8px;background:#ffd4d4;">삭제</button>
        </div>`;
    }).join("");
}

// ─── 공용: 선택된 몬스터 목록 HTML ──────────────────────────────
function _buildSelectedMonstersHtml(tab) {
    if (DeckSystem.current.monsters.length === 0)
        return `<span style="color:#aaa;font-size:13px;">없음</span>`;
    return DeckSystem.current.monsters.map(name => {
        const m = monsters[name];
        const imgHtml = m.image
            ? `<img src="${m.image}" width="28" height="28" style="object-fit:contain;vertical-align:middle;">`
            : `<span style="font-size:20px;">?</span>`;
        return `<div onclick="DeckSystem.toggleMonster('${name}');renderDeckBuilder('${tab}')"
            style="display:inline-flex;align-items:center;gap:4px;background:#f9f9f9;border:2px solid #555;border-radius:8px;padding:3px 8px;margin:3px;cursor:pointer;">
            ${imgHtml}
            <span style="font-size:13px;">${name}</span>
            <span style="color:#aaa;font-size:12px;">×</span>
        </div>`;
    }).join("");
}

// ─── 공용: 선택된 마법 목록 HTML ────────────────────────────────
function _buildSelectedSpellsHtml(tab) {
    if (DeckSystem.current.spells.length === 0)
        return `<span style="color:#aaa;font-size:13px;">없음</span>`;
    return DeckSystem.current.spells.map(name =>
        `<div onclick="DeckSystem.toggleSpell('${name}');renderDeckBuilder('${tab}')"
            style="display:inline-flex;align-items:center;gap:4px;background:#f9f9f9;border:2px solid #555;border-radius:8px;padding:3px 8px;margin:3px;cursor:pointer;">
            <span style="font-size:13px;">${name}</span>
            <span style="color:#aaa;font-size:12px;">×</span>
        </div>`
    ).join("");
}

// ─── 공용: 카드 목록 HTML ────────────────────────────────────────
function _buildCardListHtml(tab) {
    let html = "";
    if (tab === "monsters") {
        for (let name in monsters) {
            try {
                const m = monsters[name];
                if (!m || typeof m !== "object") continue;
                const isSelected = DeckSystem.current.monsters.includes(name);
                const canAdd     = DeckSystem.canAdd(m.region);
                const blocked    = !isSelected && !canAdd;
                const imgHtml    = m.image
                    ? `<img src="${m.image}" width="50" height="50"
                       style="object-fit:contain;"
                       onerror="this.style.display='none'">`
                    : `<div style="width:50px;height:50px;background:#eee;
                       border-radius:4px;display:flex;align-items:center;
                       justify-content:center;font-size:20px;">?</div>`;
                const regionBadge = `<span style="background:${_regionColor(m.region)};
                    color:white;border-radius:4px;padding:1px 6px;
                    font-size:11px;">${m.region}</span>`;
                const monsterTooltip =
                    `⚔ ${m.atk}  ❤ ${m.hp}  사거리 ${m.range}  이동 ${m.move}\n`
                    + `특수: ${m.special || "없음"}`;
                html += `<div
                    ${blocked ? "" : `onclick="DeckSystem.toggleMonster('${name}');renderDeckBuilder('${tab}')"`}
                    title="${monsterTooltip}"
                    style="display:inline-flex;flex-direction:column;
                           align-items:center;width:88px;padding:8px 4px;
                           border:3px solid ${isSelected ? "gold" : "#ddd"};
                           border-radius:10px;margin:5px;
                           cursor:${blocked ? "not-allowed" : "pointer"};
                           opacity:${blocked ? "0.4" : "1"};
                           background:white;
                           box-shadow:${isSelected
                               ? "0 0 6px rgba(218,165,32,0.7)" : "none"};">
                    ${imgHtml}
                    <span style="font-size:12px;font-weight:bold;margin-top:4px;">
                        ${name}</span>
                    <span style="font-size:11px;color:#888;">코스트 ${m.cost}</span>
                    ${regionBadge}
                </div>`;
            } catch (e) {
                console.warn("[덱빌더] 카드 렌더링 오류:", name, e);
            }
        }
    } else {
        for (let name in spells) {
            const s          = spells[name];
            const isSelected = DeckSystem.current.spells.includes(name);
            html += `<div
                onclick="DeckSystem.toggleSpell('${name}');renderDeckBuilder('${tab}')"
                title="코스트 ${s.cost}\n${s.description || ''}"
                style="display:inline-flex;flex-direction:column;align-items:center;width:88px;padding:8px 4px;
                       border:3px solid ${isSelected ? 'gold' : '#ddd'};border-radius:10px;margin:5px;
                       cursor:pointer;background:white;
                       box-shadow:${isSelected ? '0 0 6px rgba(218,165,32,0.7)' : 'none'};">
                <span style="font-size:36px;line-height:52px;">🪄</span>
                <span style="font-size:12px;font-weight:bold;">${name}</span>
                <span style="font-size:11px;color:#888;">코스트 ${s.cost}</span>
                <span style="background:#888;color:white;border-radius:4px;padding:1px 6px;font-size:11px;">중립</span>
            </div>`;
        }
    }
    return html || '<span style="color:#aaa;">카드 없음</span>';
}

function _saveDeckWithInput(tab) {
    const el   = document.getElementById("deckSaveName");
    const name = el ? el.value.trim() : "";
    if (DeckSystem.saveDeck(name)) {
        if (el) el.value = "";
        renderDeckBuilder(tab);
    }
}

function _deleteDeckConfirm(name, tab) {
    if (!confirm(`"${name}" 덱을 삭제할까요?`)) return;
    DeckSystem.deleteDeck(name);
    renderDeckBuilder(tab);
}

// ─── 덱 빌더 열기 ────────────────────────────────────────────────
function showDeckBuilder() {
    document.getElementById("mainMenu").style.display          = "none";
    document.getElementById("lobbyScreen").style.display       = "none";
    document.getElementById("deckBuilderScreen").style.display = "block";
    if (DeckSystem.current.monsters.length === 0 && DeckSystem.current.spells.length === 0) {
        DeckSystem.reset();
    }
    renderDeckBuilder("monsters");
}

// ─── 덱 빌더 렌더링 ───────────────────────────────────────────────
function renderDeckBuilder(tab) {
    const screen = document.getElementById("deckBuilderScreen");
    if (!screen.querySelector("#deckCardList")) {
        _renderDeckFull(tab);
        return;
    }
    _renderDeckPartial(tab);
}

function _renderDeckFull(tab) {
    const screen      = document.getElementById("deckBuilderScreen");
    const regionLabel = DeckSystem.current.region || "미정";

    screen.innerHTML = `
        <div style="max-width:960px;margin:0 auto;padding:20px;font-family:'Caveat',cursive;text-align:left;">
            <div style="display:flex;align-items:center;gap:12px;margin-bottom:4px;">
                <button onclick="closeDeckBuilder()"
                    style="font-size:14px;padding:5px 14px;flex-shrink:0;">← 로비</button>
                <h1 style="margin:0;">🃏 덱 구성</h1>
            </div>
            <div id="deckRegionLabel" style="font-size:17px;color:#666;margin-bottom:16px;">
                지역: <strong style="color:#333;">${regionLabel}</strong> ${_regionButtonsHtml(tab)}
            </div>

            <div id="deckSelectedArea" style="display:flex;gap:16px;margin-bottom:16px;">
                <div style="flex:1;background:white;border:3px solid #333;border-radius:12px;padding:12px;min-height:60px;">
                    <div style="font-weight:bold;margin-bottom:6px;">몬스터 (${DeckSystem.current.monsters.length}/10)</div>
                    <div id="deckSelectedMonsters">${_buildSelectedMonstersHtml(tab)}</div>
                </div>
                <div style="flex:1;background:white;border:3px solid #333;border-radius:12px;padding:12px;min-height:60px;">
                    <div style="font-weight:bold;margin-bottom:6px;">마법 (${DeckSystem.current.spells.length}/10)</div>
                    <div id="deckSelectedSpells">${_buildSelectedSpellsHtml(tab)}</div>
                </div>
            </div>

            <div style="background:#fffdf5;border:2px dashed #aaa;border-radius:12px;padding:12px;margin-bottom:12px;">
                <div style="font-weight:bold;font-size:16px;margin-bottom:8px;">💾 덱 저장/불러오기</div>
                <div style="display:flex;gap:6px;margin-bottom:10px;align-items:center;">
                    <input id="deckSaveName" type="text" maxlength="16" placeholder="덱 이름 입력"
                        style="font-family:'Caveat',cursive;font-size:15px;padding:4px 8px;border:2px solid #333;border-radius:8px;flex:1;">
                    <button onclick="_saveDeckWithInput('${tab}')"
                        style="background:#f5c842;font-size:14px;padding:4px 12px;">💾 저장</button>
                </div>
                <div id="deckSavedSlots">${_savedSlotsHtml(tab)}</div>
            </div>

            <div style="margin-bottom:10px;">
                <button id="deckTabMonster" style="${tab === 'monsters' ? 'background:gold;' : ''}"
                    onclick="renderDeckBuilder('monsters')">몬스터</button>
                <button id="deckTabSpell" style="${tab === 'spells' ? 'background:gold;' : ''}"
                    onclick="renderDeckBuilder('spells')">마법</button>
            </div>

            <div id="deckCardList" style="display:flex;flex-wrap:wrap;background:white;border:3px solid #ccc;
                        border-radius:12px;padding:12px;min-height:120px;">
                ${_buildCardListHtml(tab)}
            </div>

            <div style="margin-top:16px;">
                <button onclick="startGameFromDeck()">✏️ 게임 시작</button>
                <button onclick="DeckSystem.reset();renderDeckBuilder('${tab}')">🔄 기본 덱</button>
                <button onclick="DeckSystem.clearCurrent();renderDeckBuilder('${tab}')" style="background:#ffd4d4;">🗑 덱 비우기</button>
                <button onclick="showUnlockStatus()">🔓 해금 현황</button>
            </div>
        </div>
    `;
}

// 부분 업데이트 — 카드 목록 + 선택 영역만 교체 (흔들림 없음)
function _renderDeckPartial(tab) {
    const regionLabel = DeckSystem.current.region || "미정";

    const cardListEl = document.getElementById("deckCardList");
    if (cardListEl) cardListEl.innerHTML = _buildCardListHtml(tab);

    const selM = document.getElementById("deckSelectedMonsters");
    if (selM) selM.innerHTML = _buildSelectedMonstersHtml(tab);

    const selS = document.getElementById("deckSelectedSpells");
    if (selS) selS.innerHTML = _buildSelectedSpellsHtml(tab);

    const regionEl = document.getElementById("deckRegionLabel");
    if (regionEl)
        regionEl.innerHTML = `지역: <strong style="color:#333;">${regionLabel}</strong> ${_regionButtonsHtml(tab)}`;

    const tabM = document.getElementById("deckTabMonster");
    const tabS = document.getElementById("deckTabSpell");
    if (tabM) tabM.style.background = tab === "monsters" ? "gold" : "";
    if (tabS) tabS.style.background = tab === "spells"   ? "gold" : "";

    const selectedArea = document.getElementById("deckSelectedArea");
    if (selectedArea) {
        const headers = selectedArea.querySelectorAll("div > div:first-child");
        if (headers[0]) headers[0].textContent = `몬스터 (${DeckSystem.current.monsters.length}/10)`;
        if (headers[1]) headers[1].textContent = `마법 (${DeckSystem.current.spells.length}/10)`;
    }

    const slotsEl = document.getElementById("deckSavedSlots");
    if (slotsEl) slotsEl.innerHTML = _savedSlotsHtml(tab);
}

// ─── 덱 빌더에서 게임 시작 ────────────────────────────────────────
function startGameFromDeck() {
    if (!DeckSystem.isValid()) {
        alert("몬스터를 최소 1종 이상 선택해야 합니다.");
        return;
    }
    document.getElementById("deckBuilderScreen").style.display = "none";
    document.getElementById("lobbyScreen").style.display       = "none";
    document.getElementById("gameScreen").style.display        = "block";
    init();
}

// ─── 덱 빌더 닫기 ────────────────────────────────────────────────
function closeDeckBuilder() {
    document.getElementById("deckBuilderScreen").style.display = "none";
    const lobby = document.getElementById("lobbyScreen");
    if (lobby) lobby.style.display = "block";
    else document.getElementById("mainMenu").style.display = "block";
}

// ─── 해금 현황 팝업 ───────────────────────────────────────────────
function showUnlockStatus() {
    if (typeof UnlockSystem === "undefined") {
        alert("해금 시스템을 불러올 수 없습니다.");
        return;
    }

    const player     = typeof GameState !== "undefined"
        ? GameState.currentPlayer : 1;
    const conditions = UnlockSystem.conditions;

    // 현재 덱에 있는 몬스터 목록 기준으로 필터링
    // 덱이 비어있으면 기본 해금 목록 기준으로 표시
    const deckMonsters = (typeof DeckSystem !== "undefined" &&
        DeckSystem.current.monsters.length > 0)
        ? DeckSystem.current.monsters
        : UnlockSystem._defaultUnlocked;

    let rows = "";
    for (const name in conditions) {
        if (!deckMonsters.includes(name)) continue;

        const unlocked = UnlockSystem.isUnlocked(player, name);
        const progress = UnlockSystem.getProgress(player, name);
        const m        = monsters[name];
        const imgHtml  = m && m.image
            ? `<img src="${m.image}" width="32" height="32"
               style="object-fit:contain;vertical-align:middle;"
               onerror="this.style.display='none'">`
            : `<span style="font-size:22px;">?</span>`;
        rows += `
            <div style="display:flex;align-items:center;gap:10px;
                        padding:8px 0;border-bottom:1px dashed #ddd;
                        opacity:${unlocked ? '1' : '0.6'};">
                ${imgHtml}
                <div style="flex:1;text-align:left;">
                    <span style="font-size:16px;font-weight:bold;">
                        ${unlocked ? "✅" : "🔒"} ${name}</span><br>
                    <span style="font-size:13px;color:#666;">
                        ${unlocked ? "해금 완료" : progress}</span>
                </div>
            </div>`;
    }

    // 덱에 있는 기본 해금 몬스터 (conditions에 없는 것)
    const baseUnlocked = deckMonsters
        .filter(n => !conditions[n] && UnlockSystem.isUnlocked(player, n))
        .map(n => {
            const m = monsters[n];
            const imgHtml = m && m.image
                ? `<img src="${m.image}" width="24" height="24"
                   style="object-fit:contain;vertical-align:middle;margin-right:4px;"
                   onerror="this.style.display='none'">`
                : "";
            return `<span style="background:#e8ffe8;border:1px solid #4caf50;
                       border-radius:6px;padding:2px 8px;margin:3px;
                       display:inline-flex;align-items:center;font-size:14px;">
                       ${imgHtml}✅ ${n}</span>`;
        })
        .join("");

    if (!rows && !baseUnlocked) {
        rows = `<p style="color:#aaa;font-size:14px;">
            덱에 해금 조건이 있는 몬스터가 없습니다.</p>`;
    }

    const overlay = document.createElement("div");
    overlay.id = "unlockOverlay";
    overlay.style.cssText = `
        position:fixed;top:0;left:0;width:100%;height:100%;
        background:rgba(0,0,0,0.5);z-index:9999;
        display:flex;align-items:center;justify-content:center;
    `;
    overlay.innerHTML = `
        <div style="
            background:white;border:4px solid #333;border-radius:20px;
            box-shadow:8px 8px 0 #333;padding:30px;
            max-width:400px;width:90%;max-height:80vh;overflow-y:auto;
            font-family:'Caveat',cursive;text-align:center;">
            <h2 style="margin-bottom:8px;">🔓 해금 현황</h2>
            <div style="font-size:13px;color:#888;margin-bottom:16px;">
                현재 덱 기준</div>
            ${baseUnlocked ? `
            <div style="margin-bottom:16px;">
                <div style="font-weight:bold;margin-bottom:6px;
                    text-align:left;">기본 해금</div>
                <div>${baseUnlocked}</div>
            </div>` : ""}
            ${rows ? `
            <div style="margin-bottom:16px;">
                <div style="font-weight:bold;margin-bottom:4px;
                    text-align:left;">해금 조건</div>
                ${rows}
            </div>` : ""}
            <button onclick="document.getElementById('unlockOverlay').remove()"
                style="margin-top:8px;background:#f5c842;">✕ 닫기</button>
        </div>
    `;
    overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
    document.body.appendChild(overlay);
}

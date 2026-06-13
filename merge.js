const mergeTable = {
    // ── 산악 진화 ──────────────────────────────
    // TODO: 산의 수호자★2/★3 — 밸런스 보류. 추후 추가 예정.
    "고양이+고양이":           "고양이★2",
    "고양이★2+고양이★2":      "고양이★3",
    "개+개":                   "개★2",
    "개★2+개★2":              "개★3",
    "비둘기+비둘기":           "비둘기★2",
    "비둘기★2+비둘기★2":      "비둘기★3",
    "사슴+사슴":               "사슴★2",
    "사슴★2+사슴★2":          "사슴★3",
    "곰+곰":                   "곰★2",
    "곰★2+곰★2":              "곰★3",
    "호랑이+호랑이":           "호랑이★2",
    "호랑이★2+호랑이★2":      "호랑이★3",
    "산양+산양":               "산양★2",
    "산양★2+산양★2":          "산양★3",
    "부엉이+부엉이":           "부엉이★2",
    "부엉이★2+부엉이★2":      "부엉이★3",
    "멧돼지+멧돼지":           "멧돼지★2",
    "멧돼지★2+멧돼지★2":      "멧돼지★3",
    "여우+여우":               "여우★2",
    "여우★2+여우★2":          "여우★3",
    // ── 산악 합체 ──────────────────────────────
    "곰+호랑이":               "곰호랑이",
    "고양이+호랑이":           "검치호",
    "멧돼지+산양":             "산악돌격수",
    "사슴+여우":               "산림추적자",
    "부엉이+비둘기":           "하늘수호자",
    "고양이+비둘기":           "그림자사냥꾼",
    "개+멧돼지":               "산악파수꾼",
    "비둘기+사슴":             "바람정령",
    "비둘기+여우":             "구름여우",
    "고양이+사슴":             "산악순찰대",
    "고양이+여우":             "밤그림자",
    "곰+산양":                 "산악거수",
    "멧돼지+사슴":             "돌격사슴",
    "고양이+산양":             "산고양이",
    "개+곰":                   "충직한수호자",
    "고양이+부엉이":           "흰발톱",
    // ── 숲 진화 ────────────────────────────────
    "토끼+토끼":               "토끼★2",
    "토끼★2+토끼★2":          "토끼★3",
    "다람쥐+다람쥐":           "다람쥐★2",
    "고슴도치+고슴도치":       "고슴도치★2",
    "너구리+너구리":           "너구리★2",
    "비버+비버":               "비버★2",
    "작은 숲곰+작은 숲곰":     "작은 숲곰★2",
    "숲의 수호자+숲의 수호자": "숲의 수호자★2",
    // ── 해양 진화 ──────────────────────────────
    "복어+복어":               "복어★2",
    "꽃게+꽃게":               "꽃게★2",
    "오징어+오징어":           "오징어★2",
    "불가사리+불가사리":       "불가사리★2",
    "문어+문어":               "문어★2",
    "돌고래+돌고래":           "돌고래★2",
    "상어+상어":               "상어★2",
    "심해의 군주+심해의 군주": "심해의 군주★2",
    // ── 마법생물 진화 ──────────────────────────
    "슬라임+슬라임":           "슬라임★2",
    "슬라임★2+슬라임★2":      "슬라임★3",
    "스켈레톤+스켈레톤":       "스켈레톤★2",
    "스켈레톤★2+스켈레톤★2":  "스켈레톤★3",
};

const mergedMonsters = {

    // ════════════════════════════════════════
    // 산악 ★2  (리워크 기준)
    // ════════════════════════════════════════

    "고양이★2": {
        cost: 2, atk: 3, hp: 2, range: 1, move: 2,
        tribe: "동물", region: "산악",
        passiveKeys: ["swift"],
        special: "신속",
        image: "images/cat_star2.png",
    },
    "개★2": {
        cost: 2, atk: 2, hp: 4, range: 1, move: 1,
        tribe: "동물", region: "산악",
        passiveKeys: ["pack", "protect"],
        special: "무리 + 보호",
        image: "images/dog_star2.png",
    },
    "비둘기★2": {
        cost: 2, atk: 3, hp: 3, range: 1, move: 3,
        tribe: "동물", region: "숲|산악",
        passiveKeys: ["evade"],
        special: "회피",
        image: "images/pigeon_star2.png",
    },
    "사슴★2": {
        cost: 4, atk: 5, hp: 3, range: 1, move: 3,
        tribe: "동물", region: "산악",
        passiveKeys: ["swift", "protect"],
        special: "신속 + 보호",
        image: "images/deer_star2.png",
    },
    "곰★2": {
        cost: 7, atk: 7, hp: 7, range: 1, move: 1,
        tribe: "동물", region: "산악",
        passiveKeys: ["bearCounter", "peace"],
        special: "복수 + 평화",
        image: "images/bear_star2.png",
    },
    "호랑이★2": {
        cost: 7, atk: 9, hp: 5, range: 1, move: 2,
        tribe: "동물", region: "산악",
        passiveKeys: ["foxExtraAttack", "tigerKill"],
        special: "기습 + 사냥",
        image: "images/tiger_star2.png",
    },
    "산양★2": {
        cost: 4, atk: 5, hp: 4, range: 1, move: 2,
        tribe: "동물", region: "산악",
        passiveKeys: ["doubleJump", "leap"],
        special: "도약 + 더블 점프",
        image: "images/goat_star2.png",
    },
    "부엉이★2": {
        cost: 6, atk: 5, hp: 4, range: 3, move: 3,
        tribe: "동물", region: "산악",
        passiveKeys: ["evade", "protect"],
        special: "회피 + 보호",
        image: "images/owl_star2.png",
    },
    "멧돼지★2": {
        cost: 8, atk: 5, hp: 5, range: 1, move: 2,
        tribe: "동물", region: "산악",
        passiveKeys: ["boarCharge"],
        special: "돌진",
        image: "images/boar_star2.png",
    },
    "여우★2": {
        cost: 4, atk: 4, hp: 4, range: 1, move: 2,
        tribe: "동물", region: "숲|산악",
        passiveKeys: ["foxExtraAttack", "ambush"],
        special: "기습 + 암습",
        image: "images/fox_star2.png",
    },

    // ════════════════════════════════════════
    // 산악 ★3
    // ════════════════════════════════════════

    // TODO: 3성 코스트는 기획안 미확정 — 임시값, 추후 수정 필요
    "고양이★3": {
        cost: 6, atk: 5, hp: 3, range: 1, move: 2,
        tribe: "동물", region: "산악",
        passiveKeys: ["swift", "shadow"],
        special: "신속 + 그림자",
        image: "images/cat_star3.png",
    },
    "개★3": {
        cost: 4, atk: 3, hp: 5, range: 1, move: 1,
        tribe: "동물", region: "산악",
        passiveKeys: ["pack", "protect", "shield"],
        special: "무리 + 보호 + 방패",
        image: "images/dog_star3.png",
    },
    "비둘기★3": {
        cost: 4, atk: 4, hp: 4, range: 1, move: 3,
        tribe: "동물", region: "숲|산악",
        passiveKeys: ["evade", "peace"],
        special: "회피 + 평화",
        image: "images/pigeon_star3.png",
    },
    "사슴★3": {
        cost: 8, atk: 6, hp: 4, range: 1, move: 3,
        tribe: "동물", region: "산악",
        passiveKeys: ["swift", "protect"],
        special: "신속 + 보호",
        image: "images/deer_star3.png",
    },
    "산양★3": {
        cost: 8, atk: 6, hp: 5, range: 1, move: 2,
        tribe: "동물", region: "산악",
        passiveKeys: ["doubleJump", "leap", "shield"],
        special: "도약 + 더블 점프 + 방패",
        image: "images/goat_star3.png",
    },
    "여우★3": {
        cost: 8, atk: 5, hp: 5, range: 1, move: 2,
        tribe: "동물", region: "숲|산악",
        passiveKeys: ["foxExtraAttack", "ambush"],
        special: "기습 + 암습",
        image: "images/fox_star3.png",
    },
    "부엉이★3": {
        cost: 12, atk: 5, hp: 6, range: 3, move: 3,
        tribe: "동물", region: "산악",
        passiveKeys: ["evade", "protect"],
        special: "회피 + 보호",
        image: "images/owl_star3.png",
    },
    "멧돼지★3": {
        cost: 16, atk: 6, hp: 7, range: 1, move: 2,
        tribe: "동물", region: "산악",
        passiveKeys: ["boarCharge"],
        special: "돌진",
        image: "images/boar_star3.png",
    },
    "곰★3": {
        cost: 14, atk: 8, hp: 8, range: 1, move: 1,
        tribe: "동물", region: "산악",
        passiveKeys: ["bearCounter", "peace"],
        special: "복수 + 평화",
        image: "images/bear_star3.png",
    },
    "호랑이★3": {
        cost: 14, atk: 10, hp: 6, range: 1, move: 2,
        tribe: "동물", region: "산악",
        passiveKeys: ["foxExtraAttack", "tigerKill", "mountainKing"],
        special: "기습 + 사냥 + 산군",
        image: "images/tiger_star3.png",
    },

    // ── 산악 합체 ──────────────────────────────
    // 복합 패시브 예시: passiveKeys: ["tigerKill", "bearCounter"]
    // bearTigerPassive는 하위 호환용으로 유지
    // TODO: 곰호랑이 — 곰/호랑이 리워크 완료 후 재설계 예정. 현재 수정 금지.
    "곰호랑이": {
        cost: 7, atk: 5, hp: 7, range: 1, move: 2,
        tribe: "동물", region: "산악",
        passiveKeys: ["bearTigerPassive"],
        special: "처치 시 추가 행동 + 반격 +1",
        image: "images/bearTiger.png",
    },

    // TODO: 수치 기획안 확정 후 수정 필요
    "검치호": {
        cost: 7, atk: 5, hp: 3, range: 1, move: 2,
        tribe: "동물", region: "산악",
        passiveKeys: ["swift", "tigerKill"],
        special: "신속 + 사냥",
        image: "images/saber_tiger.png",
    },
    "산악돌격수": {
        cost: 6, atk: 4, hp: 4, range: 1, move: 2,
        tribe: "동물", region: "산악",
        passiveKeys: ["doubleJump", "boarCharge"],
        special: "도약 + 돌진",
        image: "images/mountain_charger.png",
    },
    "산림추적자": {
        cost: 4, atk: 3, hp: 3, range: 1, move: 3,
        tribe: "동물", region: "산악",
        passiveKeys: ["swift", "foxExtraAttack"],
        special: "신속 + 기습",
        image: "images/forest_tracker.png",
    },
    "하늘수호자": {
        cost: 5, atk: 3, hp: 3, range: 3, move: 3,
        tribe: "동물", region: "산악",
        passiveKeys: ["evade", "peace"],
        special: "회피 + 평화",
        image: "images/sky_guardian.png",
    },
    "그림자사냥꾼": {
        cost: 5, atk: 3, hp: 3, range: 1, move: 3,
        tribe: "동물", region: "산악",
        passiveKeys: ["swift", "evade"],
        special: "신속 + 회피",
        image: "images/shadow_hunter.png",
    },
    "산악파수꾼": {
        cost: 5, atk: 3, hp: 4, range: 1, move: 2,
        tribe: "동물", region: "산악",
        passiveKeys: ["protect", "boarCharge"],
        special: "보호 + 돌진",
        image: "images/mountain_sentinel.png",
    },
    "바람정령": {
        cost: 4, atk: 3, hp: 3, range: 2, move: 3,
        tribe: "동물", region: "산악",
        passiveKeys: ["evade", "swift"],
        special: "회피 + 신속",
        image: "images/wind_spirit.png",
    },
    "구름여우": {
        cost: 4, atk: 2, hp: 3, range: 2, move: 3,
        tribe: "동물", region: "산악",
        passiveKeys: ["evade", "foxExtraAttack"],
        special: "회피 + 기습",
        image: "images/cloud_fox.png",
    },
    "산악순찰대": {
        cost: 3, atk: 3, hp: 2, range: 1, move: 3,
        tribe: "동물", region: "산악",
        passiveKeys: ["swift", "foxExtraAttack"],
        special: "신속 + 기습",
        image: "images/mountain_patrol.png",
    },
    "밤그림자": {
        cost: 4, atk: 2, hp: 2, range: 1, move: 2,
        tribe: "동물", region: "산악",
        passiveKeys: ["foxExtraAttack", "evade"],
        special: "기습 + 회피",
        image: "images/night_shadow.png",
    },
    "산악거수": {
        cost: 8, atk: 5, hp: 5, range: 1, move: 1,
        tribe: "동물", region: "산악",
        passiveKeys: ["bearCounter", "doubleJump"],
        special: "복수 + 도약",
        image: "images/mountain_beast.png",
    },
    "돌격사슴": {
        cost: 6, atk: 4, hp: 3, range: 1, move: 3,
        tribe: "동물", region: "산악",
        passiveKeys: ["swift", "boarCharge"],
        special: "신속 + 돌진",
        image: "images/charge_deer.png",
    },
    "산고양이": {
        cost: 4, atk: 3, hp: 2, range: 1, move: 2,
        tribe: "동물", region: "산악",
        passiveKeys: ["swift", "doubleJump"],
        special: "신속 + 도약",
        image: "images/mountain_cat.png",
    },
    "충직한수호자": {
        cost: 7, atk: 4, hp: 5, range: 1, move: 1,
        tribe: "동물", region: "산악",
        passiveKeys: ["protect", "bearCounter"],
        special: "보호 + 복수",
        image: "images/loyal_guardian.png",
    },
    "흰발톱": {
        cost: 5, atk: 3, hp: 3, range: 3, move: 3,
        tribe: "동물", region: "산악",
        passiveKeys: ["evade", "swift"],
        special: "회피 + 신속",
        image: "images/white_claw.png",
    },

    // ════════════════════════════════════════
    // 숲 ★2
    // ════════════════════════════════════════
    "토끼★2": {
        cost: 2, atk: 2, hp: 3, range: 1, move: 3,
        tribe: "동물", region: "숲",
        special: "이동력 +1",
        image: "images/rabbit_star2.png",
    },
    "토끼★3": {
        cost: 3, atk: 3, hp: 5, range: 1, move: 3,
        tribe: "동물", region: "숲",
        special: "초고속",
        image: "images/rabbit_star3.png",
    },
    "다람쥐★2": {
        cost: 2, atk: 2, hp: 2, range: 1, move: 4,
        tribe: "동물", region: "숲",
        special: "초고속 정찰",
        image: "images/squirrel_star2.png",
    },
    "고슴도치★2": {
        cost: 6, atk: 3, hp: 6, range: 1, move: 1,
        tribe: "동물", region: "숲",
        special: "반격 시 가시 피해",
        image: "images/hedgehog_star2.png",
    },
    "너구리★2": {
        cost: 6, atk: 3, hp: 5, range: 1, move: 2,
        tribe: "동물", region: "숲",
        special: "",
        image: "images/raccoon_star2.png",
    },
    "비버★2": {
        cost: 8, atk: 3, hp: 8, range: 1, move: 1,
        tribe: "동물", region: "숲",
        special: "",
        image: "images/beaver_star2.png",
    },
    "작은 숲곰★2": {
        cost: 10, atk: 6, hp: 10, range: 1, move: 2,
        tribe: "동물", region: "숲",
        special: "",
        image: "images/forest_bear_star2.png",
    },
    "숲의 수호자★2": {
        cost: 20, atk: 9, hp: 21, range: 2, move: 1,
        tribe: "보스", region: "숲",
        special: "숲의 수호자 (진화)",
        image: "images/forest_guardian_star2.png",
    },

    // ════════════════════════════════════════
    // 해양 ★2
    // ════════════════════════════════════════
    "복어★2":        { cost: 4,  atk: 2,  hp: 5,  range: 1, move: 2, tribe: "동물", region: "해양", special: "", image: "images/pufferfish_star2.png" },
    "꽃게★2":        { cost: 6,  atk: 4,  hp: 5,  range: 1, move: 2, tribe: "동물", region: "해양", special: "", image: "images/crab_star2.png" },
    "오징어★2":      { cost: 8,  atk: 4,  hp: 6,  range: 2, move: 2, tribe: "동물", region: "해양", special: "", image: "images/squid_star2.png" },
    "불가사리★2":    { cost: 8,  atk: 3,  hp: 10, range: 1, move: 1, tribe: "동물", region: "해양", special: "", image: "images/starfish_star2.png" },
    "문어★2":        { cost: 10, atk: 6,  hp: 8,  range: 2, move: 2, tribe: "동물", region: "해양", special: "", image: "images/octopus_star2.png" },
    "돌고래★2":      { cost: 10, atk: 4,  hp: 8,  range: 2, move: 4, tribe: "동물", region: "해양", special: "", image: "images/dolphin_star2.png" },
    "상어★2":        { cost: 12, atk: 8,  hp: 8,  range: 1, move: 3, tribe: "동물", region: "해양", special: "", image: "images/shark_star2.png" },
    "심해의 군주★2": { cost: 20, atk: 10, hp: 18, range: 2, move: 2, tribe: "보스", region: "해양", special: "심해의 군주 (진화)", image: "images/deep_sea_lord_star2.png" },

    // ════════════════════════════════════════
    // 마법생물 ★2/★3
    // ════════════════════════════════════════
    "슬라임★2": {
        cost: 2, atk: 2, hp: 6, range: 1, move: 1,
        tribe: "마법생물", region: "중립",
        passiveKeys: ["slimeMergeBonus"],
        special: "합체 시 체력 +2",
        image: "images/slime_star2.png",
    },
    "슬라임★3": {
        cost: 3, atk: 3, hp: 9, range: 1, move: 1,
        tribe: "마법생물", region: "중립",
        special: "최강 슬라임",
        image: "images/slime_star3.png",
    },
    "스켈레톤★2": {
        cost: 2, atk: 4, hp: 2, range: 1, move: 1,
        tribe: "마법생물", region: "중립",
        passiveKeys: ["skeletonRevive"],
        special: "50% 확률 부활 (1회)",
        image: "images/skeleton_star2.png",
    },
    "스켈레톤★3": {
        cost: 3, atk: 5, hp: 3, range: 1, move: 1,
        tribe: "마법생물", region: "중립",
        passiveKeys: ["skeletonRevive"],
        special: "50% 확률 부활 (1회)",
        image: "images/skeleton_star3.png",
    },
};

function getMergeResult(nameA, nameB) {
    const key = [nameA, nameB].sort().join("+");
    return mergeTable[key] ?? null;
}

function getMergeBonus(nameA, nameB) {
    const resultName = getMergeResult(nameA, nameB);
    if (!resultName) return 0;
    const data = mergedMonsters[resultName];
    if (!data || !data.passiveKeys || data.passiveKeys.length === 0) return 0;
    const bonus = triggerPassives({ name: resultName, passiveKeys: data.passiveKeys }, "onMerge");
    return typeof bonus === "number" ? bonus : 0;
}

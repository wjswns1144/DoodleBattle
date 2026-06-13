const UnlockSystem = {

    conditions: {
        "호랑이":     { description: "고양이 3회 소환",      check: s => (s.summon["고양이"]    || 0) >= 3 },
        "드래곤":     { description: "호랑이 소환",          check: s => (s.summon["호랑이"]    || 0) >= 1 },
        "사슴":       { description: "개 3회 소환",          check: s => (s.summon["개"]        || 0) >= 3 },
        "비둘기":     { description: "토끼로 적 처치",       check: s => (s.kill["토끼"]        || 0) >= 1 },
        "스켈레톤":   { description: "슬라임 2회 소환",      check: s => (s.summon["슬라임"]    || 0) >= 2 },
        "곰호랑이":   { description: "곰으로 반격 처치",     check: s => (s.counterKill["곰"]   || 0) >= 1 },
        "여우":       { description: "사슴 3회 이동",        check: s => (s.move["사슴"]        || 0) >= 3 },
        "부엉이":     { description: "고양이로 처치 3회",    check: s => (s.kill["고양이"]      || 0) >= 3 },
        "멧돼지":     { description: "곰으로 반격 처치 2회", check: s => (s.counterKill["곰"]   || 0) >= 2 },
        "고슴도치":   { description: "다람쥐 3회 소환",      check: s => (s.summon["다람쥐"]    || 0) >= 3 },
        "너구리":     { description: "다람쥐로 적 처치",     check: s => (s.kill["다람쥐"]      || 0) >= 1 },
        "비버":       { description: "너구리 3회 소환",      check: s => (s.summon["너구리"]    || 0) >= 3 },
        "작은 숲곰":  { description: "비버 소환 후 처치",    check: s => (s.summon["비버"] || 0) >= 1 && (s.kill["비버"] || 0) >= 1 },
        "숲의 수호자":{ description: "작은 숲곰으로 처치 2회", check: s => (s.kill["작은 숲곰"] || 0) >= 2 },
        "꽃게":       { description: "복어 3회 소환",        check: s => (s.summon["복어"]      || 0) >= 3 },
        "오징어":     { description: "복어로 적 처치",       check: s => (s.kill["복어"]        || 0) >= 1 },
        "불가사리":   { description: "꽃게 3회 소환",        check: s => (s.summon["꽃게"]      || 0) >= 3 },
        "문어":       { description: "오징어로 처치 2회",    check: s => (s.kill["오징어"]      || 0) >= 2 },
        "돌고래":     { description: "불가사리 3회 소환",    check: s => (s.summon["불가사리"]  || 0) >= 3 },
        "상어":       { description: "문어로 처치 2회",      check: s => (s.kill["문어"]        || 0) >= 2 },
        "심해의 군주":{ description: "상어로 처치 3회",      check: s => (s.kill["상어"]        || 0) >= 3 },
        "산의 수호자":{ description: "곰으로 처치 3회",      check: s => (s.kill["곰"]          || 0) >= 3 },
        "개★3":       { description: "개★2 소환",           check: s => (s.summon["개★2"]      || 0) >= 1 },
        "고양이★3":   { description: "고양이★2 소환",       check: s => (s.summon["고양이★2"]  || 0) >= 1 },
        "사슴★3":     { description: "사슴★2 소환",         check: s => (s.summon["사슴★2"]    || 0) >= 1 },
        "호랑이★3":   { description: "호랑이★2 소환",       check: s => (s.summon["호랑이★2"]  || 0) >= 1 },
        "곰★3":       { description: "곰★2 소환",           check: s => (s.summon["곰★2"]      || 0) >= 1 },
        "검치호":     { description: "고양이로 처치 5회",   check: s => (s.kill["고양이"]       || 0) >= 5 },
        "산악돌격수": { description: "멧돼지 돌진 처치 2회",check: s => (s.kill["멧돼지"]       || 0) >= 2 },
        "산림추적자": { description: "여우로 처치 3회",     check: s => (s.kill["여우"]         || 0) >= 3 },
    },

    stats: {
        1: { summon: {}, kill: {}, move: {}, counterKill: {} },
        2: { summon: {}, kill: {}, move: {}, counterKill: {} },
    },

    // [BUG #12 수정] 슬라임 기본 해금 추가 — 마법 덱도 시작 가능
    _defaultUnlocked: ["고양이", "개", "곰", "사슴", "산양", "다람쥐", "복어", "슬라임", "토끼"],

    unlocked: {
        1: new Set(),
        2: new Set(),
    },

    reset() {
        this.stats = {
            1: { summon: {}, kill: {}, move: {}, counterKill: {} },
            2: { summon: {}, kill: {}, move: {}, counterKill: {} },
        };
        this.unlocked = {
            1: new Set(this._defaultUnlocked),
            2: new Set(this._defaultUnlocked),
        };
    },

    recordSummon(player, name) {
        const s = this.stats[player].summon;
        s[name] = (s[name] || 0) + 1;
        this.checkUnlocks(player);
    },

    recordKill(player, killerName) {
        const s = this.stats[player].kill;
        s[killerName] = (s[killerName] || 0) + 1;
        this.checkUnlocks(player);
    },

    recordCounterKill(player, defenderName) {
        const s = this.stats[player].counterKill;
        s[defenderName] = (s[defenderName] || 0) + 1;
        this.checkUnlocks(player);
    },

    recordMove(player, name) {
        const s = this.stats[player].move;
        s[name] = (s[name] || 0) + 1;
        this.checkUnlocks(player);
    },

    checkUnlocks(player) {
        const stats = this.stats[player];
        let newUnlock = false;
        for (const [name, cond] of Object.entries(this.conditions)) {
            if (!this.unlocked[player].has(name) && cond.check(stats)) {
                this.unlocked[player].add(name);
                log(`🔓 ${name} 해금!`);
                newUnlock = true;
            }
        }
        if (newUnlock && typeof createSummonButtons === "function") {
            createSummonButtons();
        }
    },

    isUnlocked(player, name) {
        return this.unlocked[player].has(name);
    },

    getProgress(player, name) {
        const cond = this.conditions[name];
        if (!cond) return "";
        const s = this.stats[player];
        const map = {
            "호랑이":      `고양이 ${s.summon["고양이"]    || 0}/3 소환`,
            "드래곤":      `호랑이 ${s.summon["호랑이"]    || 0}/1 소환`,
            "사슴":        `개 ${s.summon["개"]            || 0}/3 소환`,
            "비둘기":      `토끼 처치 ${s.kill["토끼"]     || 0}/1`,
            "스켈레톤":    `슬라임 ${s.summon["슬라임"]    || 0}/2 소환`,
            "곰호랑이":    `곰 반격 처치 ${s.counterKill["곰"] || 0}/1`,
            "여우":        `사슴 이동 ${s.move["사슴"]     || 0}/3`,
            "부엉이":      `고양이 처치 ${s.kill["고양이"] || 0}/3`,
            "멧돼지":      `곰 반격 처치 ${s.counterKill["곰"] || 0}/2`,
            "고슴도치":    `다람쥐 ${s.summon["다람쥐"]    || 0}/3 소환`,
            "너구리":      `다람쥐 처치 ${s.kill["다람쥐"] || 0}/1`,
            "비버":        `너구리 ${s.summon["너구리"]    || 0}/3 소환`,
            "작은 숲곰":   `비버 소환 ${s.summon["비버"]   || 0}/1 & 처치 ${s.kill["비버"] || 0}/1`,
            "숲의 수호자": `작은 숲곰 처치 ${s.kill["작은 숲곰"] || 0}/2`,
            "꽃게":        `복어 ${s.summon["복어"]        || 0}/3 소환`,
            "오징어":      `복어 처치 ${s.kill["복어"]     || 0}/1`,
            "불가사리":    `꽃게 ${s.summon["꽃게"]        || 0}/3 소환`,
            "문어":        `오징어 처치 ${s.kill["오징어"] || 0}/2`,
            "돌고래":      `불가사리 ${s.summon["불가사리"] || 0}/3 소환`,
            "상어":        `문어 처치 ${s.kill["문어"]     || 0}/2`,
            "심해의 군주": `상어 처치 ${s.kill["상어"]     || 0}/3`,
            "산의 수호자": `곰 처치 ${s.kill["곰"]         || 0}/3`,
            "개★3":       `개★2 ${s.summon["개★2"]        || 0}/1 소환`,
            "고양이★3":   `고양이★2 ${s.summon["고양이★2"] || 0}/1 소환`,
            "사슴★3":     `사슴★2 ${s.summon["사슴★2"]    || 0}/1 소환`,
            "호랑이★3":   `호랑이★2 ${s.summon["호랑이★2"] || 0}/1 소환`,
            "곰★3":       `곰★2 ${s.summon["곰★2"]        || 0}/1 소환`,
            "검치호":     `고양이 처치 ${s.kill["고양이"]  || 0}/5`,
            "산악돌격수": `멧돼지 처치 ${s.kill["멧돼지"]  || 0}/2`,
            "산림추적자": `여우 처치 ${s.kill["여우"]      || 0}/3`,
        };
        return map[name] || cond.description;
    }
};
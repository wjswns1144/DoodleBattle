const spellEffects = {

    erase(index){
        const { board, currentPlayer } = GameState;
        if(
            board[index] &&
            !board[index].base &&
            board[index].owner !== currentPlayer
        ){
            log(board[index].name + " 지움");
            board[index] = null;
            return true;
        }
        return false;
    },

    buffAtk(index){
        const { board, currentPlayer } = GameState;
        if(
            board[index] &&
            board[index].owner === currentPlayer &&
            !board[index].base
        ){
            board[index].atk += 1;
            log(board[index].name + " 공격력 +1");
            return true;
        }
        return false;
    },

    buffHp(index){
        const { board, currentPlayer } = GameState;
        if(
            board[index] &&
            board[index].owner === currentPlayer &&
            !board[index].base
        ){
            board[index].hp += 2;
            board[index].maxHp += 2;
            log(board[index].name + " 체력 +2");
            return true;
        }
        return false;
    },

    setTerrain(index){
        const { board } = GameState;
        if(board[index] !== null) return false;
        if(GameState.terrain[index]){
            delete GameState.terrain[index];
            log("험지 해제");
        } else {
            GameState.terrain[index] = "rough";
            log("⛰ 험지 지정!");
        }
        return true;
    },

    setTerrainRow(index){
        const { board } = GameState;
        if(board[index] !== null) return false;
        const row = Math.floor(index / COLS);
        let changed = false;
        for(let c = 0; c < COLS; c++){
            const i = row * COLS + c;
            if(board[i] === null){
                GameState.terrain[i] = "rough";
                changed = true;
            }
        }
        if(changed) log("⛰ " + (row + 1) + "행 전체 험지!");
        return changed;
    }
};

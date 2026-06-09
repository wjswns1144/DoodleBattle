
const ROWS = 8;
const COLS = 5;

let board = [];

let currentPlayer = 1;

let selected = null;

let selectedSummon = null;

let summonsThisTurn = 0;

let moveCells = [];


let deckHp = {
    1:20,
    2:20
};

let paper = {
    1:10,
    2:10
};

let hands = {
    1:[],
    2:[]
};

let selectedSpell = null;



function startGame(){

    document.getElementById("mainMenu")
    .style.display = "none";

    document.getElementById("gameScreen")
    .style.display = "block";


    init();

}

function showGuide(){

    alert(
`낙서 전쟁

목표
상대 분신(👑) 공격

분신이 피해를 입으면
상대 덱 체력이 감소

덱 체력 0이 되면 승리`
    );
}

function showMonsterBook(){

let html = `
<h1>몬스터 도감</h1>
`;

for(let name in monsters){

const m = monsters[name];

html += `

<div style="
border:1px solid #333;
margin:10px;
padding:10px;
">

<img
src="${m.image}"
width="80">

<h3>${name}</h3>

공격력 : ${m.atk}<br>
체력 : ${m.hp}<br>
사거리 : ${m.range}
이동력 : ${m.move}

특수능력 : ${m.special}

</div>
`;
}

html += `
<button onclick="location.reload()">
닫기
</button>
`;

document.body.innerHTML = html;

}

function init(){

    board = [];

    paper = {
        1:10,
        2:10
    };

    deckHp = {
        1:20,
        2:20
    };

    currentPlayer = 1;
    summonsThisTurn = 0;

    hands = {
        1:[],
        2:[]
    };

    selectedSpell = null;

    for(let i=0;i<ROWS*COLS;i++){
    board.push(null);
    }

    board[7] = {
    name:"👑",
    owner:2,
    base:true
    };

    board[32] = {
        name:"👑",
        owner:1,
        base:true
    };

for(let i=0;i<3;i++){

    hands[1].push(
        spellPool[
            Math.floor(
                Math.random() *
                spellPool.length
            )
        ]
    );

    hands[2].push(
        spellPool[
            Math.floor(
                Math.random() *
                spellPool.length
            )
        ]
    );
}

createSummonButtons();

draw();
}

function updateMoveCells(index){

    moveCells = [];

    const unit =
    board[index];

    if(!unit) return;

    const moveLimit =
    unit.move;

    const row =
    Math.floor(index / COLS);

    const col =
    index % COLS;

    for(let i=0;i<board.length;i++){

        if(board[i] !== null)
        continue;

        const r =
        Math.floor(i / COLS);

        const c =
        i % COLS;

        const distance =
        Math.abs(row-r) +
        Math.abs(col-c);

        if(distance <= moveLimit){

            moveCells.push(i);
        }
    }
}

function createSummonButtons(){

    const container =
    document.getElementById(
        "summonButtons"
    );

    container.innerHTML = "";

    for(let name in monsters){

        const m = monsters[name];

        const btn =
        document.createElement(
            "button"
        );

        btn.textContent =
        `${name} (${m.cost})`;

        btn.onclick =
        () => selectSummon(name);

        btn.title =
`공격력 : ${m.atk}
체력 : ${m.hp}
사거리 : ${m.range}
이동력 : ${m.move}

특수능력 :
${m.special}`;

        container.appendChild(btn);
    }
}

function selectSpell(index){

    selectedSpell = index;

    log(hands[currentPlayer][index] + " 선택");
}

function drawSpell(){

    if(hands[currentPlayer].length >= 7){
        return;
    }

    const card =
    spellPool[
        Math.floor(
            Math.random() *
            spellPool.length
        )
    ];

    hands[currentPlayer].push(card);

    log(card + " 획득");
}

function draw(){

    const boardDiv =
    document.getElementById("board");

    boardDiv.innerHTML = "";

    board.forEach((cell,index)=>{

        const div =
        document.createElement("div");

        div.className = "cell";

        if(
            selected !== null &&
            moveCells.includes(index)
        ){
            div.style.background = "#87ff87";
            div.style.boxShadow = "0 0 12px lime";
        }

        if(selectedSummon){

    const row =
    Math.floor(index / COLS);

    const summonZone =
    currentPlayer === 1
    ? row >= 6
    : row <= 1;

    if(
        board[index] === null &&
        summonZone
    ){
        div.style.background =
        "#b6ffb6";
    }
}


        if(cell){

            if(
                cell.owner === currentPlayer &&
                !cell.acted &&
                !cell.base
            ){
                div.style.boxShadow =
                "0 0 10px lime";
            }

            if(cell.acted){
                div.style.opacity = "0.5";
            }

            if(cell.base){

                div.classList.add(
                    cell.owner === 1
                    ? "player1"
                    : "player2"
                );

                div.innerHTML = cell.name;

                div.onclick = ()=>clickCell(index);
                boardDiv.appendChild(div);
                return;
            }

            div.classList.add(
                cell.owner === 1
                ? "player1"
                : "player2"
            );

            div.innerHTML =
            `<img
            src="${cell.image}"
            width="70"
            height="70">`;

            div.title =
            `${cell.name}

            체력 : ${cell.hp}/${cell.maxHp}
            공격력 : ${cell.atk}
            사거리 : ${cell.range}

            ${cell.name==="비둘기"
            ? "특수 : 원거리 반격 무시"
            : ""}

            ${cell.name==="고양이"
            ? "특수 : 벽 공격력 +1"
            : ""}

            ${cell.name==="개"
            ? "특수 : 체력 +1"
            : ""}

            ${cell.name==="사슴"
            ? "특수 : 이동력 +1"
            : ""}

            ${cell.name==="드래곤"
            ? "특수 : 거대 몬스터(이동력 1)"
            : ""}`;
        }

        

        div.onclick =
        ()=>clickCell(index);

        boardDiv.appendChild(div);

    });

    document.getElementById("deck1")
    .textContent = deckHp[1];

    document.getElementById("deck2")
    .textContent = deckHp[2];

    document.getElementById("paper1")
    .textContent = paper[1];

    document.getElementById("paper2")
    .textContent = paper[2];

    document.getElementById("hand").innerHTML =
    `<b>손패 (${hands[currentPlayer].length}/7)</b><br>`;

    deck1.style.color =
    deckHp[1] <= 7
    ? "red"
    : deckHp[1] <= 14
    ? "orange"
    : "green";

    hands[currentPlayer].forEach((card,index)=>{

        document.getElementById("hand").innerHTML +=
        `<button
        style="
        ${selectedSpell===index
        ?'background:gold;'
        :''}
        "
        onclick="selectSpell(${index})">
        ${selectedSpell === index ? "⭐" : "🪄"} ${card}
        </button>`;
    });

    document.getElementById("turnText")
    .textContent =
    "플레이어 " +
    currentPlayer +
    " | 종이 " +
    paper[currentPlayer] +
    " | 소환 " +
    summonsThisTurn +
    "/3";
}

function selectSummon(name){

        moveCells = [];
    selected = null;

    selectedSummon = name;

    draw();

    log(name + " 소환 위치 선택 중");
}



function summonAt(index,name){

    if(summonsThisTurn >= 3){

    log("이번 턴에는 최대 3마리까지 소환 가능합니다.");

    return;
}

    const monster =
    monsters[name];

    if(paper[currentPlayer] < monster.cost){

        log("종이가 부족합니다.");

        return;
    }

    board[index] = {

        name:name,

        hp:monster.hp,

        maxHp:monster.hp,

        atk:monster.atk,

        range:monster.range,

        move:monster.move,

        image:monster.image,

        owner:currentPlayer,

        acted:true
    };

    paper[currentPlayer] -= monster.cost;

    summonsThisTurn++;

    log(name + " 소환");
}

function clickCell(index){

    if(selected === index){

    moveCells = [];

    selected = null;

    draw();

    return;
}

    if(selectedSummon){

    const row =
    Math.floor(index / COLS);

    const summonZone =
    currentPlayer === 1
    ? row >= 6
    : row <= 1;

    if(!summonZone){

        log("소환 가능 구역만 선택하세요.");

        return;
    }

    summonAt(
        index,
        selectedSummon
    );

    selectedSummon = null;

    draw();

    return;


}

    if(
    selectedSummon &&
    board[index] === null
    )

    if(
    selectedSpell !== null &&
    board[index] === null
    ){
        selectedSpell = null;
        draw();
        return;
    }

if(selectedSpell !== null){

    const card =
    hands[currentPlayer][selectedSpell];

    if(card === "지우개"){

        if(
            board[index] &&
            !board[index].base &&
            board[index].owner !== currentPlayer
        ){

            log(board[index].name + " 지움");

            board[index] = null;

            hands[currentPlayer].splice(
                selectedSpell,
                1
            );

            log("지우개 사용");

            selectedSpell = null;

            draw();
        }
    }

    if(card === "색칠하기"){

    if(
        board[index] &&
        board[index].owner === currentPlayer &&
        !board[index].base
    ){

        board[index].atk += 1;

        log(board[index].name + " 공격력 +1");

        hands[currentPlayer].splice(
            selectedSpell,
            1
        );

        selectedSpell = null;

        draw();
    }

    return;
}

if(card === "덧그리기"){

    if(
        board[index] &&
        board[index].owner === currentPlayer &&
        !board[index].base
    ){

        board[index].hp += 2;
        board[index].maxHp += 2;

        log(board[index].name + " 체력 +2");

        hands[currentPlayer].splice(
            selectedSpell,
            1
        );

        selectedSpell = null;

        draw();
    }

    return;
}

if(card === "복사하기"){

    if(
        board[index] &&
        board[index].owner === currentPlayer &&
        !board[index].base
    ){

        let start =
        currentPlayer === 1 ? 35 : 0;

        let end =
        currentPlayer === 1 ? 40 : 5;

        for(let i=start;i<end;i++){

            if(board[i] === null){

                board[i] = {

                    ...board[index],

                    hp:board[index].maxHp,
                    maxHp:board[index].maxHp,

                    acted:true
                };

                log(board[index].name + " 복사");

                hands[currentPlayer].splice(
                    selectedSpell,
                    1
                );

                selectedSpell = null;

                draw();

                return;
            }
        }

        log("복사할 공간이 없습니다.");

        selectedSpell = null;
        draw();
        return;
    }

    return;
}

    return;
}


if(selected === null){

    if(
        board[index] &&
        board[index].owner === currentPlayer &&
        !board[index].acted &&
        !board[index].base
    ){
        moveCells = [];

        selected = index;

        updateMoveCells(index);
    }

}else{

    // 이동
    if(board[index] === null){

        const fromRow =
        Math.floor(selected/COLS);

        const fromCol =
        selected%COLS;

        const toRow =
        Math.floor(index/COLS);

        const toCol =
        index%COLS;

        const distance =
        Math.abs(fromRow-toRow)+
        Math.abs(fromCol-toCol);

        let moveLimit =
        board[selected].move;

        


        if(distance <= moveLimit){

            board[index] =
            board[selected];

            board[selected] = null;

            board[index].acted = true;

            moveCells = [];
            selected = null;

            

        }else{

            log("이동력이 부족합니다.");
        }

    }

    // 공격
    else if(
        board[index] &&
        board[index].owner !== currentPlayer
    ){
        const attacker =
        board[selected];

        let attackPower = attacker.atk;

        const col = selected % COLS;

        if(
            attacker.name === "고양이" &&
            (col === 0 || col === COLS-1)
        ){
            attackPower += 1;
        }

        const attackerRow =
        Math.floor(selected / COLS);

        const attackerCol =
        selected % COLS;

        const defenderRow =
        Math.floor(index / COLS);

        const defenderCol =
        index % COLS;

        const sameRow =
        attackerRow === defenderRow;

        const sameCol =
        attackerCol === defenderCol;

        if(!sameRow && !sameCol){

            log("직선 공격만 가능합니다.");


            moveCells = [];
            selected = null;
            draw();
            return;
        }

        let distance;

        if(sameRow){

            distance =
            Math.abs(attackerCol - defenderCol);

        }else{

            distance =
            Math.abs(attackerRow - defenderRow);
        }

        if(distance > attacker.range){

            log("사거리가 부족합니다.");

            selected = null;
            draw();
            return;
        }

        let blocked = false;

                if(sameRow){

            const start =
            Math.min(attackerCol, defenderCol) + 1;

            const end =
            Math.max(attackerCol, defenderCol);

            for(let c=start;c<end;c++){

                const checkIndex =
                attackerRow * COLS + c;

                if(board[checkIndex]){

                    blocked = true;
                }
            }
        }

        if(sameCol){

            const start =
            Math.min(attackerRow, defenderRow) + 1;

            const end =
            Math.max(attackerRow, defenderRow);

            for(let r=start;r<end;r++){

                const checkIndex =
                r * COLS + attackerCol;

                if(board[checkIndex]){

                    blocked = true;
                }
            }
        }

        let killed = false;

        const defender =
        board[index];

        if(blocked){

            log("중간에 유닛이 있어 공격할 수 없습니다.");

            selected = null;
            draw();
            return;
        }

        if(defender.base){

            deckHp[defender.owner] -= attackPower;

            if(deckHp[defender.owner] < 0){
            deckHp[defender.owner] = 0;
            }

            log(
                "플레이어 " +
                defender.owner +
                " 덱 -" +
                attackPower
            );

            if(deckHp[defender.owner] <= 0){


                gameOver(currentPlayer);
            }

            attacker.acted = true;

            selected = null;

            draw();

            return;
        }

        defender.hp -= attackPower;

        if(defender.hp <= 0){

    killed = true;

    log(
        `<span style="color:red;font-weight:bold;">
        ${defender.name}
        </span> 처치`
        );

    board[index] = null;

}else{

    if(attacker.range === 1){

        let counterAttack = defender.atk;

        if(defender.name === "곰"){
            counterAttack += 1;
        }

        attacker.hp -= counterAttack;

        if(attacker.hp <= 0){

            log(
            `<span style="color:gray;">
            ${attacker.name}
            </span> 사망`
            );

            board[selected] = null;
        }
    }
}

if(board[selected]){


    if(board[selected]){

    if(board[selected].name === "호랑이" && killed){

        log("호랑이 추가 행동!");

    }else{

        board[selected].acted = true;
    }
}
}

    }

    selected = null;
}

draw();


}


function endTurn()
{
    paper[currentPlayer] += 3;

    for(let i=0;i<board.length;i++)
    {

        if(board[i])
        {

        board[i].acted = false;
        }
    }

    summonsThisTurn = 0;

    moveCells = [];

    selectedSpell = null;

    currentPlayer =
    currentPlayer === 1
    ? 2
    : 1;

    log(`=== 플레이어 ${currentPlayer} 턴 ===`);

    log(
        "플레이어 " +
        currentPlayer +
        " 턴 시작"
        );


    drawSpell();
    
    draw();
}

function gameOver(winner){

    document.body.innerHTML = `

    <div style="
    margin-top:100px;
    text-align:center;
    ">

    <img
    src="images/trophy.png"
    width="250">

    <h1>
    🏆 플레이어 ${winner} 승리!
    </h1>

    <button
    onclick="location.reload()">
    다시 시작
    </button>

    </div>

    `;
}

function log(text){

    const logDiv =
    document.getElementById("log");

    logDiv.innerHTML =
    `<div>${text}</div>` +
    logDiv.innerHTML;

    const logs =
    logDiv.querySelectorAll("div");

    if(logs.length > 30){
        logs[logs.length-1].remove();
    }
}


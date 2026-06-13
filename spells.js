const spells = {

"지우개":{
    cost:1,
    description:"적 제거",
    targets:"enemy",
    effect:"erase",
    region:"중립"
},
"색칠하기":{
    cost:1,
    description:"공격력 +1",
    targets:"ally",
    effect:"buffAtk",
    region:"중립"
},
"험지 지정":{
    cost:2,
    description:"빈 칸 1개를 험지로 만든다 (재클릭 시 해제)",
    targets:"empty",
    effect:"setTerrain",
    region:"중립"
},
"험지 행":{
    cost:3,
    description:"선택한 빈 칸의 행 전체를 험지로",
    targets:"empty",
    effect:"setTerrainRow",
    region:"중립"
},
};
const spellPool =
Object.keys(spells);

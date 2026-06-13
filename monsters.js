const monsters = {

    "고양이":{
    cost:1,
    atk:2,
    hp:1,
    range:1,
    move:2,
    tribe:"동물",
    region:"산악",
    passiveKeys: ["swift"],
    special:"신속",
    image:"images/cat.png"
    },

    "개":{
        cost:1,
        atk:1,
        hp:3,
        range:1,
        move:1,
        tribe:"동물",
        region:"산악",
        passiveKeys: ["pack", "protect"],
        special:"무리 + 보호",
        image:"images/dog.png",
    },

    "토끼":{
        cost:1,
        atk:1,
        hp:2,
        range:1,
        move:3,
        tribe:"동물",
        region:"숲|산악",
        passiveKeys: ["evade"],
        special:"회피",
        image:"images/rabbit.png"
    },

    "비둘기":{
        cost:1,
        atk:2,
        hp:2,
        range:1,
        move:3,
        tribe:"동물",
        region:"숲",
        passiveKeys: ["evade"],
        special:"회피",
        image:"images/pigeon.png",
    },

    "슬라임":{
        cost:1,
        atk:1,
        hp:2,
        range:1,
        move:1,
        tribe:"마법생물",
        region:"마법",
        special:"합체 시 추가 체력",
        image:"images/slime.png"
    },

    "스켈레톤":{
        cost:1,
        atk:2,
        hp:2,
        range:1,
        move:1,
        tribe:"마법생물",
        region:"마법",
        passiveKeys: ["skeletonRevive"],
        special:"50% 확률 부활 (1회)",
        image:"images/skeleton.png"
    },

    "사슴":{
        cost:2,
        atk:4,
        hp:2,
        range:1,
        move:3,
        tribe:"동물",
        region:"산악",
        passiveKeys: ["swift"],
        special:"신속",
        image:"images/deer.png",
    },

    "곰":{
        cost:6,
        atk:6,
        hp:6,
        range:1,
        move:1,
        tribe:"동물",
        region:"산악",
        passiveKeys: ["bearCounter"],
        special:"복수",
        image:"images/bear.png"
    },

    "호랑이":{
        cost:6,
        atk:8,
        hp:4,
        range:1,
        move:2,
        tribe:"동물",
        region:"산악",
        passiveKeys: ["foxExtraAttack", "tigerKill"],
        special:"기습 + 사냥",
        image:"images/tiger.png"
    },

    "드래곤":{
        cost:3,
        atk:3,
        hp:5,
        range:2,
        move:1,
        tribe:"보스",
        region:"중립",
        image:"images/dragon.png",
        special:"거대 몬스터"
    },

    "산양":{
        cost:2,
        atk:4,
        hp:3,
        range:1,
        move:2,
        tribe:"동물",
        region:"산악",
        passiveKeys: ["doubleJump", "leap"],
        special:"도약 + 더블 점프",
        image:"images/goat.png"
    },

    "여우":{
        cost:2,
        atk:2,
        hp:3,
        range:1,
        move:2,
        tribe:"동물",
        region:"숲|산악",
        passiveKeys: ["foxExtraAttack"],
        special:"기습",
        image:"images/fox.png"
    },

    "부엉이":{
        cost:4,
        atk:4,
        hp:3,
        range:3,
        move:3,
        tribe:"동물",
        region:"산악",
        passiveKeys: ["evade"],
        special:"회피",
        image:"images/owl.png"
    },

    "멧돼지":{
        cost:4,
        atk:4,
        hp:4,
        range:1,
        move:2,
        tribe:"동물",
        region:"산악",
        passiveKeys: ["boarCharge"],
        special:"돌진",
        image:"images/boar.png"
    },

    "다람쥐":{
        cost:1,
        atk:1,
        hp:1,
        range:1,
        move:3,
        tribe:"동물",
        region:"숲",
        special:"초고속 정찰",
        image:"images/squirrel.png"
    },

    "고슴도치":{
        cost:3,
        atk:2,
        hp:4,
        range:1,
        move:1,
        tribe:"동물",
        region:"숲",
        special:"반격 시 가시 피해",
        image:"images/hedgehog.png"
    },

    "너구리":{
        cost:3,
        atk:2,
        hp:3,
        range:1,
        move:2,
        tribe:"동물",
        region:"숲",
        special:"",
        image:"images/raccoon.png"
    },

    "비버":{
        cost:4,
        atk:2,
        hp:5,
        range:1,
        move:1,
        tribe:"동물",
        region:"숲",
        special:"",
        image:"images/beaver.png"
    },

    "작은 숲곰":{
        cost:5,
        atk:4,
        hp:6,
        range:1,
        move:2,
        tribe:"동물",
        region:"숲",
        special:"",
        image:"images/forest_bear.png"
    },

    "숲의 수호자":{
        cost:10,
        atk:7,
        hp:13,
        range:2,
        move:1,
        tribe:"보스",
        region:"숲",
        special:"숲의 수호자",
        image:"images/forest_guardian.png"
    },

    "복어":{
        cost:2,
        atk:1,
        hp:3,
        range:1,
        move:2,
        tribe:"동물",
        region:"해양",
        special:"",
        image:"images/pufferfish.png"
    },

    "꽃게":{
        cost:3,
        atk:3,
        hp:3,
        range:1,
        move:2,
        tribe:"동물",
        region:"해양",
        special:"",
        image:"images/crab.png"
    },

    "오징어":{
        cost:4,
        atk:3,
        hp:4,
        range:2,
        move:2,
        tribe:"동물",
        region:"해양",
        special:"",
        image:"images/squid.png"
    },

    "불가사리":{
        cost:4,
        atk:2,
        hp:6,
        range:1,
        move:1,
        tribe:"동물",
        region:"해양",
        special:"",
        image:"images/starfish.png"
    },

    "문어":{
        cost:5,
        atk:4,
        hp:5,
        range:2,
        move:2,
        tribe:"동물",
        region:"해양",
        special:"",
        image:"images/octopus.png"
    },

    "돌고래":{
        cost:5,
        atk:3,
        hp:5,
        range:2,
        move:4,
        tribe:"동물",
        region:"해양",
        special:"",
        image:"images/dolphin.png"
    },

    "상어":{
        cost:6,
        atk:6,
        hp:5,
        range:1,
        move:3,
        tribe:"동물",
        region:"해양",
        special:"",
        image:"images/shark.png"
    },

    "심해의 군주":{
        cost:10,
        atk:8,
        hp:11,
        range:2,
        move:2,
        tribe:"보스",
        region:"해양",
        special:"심해의 군주",
        image:"images/deep_sea_lord.png"
    },

    // TODO: 산의 수호자 이미지 미제작 상태 — 아트 작업 단계에서 추가 예정
    "산의 수호자": {
        cost: 10,
        atk: 8,
        hp: 14,
        range: 1,
        move: 1,
        tribe: "보스",
        region: "산악",
        passiveKeys: ["mountainGuardian", "shield"],
        special: "수호자 + 방패",
        image: "images/mountain_guardian.png",
    },

};

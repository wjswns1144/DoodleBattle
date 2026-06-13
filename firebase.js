// firebase.js — Firebase 연결 및 DB 헬퍼

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getDatabase, ref, set, get, update, onValue, push, remove }
    from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

const firebaseConfig = {
    apiKey: "AIzaSyAClEXFw0VbzHMg19DRAIRS_KmwziW7nj0",
    authDomain: "doodle-battle-cd970.firebaseapp.com",
    databaseURL: "https://doodle-battle-cd970-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "doodle-battle-cd970",
    storageBucket: "doodle-battle-cd970.firebasestorage.app",
    messagingSenderId: "93533439032",
    appId: "1:93533439032:web:d26a25c29cdb6e264152cd"
};

const app = initializeApp(firebaseConfig);
const db  = getDatabase(app);

// ── 헬퍼 함수들 ────────────────────────────────────────────────────

/** 경로에 데이터 쓰기 */
function dbSet(path, data) {
    return set(ref(db, path), data);
}

/** 경로 데이터 한 번 읽기 */
async function dbGet(path) {
    const snap = await get(ref(db, path));
    return snap.exists() ? snap.val() : null;
}

/** 경로 일부 필드만 업데이트 */
function dbUpdate(path, data) {
    return update(ref(db, path), data);
}

/** 실시간 구독 — 콜백으로 변경사항 수신 */
function dbWatch(path, callback) {
    return onValue(ref(db, path), snap => {
        callback(snap.exists() ? snap.val() : null);
    });
}

/** 경로 삭제 */
function dbRemove(path) {
    return remove(ref(db, path));
}

export { db, dbSet, dbGet, dbUpdate, dbWatch, dbRemove };

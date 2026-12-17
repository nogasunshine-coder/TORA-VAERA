// progress.js — התקדמות, יהלומים, כוכבי אימון, רשימת חיזוק והיסטוריה.
// כללים מאושרים:
// • יהלום אחד לכל מקום במסלול ההרפתקה (station/item), פעם אחת בלבד. משחק חוזר ורענון לא מוסיפים.
// • אין עונש ואין הבדל בתגמול בין הצלחה עצמאית להצלחה אחרי רמז. ההבדל נשמר רק בהיסטוריה.
// • כוכב אימון אחד לכל סבב אימון שהושלם, לפי מזהה הסבב (רענון לא מכפיל).

import { get, save } from './store.js';

const HISTORY_CAP = 2000;

export function profile(pid) { return get().profiles.filter(p => p.id === pid)[0] || null; }

export function islandState(pid, iid) {
  const d = get();
  if (!d.progress[pid]) d.progress[pid] = { location: null, islands: {} };
  const P = d.progress[pid];
  if (!P.islands[iid]) P.islands[iid] = { stationsDone: [], gems: {}, practiceStars: 0, practiceDone: {}, weak: {}, finaleDone: false, trophy: false, session: null };
  if (!P.islands[iid].seen) P.islands[iid].seen = {};
  return P.islands[iid];
}

export function setLocation(pid, loc) {
  const d = get();
  if (!d.progress[pid]) d.progress[pid] = { location: null, islands: {} };
  d.progress[pid].location = loc;
  save();
}
export function location(pid) { const d = get(); return d.progress[pid] ? d.progress[pid].location : null; }

/** מעניק יהלום אם המקום עוד לא קיבל יהלום. מחזיר true רק בהענקה חדשה. */
export function awardGem(pid, iid, slotKey) {
  const st = islandState(pid, iid);
  if (st.gems[slotKey]) return false;
  st.gems[slotKey] = new Date().toISOString();
  return true;
}
export function gemCount(pid, iid) {
  if (iid) return Object.keys(islandState(pid, iid).gems).length;
  const d = get(); const P = d.progress[pid]; if (!P) return 0;
  return Object.keys(P.islands).reduce((n, k) => n + Object.keys(P.islands[k].gems).length, 0);
}
export function starCount(pid) {
  const d = get(); const P = d.progress[pid]; if (!P) return 0;
  return Object.keys(P.islands).reduce((n, k) => n + (P.islands[k].practiceStars || 0), 0);
}
/** כוכב אימון – פעם אחת לכל סבב (לפי מזהה הסבב). */
export function awardPracticeStar(pid, iid, sessionId) {
  const st = islandState(pid, iid);
  if (st.practiceDone[sessionId]) return false;
  st.practiceDone[sessionId] = new Date().toISOString();
  st.practiceStars = (st.practiceStars || 0) + 1;
  return true;
}

export function markStationDone(pid, iid, sid) {
  const st = islandState(pid, iid);
  if (st.stationsDone.indexOf(sid) < 0) st.stationsDone.push(sid);
}

export function addWeak(pid, iid, key) { islandState(pid, iid).weak[key] = new Date().toISOString(); }
export function removeWeak(pid, iid, key) { delete islandState(pid, iid).weak[key]; }
export function weakKeys(pid, iid) { return Object.keys(islandState(pid, iid).weak); }

/** רישום ניסיון בהיסטוריה. outcome: independent | after-hint | after-reveal */
export function recordAttempt(pid, entry) {
  const d = get();
  if (!d.history[pid]) d.history[pid] = [];
  const h = d.history[pid];
  h.push(entry);
  if (h.length > HISTORY_CAP) h.splice(0, h.length - HISTORY_CAP);
}

/** כמה פעמים כל שאלה הופיעה (לגיוון בסבבים חוזרים מתוך מאגר). */
export function markSeen(pid, iid, key) { const st = islandState(pid, iid); st.seen[key] = (st.seen[key] || 0) + 1; }
export function seenMap(pid, iid) { return islandState(pid, iid).seen; }

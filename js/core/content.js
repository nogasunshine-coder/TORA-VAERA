// content.js — טעינת ערכות העיצוב, רשימת האיים וקובצי האיים. כל אי עובר בדיקה טכנית לפני שימוש.
import { validateIsland } from './validate.js';

async function json(url) {
  const r = await fetch(url, { cache: 'no-cache' });
  if (!r.ok) throw new Error('לא נטען: ' + url + ' (' + r.status + ')');
  return r.json();
}

export async function loadContent() {
  const themes = (await json('content/themes.json')).themes;
  const list = (await json('content/islands.json')).islands;
  const islands = {}, problems = [];
  for (const entry of list) {
    try {
      const isl = await json('content/' + entry.file);
      const v = validateIsland(isl, { themes: themes });
      if (!v.ok) { problems.push({ island: entry.id, errors: v.errors }); continue; }
      if (isl.id !== entry.id) { problems.push({ island: entry.id, errors: [{ path: 'id', msg: 'המזהה בקובץ לא תואם לרשימת האיים' }] }); continue; }
      islands[isl.id] = { data: isl, entry: entry, warnings: v.warnings };
    } catch (e) { problems.push({ island: entry.id, errors: [{ path: '', msg: e.message }] }); }
  }
  return { themes: themes, list: list, islands: islands, problems: problems };
}

export function themeOf(content, isl) {
  return content.themes[isl.theme] || content.themes['default'];
}

// /api/visits — the website's visit counter, shown on the homepage.
//
// GET  returns { total, today, since } (all visits recorded since the
//      counter began, and today's, West Africa Time).
// POST records one visit. The page sends it at most once a day per browser
//      (js/figures.js keeps the date in localStorage), and obvious robots
//      are ignored here, so the figure counts visitors' days on the site
//      rather than page loads.
//
// Storage is one small Postgres table, a row per day. Without a database
// the endpoint answers 503 and the page simply leaves the visitor card out:
// it never shows a made-up number.
import { json } from '../_lib/http.js';
import { getSql } from '../_lib/db.js';

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|headless|lighthouse|pingdom|monitor|curl|wget|python|node-fetch|axios/i;

function lagosDay() {
  // West Africa Time is UTC+1 all year.
  return new Date(Date.now() + 3600e3).toISOString().slice(0, 10);
}

async function ensure(sql) {
  await sql`CREATE TABLE IF NOT EXISTS site_visits (
    day   DATE PRIMARY KEY,
    count INTEGER NOT NULL DEFAULT 0
  )`;
}

async function read(sql) {
  const r = await sql`SELECT COALESCE(SUM(count),0)::bigint AS total,
                             COALESCE(MAX(CASE WHEN day = ${lagosDay()}::date THEN count END),0) AS today,
                             MIN(day) AS since
                      FROM site_visits`;
  const row = r.rows ? r.rows[0] : r[0];
  return { total: Number(row.total), today: Number(row.today), since: row.since ? String(row.since).slice(0, 10) : null };
}

export async function onRequestGet({ env }) {
  const sql = getSql(env);
  if (!sql) return json({ error: 'unavailable' }, 503);
  try {
    await ensure(sql);
    return json(await read(sql), 200, { 'cache-control': 'public, max-age=30' });
  } catch (e) {
    return json({ error: 'unavailable' }, 503);
  }
}

export async function onRequestPost({ request, env }) {
  const sql = getSql(env);
  if (!sql) return json({ error: 'unavailable' }, 503);
  const ua = request.headers.get('user-agent') || '';
  try {
    await ensure(sql);
    if (ua && !BOT.test(ua)) {
      await sql`INSERT INTO site_visits (day, count) VALUES (${lagosDay()}::date, 1)
                ON CONFLICT (day) DO UPDATE SET count = site_visits.count + 1`;
    }
    return json(await read(sql));
  } catch (e) {
    return json({ error: 'unavailable' }, 503);
  }
}

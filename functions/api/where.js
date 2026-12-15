// /api/where — the visitor's approximate place, for Mursil's welcome only.
//
// Cloudflare estimates a city and country from the network connection
// (request.cf). Nothing is written, logged or kept: the answer goes straight
// back to the visitor's own browser and is shown to them alone. The estimate
// is approximate by nature (it locates the network, not the person), and the
// welcome says so.
import { json } from '../_lib/http.js';

export async function onRequestGet({ request }) {
  const cf = request.cf || {};
  const pick = (v) => (typeof v === 'string' && v.length < 80 ? v : null);
  return json({
    city: pick(cf.city),
    region: pick(cf.region),
    country: pick(cf.country),
    timezone: pick(cf.timezone),
  }, 200, { 'cache-control': 'no-store, private' });
}

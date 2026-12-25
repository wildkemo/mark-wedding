import {
  type Wedding,
  type WeddingRow,
  type WeddingConfig,
  type Guest,
  type Rsvp,
  type Wish,
  mergeConfig,
} from './types';

export function randomId(len = 12): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const maxByte = Math.floor(256 / chars.length) * chars.length; // 252 — avoids modulo bias
  let out = '';
  while (out.length < len) {
    const bytes = new Uint8Array(Math.max(len - out.length, 16));
    crypto.getRandomValues(bytes);
    for (let i = 0; i < bytes.length && out.length < len; i++) {
      if (bytes[i] < maxByte) out += chars[bytes[i] % chars.length];
    }
  }
  return out;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || `invite-${randomId(6)}`;
}

function rowToWedding(row: WeddingRow): Wedding {
  let parsed: Partial<WeddingConfig> = {};
  try {
    parsed = JSON.parse(row.config_json);
  } catch {
    parsed = {};
  }
  return {
    id: row.id,
    slug: row.slug,
    coupleToken: row.couple_token,
    groom: row.groom,
    bride: row.bride,
    date: row.event_date,
    time: row.event_time,
    config: mergeConfig(parsed, row.groom, row.bride, row.event_date),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listWeddings(db: D1Database): Promise<Array<Wedding & { stats: { guests: number; attending: number; declined: number; seats: number; wishes: number } }>> {
  const rows = await db
    .prepare('SELECT * FROM weddings ORDER BY updated_at DESC')
    .all<WeddingRow>();

  const weddings = (rows.results || []).map(rowToWedding);
  if (!weddings.length) return [];

  const [guestCounts, rsvpStats, wishCounts] = await Promise.all([
    db.prepare('SELECT wedding_id, COUNT(*) as c FROM guests GROUP BY wedding_id').all<{ wedding_id: string; c: number }>(),
    db.prepare('SELECT wedding_id, SUM(CASE WHEN attending = 1 THEN 1 ELSE 0 END) as att, SUM(CASE WHEN attending = 0 THEN 1 ELSE 0 END) as dec, SUM(CASE WHEN attending = 1 THEN guest_count ELSE 0 END) as seats FROM rsvps GROUP BY wedding_id').all<{ wedding_id: string; att: number; dec: number; seats: number }>(),
    db.prepare('SELECT wedding_id, COUNT(*) as c FROM wishes GROUP BY wedding_id').all<{ wedding_id: string; c: number }>(),
  ]);

  const gMap = new Map((guestCounts.results || []).map((r) => [r.wedding_id, r.c]));
  const rMap = new Map((rsvpStats.results || []).map((r) => [r.wedding_id, r]));
  const wMap = new Map((wishCounts.results || []).map((r) => [r.wedding_id, r.c]));

  return weddings.map((w) => {
    const r = rMap.get(w.id);
    return {
      ...w,
      stats: {
        guests: gMap.get(w.id) || 0,
        attending: r?.att || 0,
        declined: r?.dec || 0,
        seats: r?.seats || 0,
        wishes: wMap.get(w.id) || 0,
      },
    };
  });
}

export async function getWeddingById(db: D1Database, id: string): Promise<Wedding | null> {
  const row = await db.prepare('SELECT * FROM weddings WHERE id = ?').bind(id).first<WeddingRow>();
  return row ? rowToWedding(row) : null;
}

export async function getWeddingBySlug(db: D1Database, slug: string): Promise<Wedding | null> {
  const row = await db.prepare('SELECT * FROM weddings WHERE slug = ?').bind(slug).first<WeddingRow>();
  return row ? rowToWedding(row) : null;
}

export async function getWeddingByCoupleToken(db: D1Database, token: string): Promise<Wedding | null> {
  const row = await db.prepare('SELECT * FROM weddings WHERE couple_token = ?').bind(token).first<WeddingRow>();
  return row ? rowToWedding(row) : null;
}

export async function createWedding(
  db: D1Database,
  input: { slug?: string; groom: string; bride: string; date: string; time: string; config?: Partial<WeddingConfig> }
): Promise<Wedding> {
  const id = randomId(12);
  const groom = input.groom.trim().slice(0, 100) || 'Groom';
  const bride = input.bride.trim().slice(0, 100) || 'Bride';
  const date = /^\d{4}-\d{2}-\d{2}$/.test(input.date) ? input.date : '2027-03-12';
  const time = /^\d{2}:\d{2}$/.test(input.time) ? input.time : '18:30';
  let slug = slugify(input.slug || `${groom}-${bride}`);
  const existing = await getWeddingBySlug(db, slug);
  if (existing) {
    slug = `${slug}-${randomId(4)}`;
  }
  const coupleToken = randomId(24);
  const cfg = mergeConfig(input.config, groom, bride, date);
  await db
    .prepare(
      `INSERT INTO weddings (id, slug, couple_token, groom, bride, event_date, event_time, config_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(id, slug, coupleToken, groom, bride, date, time, JSON.stringify(cfg))
    .run();
  const created = await getWeddingById(db, id);
  if (!created) throw new Error('Failed to create wedding');
  return created;
}

export async function updateWedding(
  db: D1Database,
  id: string,
  input: { slug?: string; groom: string; bride: string; date: string; time: string; config: Partial<WeddingConfig> }
): Promise<Wedding | null> {
  const current = await getWeddingById(db, id);
  if (!current) return null;
  const groom = input.groom.trim().slice(0, 100) || current.groom;
  const bride = input.bride.trim().slice(0, 100) || current.bride;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(input.date) ? input.date : current.date;
  const time = /^\d{2}:\d{2}$/.test(input.time) ? input.time : current.time;
  const slug = input.slug ? slugify(input.slug) : current.slug;
  if (slug !== current.slug) {
    const conflict = await getWeddingBySlug(db, slug);
    if (conflict && conflict.id !== id) {
      throw new Error('SLUG_TAKEN');
    }
  }
  const cfg = mergeConfig(input.config, groom, bride, date);
  await db
    .prepare(
      `UPDATE weddings
       SET slug = ?, groom = ?, bride = ?, event_date = ?, event_time = ?, config_json = ?, updated_at = datetime('now')
       WHERE id = ?`
    )
    .bind(slug, groom, bride, date, time, JSON.stringify(cfg), id)
    .run();
  return getWeddingById(db, id);
}

export async function deleteWedding(db: D1Database, id: string): Promise<boolean> {
  const res = await db.prepare('DELETE FROM weddings WHERE id = ?').bind(id).run();
  return (res.meta?.changes || 0) > 0;
}

// Guests
export async function listGuests(db: D1Database, weddingId: string): Promise<Guest[]> {
  const [guestRows, rsvpRows] = await Promise.all([
    db.prepare('SELECT * FROM guests WHERE wedding_id = ? ORDER BY created_at DESC').bind(weddingId).all<{
      id: string;
      wedding_id: string;
      token: string;
      name: string;
      max_seats: number | null;
      note: string;
      created_at: string;
    }>(),
    db.prepare('SELECT * FROM rsvps WHERE wedding_id = ? AND guest_id IS NOT NULL').bind(weddingId).all<{
      id: string;
      wedding_id: string;
      guest_id: string;
      guest_name: string;
      attending: number;
      guest_count: number;
      note: string;
      created_at: string;
      updated_at: string;
    }>(),
  ]);

  const rsvpByGuest = new Map<string, Rsvp>();
  for (const r of rsvpRows.results || []) {
    rsvpByGuest.set(r.guest_id, {
      id: r.id,
      weddingId: r.wedding_id,
      guestId: r.guest_id,
      guestName: r.guest_name,
      attending: r.attending === 1,
      guestCount: r.guest_count,
      note: r.note,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    });
  }

  return (guestRows.results || []).map((g) => ({
    id: g.id,
    weddingId: g.wedding_id,
    token: g.token,
    name: g.name,
    maxSeats: g.max_seats,
    note: g.note,
    createdAt: g.created_at,
    rsvp: rsvpByGuest.get(g.id) || null,
  }));
}

export async function getGuestByToken(db: D1Database, weddingId: string, token: string): Promise<Guest | null> {
  const g = await db
    .prepare('SELECT * FROM guests WHERE wedding_id = ? AND token = ?')
    .bind(weddingId, token)
    .first<{
      id: string;
      wedding_id: string;
      token: string;
      name: string;
      max_seats: number | null;
      note: string;
      created_at: string;
    }>();
  if (!g) return null;
  const r = await db
    .prepare('SELECT * FROM rsvps WHERE wedding_id = ? AND guest_id = ? LIMIT 1')
    .bind(weddingId, g.id)
    .first<{
      id: string;
      wedding_id: string;
      guest_id: string;
      guest_name: string;
      attending: number;
      guest_count: number;
      note: string;
      created_at: string;
      updated_at: string;
    }>();

  return {
    id: g.id,
    weddingId: g.wedding_id,
    token: g.token,
    name: g.name,
    maxSeats: g.max_seats,
    note: g.note,
    createdAt: g.created_at,
    rsvp: r
      ? {
          id: r.id,
          weddingId: r.wedding_id,
          guestId: r.guest_id,
          guestName: r.guest_name,
          attending: r.attending === 1,
          guestCount: r.guest_count,
          note: r.note,
          createdAt: r.created_at,
          updatedAt: r.updated_at,
        }
      : null,
  };
}

export async function createGuest(
  db: D1Database,
  weddingId: string,
  input: { name: string; maxSeats?: number | null; note?: string }
): Promise<Guest> {
  const id = randomId(12);
  const name = input.name.trim().slice(0, 120);
  const note = (input.note || '').trim().slice(0, 500);
  const baseSlug = slugify(name).slice(0, 24);
  const token = `${baseSlug}-${randomId(8)}`;
  const maxSeats =
    typeof input.maxSeats === 'number' && Number.isFinite(input.maxSeats) && input.maxSeats > 0
      ? Math.min(100, Math.floor(input.maxSeats))
      : null;
  await db
    .prepare('INSERT INTO guests (id, wedding_id, token, name, max_seats, note) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(id, weddingId, token, name, maxSeats, note)
    .run();

  return {
    id,
    weddingId,
    token,
    name,
    maxSeats,
    note,
    createdAt: new Date().toISOString(),
    rsvp: null,
  };
}

export async function deleteGuest(db: D1Database, weddingId: string, guestId: string): Promise<boolean> {
  const res = await db
    .prepare('DELETE FROM guests WHERE id = ? AND wedding_id = ?')
    .bind(guestId, weddingId)
    .run();
  return (res.meta?.changes || 0) > 0;
}

// RSVPs
export async function listRsvps(db: D1Database, weddingId: string): Promise<Rsvp[]> {
  const rows = await db
    .prepare('SELECT * FROM rsvps WHERE wedding_id = ? ORDER BY updated_at DESC')
    .bind(weddingId)
    .all<{
      id: string;
      wedding_id: string;
      guest_id: string | null;
      guest_name: string;
      attending: number;
      guest_count: number;
      note: string;
      created_at: string;
      updated_at: string;
    }>();

  return (rows.results || []).map((r) => ({
    id: r.id,
    weddingId: r.wedding_id,
    guestId: r.guest_id,
    guestName: r.guest_name,
    attending: r.attending === 1,
    guestCount: r.guest_count,
    note: r.note,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }));
}

export async function submitRsvp(
  db: D1Database,
  weddingId: string,
  input: { guestToken?: string; guestName: string; attending: boolean; guestCount: number; note?: string }
): Promise<Rsvp> {
  let guest: Guest | null = null;
  if (typeof input.guestToken === 'string' && input.guestToken.length > 0 && input.guestToken.length <= 80) {
    guest = await getGuestByToken(db, weddingId, input.guestToken);
  }
  const cleanName = (input.guestName || guest?.name || '').trim().slice(0, 120);
  if (!cleanName) throw new Error('Name is required');

  const rawCount = Number.isFinite(input.guestCount) ? input.guestCount : 1;
  let count = input.attending ? Math.max(1, Math.min(20, Math.floor(rawCount || 1))) : 0;
  if (input.attending && guest?.maxSeats && count > guest.maxSeats) {
    count = guest.maxSeats;
  }
  const note = (input.note || '').trim().slice(0, 500);
  const attendingInt = input.attending ? 1 : 0;

  if (guest && guest.rsvp) {
    await db
      .prepare(
        `UPDATE rsvps SET guest_name = ?, attending = ?, guest_count = ?, note = ?, updated_at = datetime('now')
         WHERE id = ? AND wedding_id = ?`
      )
      .bind(cleanName, attendingInt, count, note, guest.rsvp.id, weddingId)
      .run();
    return {
      ...guest.rsvp,
      guestName: cleanName,
      attending: input.attending,
      guestCount: count,
      note,
      updatedAt: new Date().toISOString(),
    };
  }

  const id = randomId(12);
  await db
    .prepare(
      `INSERT INTO rsvps (id, wedding_id, guest_id, guest_name, attending, guest_count, note)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(id, weddingId, guest?.id || null, cleanName, attendingInt, count, note)
    .run();

  const now = new Date().toISOString();
  return {
    id,
    weddingId,
    guestId: guest?.id || null,
    guestName: cleanName,
    attending: input.attending,
    guestCount: count,
    note,
    createdAt: now,
    updatedAt: now,
  };
}

export async function deleteRsvp(db: D1Database, weddingId: string, rsvpId: string): Promise<boolean> {
  const res = await db
    .prepare('DELETE FROM rsvps WHERE id = ? AND wedding_id = ?')
    .bind(rsvpId, weddingId)
    .run();
  return (res.meta?.changes || 0) > 0;
}

// Wishes
export async function listWishes(db: D1Database, weddingId: string): Promise<Wish[]> {
  const rows = await db
    .prepare('SELECT * FROM wishes WHERE wedding_id = ? ORDER BY created_at DESC LIMIT 200')
    .bind(weddingId)
    .all<{
      id: string;
      wedding_id: string;
      author_name: string;
      message: string;
      created_at: string;
    }>();

  return (rows.results || []).map((w) => ({
    id: w.id,
    weddingId: w.wedding_id,
    authorName: w.author_name,
    message: w.message,
    createdAt: w.created_at,
  }));
}

export async function createWish(
  db: D1Database,
  weddingId: string,
  input: { authorName: string; message: string }
): Promise<Wish> {
  const authorName = (input.authorName || '').trim().slice(0, 100);
  const message = (input.message || '').trim().slice(0, 800);
  if (!authorName || !message) throw new Error('Name and message are required');
  const id = randomId(12);
  await db
    .prepare('INSERT INTO wishes (id, wedding_id, author_name, message) VALUES (?, ?, ?, ?)')
    .bind(id, weddingId, authorName, message)
    .run();
  return {
    id,
    weddingId,
    authorName,
    message,
    createdAt: new Date().toISOString(),
  };
}

export async function deleteWish(db: D1Database, weddingId: string, wishId: string): Promise<boolean> {
  const res = await db
    .prepare('DELETE FROM wishes WHERE id = ? AND wedding_id = ?')
    .bind(wishId, weddingId)
    .run();
  return (res.meta?.changes || 0) > 0;
}

// Card-free Media Storage inside Cloudflare D1 (chunked at 256 KB per row)
const CHUNK_SIZE = 256 * 1024;

export async function saveMediaToD1(
  db: D1Database,
  key: string,
  contentType: string,
  data: ArrayBuffer
): Promise<void> {
  const bytes = new Uint8Array(data);
  const stmts: D1PreparedStatement[] = [
    db
      .prepare('INSERT OR REPLACE INTO media (key, content_type, total_size) VALUES (?, ?, ?)')
      .bind(key, contentType, bytes.byteLength),
    db.prepare('DELETE FROM media_chunks WHERE media_key = ?').bind(key),
  ];

  const totalChunks = Math.max(1, Math.ceil(bytes.byteLength / CHUNK_SIZE));
  for (let i = 0; i < totalChunks; i++) {
    const slice = bytes.subarray(i * CHUNK_SIZE, Math.min(bytes.byteLength, (i + 1) * CHUNK_SIZE));
    stmts.push(
      db
        .prepare('INSERT INTO media_chunks (media_key, chunk_index, data) VALUES (?, ?, ?)')
        .bind(key, i, slice)
    );
  }
  await db.batch(stmts);
}

export async function getMediaFromD1(
  db: D1Database,
  key: string
): Promise<{ contentType: string; totalSize: number; bytes: Uint8Array } | null> {
  const meta = await db
    .prepare('SELECT content_type, total_size FROM media WHERE key = ?')
    .bind(key)
    .first<{ content_type: string; total_size: number }>();
  if (!meta) return null;

  const chunks = await db
    .prepare('SELECT data FROM media_chunks WHERE media_key = ? ORDER BY chunk_index ASC')
    .bind(key)
    .all<{ data: number[] | ArrayBuffer | Uint8Array }>();

  const out = new Uint8Array(meta.total_size);
  let offset = 0;
  for (const row of chunks.results || []) {
    const part =
      row.data instanceof Uint8Array
        ? row.data
        : row.data instanceof ArrayBuffer
          ? new Uint8Array(row.data)
          : new Uint8Array(row.data);
    if (offset + part.byteLength > out.byteLength) return null;
    out.set(part, offset);
    offset += part.byteLength;
  }
  if (offset !== out.byteLength) return null;
  return { contentType: meta.content_type, totalSize: meta.total_size, bytes: out };
}

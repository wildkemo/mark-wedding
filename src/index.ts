import { Hono } from 'hono';
import {
  checkRateLimit,
  clearAdminSession,
  clearRateLimit,
  createAdminSession,
  getClientIp,
  isAdminAuthenticated,
  isSameOriginRequest,
  verifyPassword,
} from './auth';
import {
  createGuest,
  createWedding,
  createWish,
  deleteGuest,
  deleteRsvp,
  deleteWedding,
  deleteWish,
  getGuestByToken,
  getMediaFromD1,
  getWeddingByCoupleToken,
  getWeddingById,
  getWeddingBySlug,
  listGuests,
  listRsvps,
  listWeddings,
  listWishes,
  randomId,
  saveMediaToD1,
  submitRsvp,
  updateWedding,
} from './db';
import { defaultWeddingConfig, type Env, type Wedding } from './types';
import { renderSplashPage } from './views/splash';
import { renderInvitationPage } from './views/invitation';
import { renderCoupleDashboard } from './views/couple';
import { renderAdminDashboardPage, renderAdminLoginPage } from './views/admin';

const app = new Hono<{ Bindings: Env }>();

function startsWithBytes(bytes: Uint8Array, prefix: number[]): boolean {
  if (bytes.length < prefix.length) return false;
  for (let i = 0; i < prefix.length; i++) {
    if (bytes[i] !== prefix[i]) return false;
  }
  return true;
}

function asciiSlice(bytes: Uint8Array, start: number, end: number): string {
  if (bytes.length < end) return '';
  let out = '';
  for (let i = start; i < end; i++) out += String.fromCharCode(bytes[i]);
  return out;
}

function detectImageType(bytes: Uint8Array): { mime: string; ext: string } | null {
  if (startsWithBytes(bytes, [0xff, 0xd8, 0xff])) return { mime: 'image/jpeg', ext: 'jpg' };
  if (startsWithBytes(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { mime: 'image/png', ext: 'png' };
  if (asciiSlice(bytes, 0, 4) === 'GIF8' && (bytes[4] === 0x37 || bytes[4] === 0x39) && bytes[5] === 0x61) {
    return { mime: 'image/gif', ext: 'gif' };
  }
  if (asciiSlice(bytes, 0, 4) === 'RIFF' && asciiSlice(bytes, 8, 12) === 'WEBP') {
    return { mime: 'image/webp', ext: 'webp' };
  }
  if (asciiSlice(bytes, 4, 8) === 'ftyp') {
    const brand = asciiSlice(bytes, 8, 12);
    if (brand === 'avif' || brand === 'avis' || brand === 'mif1' || brand === 'msf1') {
      return { mime: 'image/avif', ext: 'avif' };
    }
  }
  return null;
}

function detectAudioType(bytes: Uint8Array): { mime: string; ext: string } | null {
  if (asciiSlice(bytes, 0, 3) === 'ID3') return { mime: 'audio/mpeg', ext: 'mp3' };
  if (
    bytes.length >= 2 &&
    bytes[0] === 0xff &&
    (bytes[1] & 0xe0) === 0xe0 &&
    (bytes[1] & 0x18) !== 0x08 &&
    (bytes[1] & 0x06) !== 0x00
  ) {
    return { mime: 'audio/mpeg', ext: 'mp3' };
  }
  if (asciiSlice(bytes, 0, 4) === 'RIFF' && asciiSlice(bytes, 8, 12) === 'WAVE') {
    return { mime: 'audio/wav', ext: 'wav' };
  }
  if (asciiSlice(bytes, 0, 4) === 'OggS') return { mime: 'audio/ogg', ext: 'ogg' };
  if (asciiSlice(bytes, 4, 8) === 'ftyp') return { mime: 'audio/mp4', ext: 'm4a' };
  return null;
}

function isBodyTooLarge(c: { req: { header(name: string): string | undefined } }, maxBytes: number): boolean {
  const len = Number(c.req.header('content-length') || 0);
  return Number.isFinite(len) && len > maxBytes;
}

function publicErrorMessage(err: unknown, allowed: Set<string>, fallback: string): string {
  if (err instanceof Error && allowed.has(err.message)) return err.message;
  console.error('Request error:', err);
  return fallback;
}

// Security headers across all routes
app.use('*', async (c, next) => {
  await next();
  const path = c.req.path;
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('Referrer-Policy', 'same-origin');
  c.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  if (new URL(c.req.url).protocol === 'https:') {
    c.header('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  if (path === '/admin/preview') {
    c.header('X-Frame-Options', 'SAMEORIGIN');
    c.header('Content-Security-Policy', "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'");
    c.header('Cache-Control', 'no-store');
  } else if (path.startsWith('/api/')) {
    c.header('X-Frame-Options', 'DENY');
    c.header('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
    if (path.startsWith('/api/admin/')) c.header('Cache-Control', 'no-store');
  } else if (path === '/admin' || path.startsWith('/r/')) {
    c.header('X-Frame-Options', 'DENY');
    c.header('Content-Security-Policy', "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'");
    c.header('Cache-Control', 'no-store');
  } else if (!path.startsWith('/media/')) {
    c.header('X-Frame-Options', 'DENY');
    c.header('Content-Security-Policy', "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'");
  }
});

// CSRF same-origin enforcement on state-changing admin endpoints
app.use('/api/admin/*', async (c, next) => {
  const method = c.req.method.toUpperCase();
  if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS') {
    if (!isSameOriginRequest(c)) {
      return c.json({ error: 'Cross-origin request denied' }, 403);
    }
  }
  return next();
});

// 1. Root Private Splash Page
app.get('/', (c) => {
  return c.html(renderSplashPage('Private Wedding Invitation'));
});

// 2. Public Server-Rendered Wedding Invitation (with dynamic WhatsApp OG tags)
app.get('/w/:slug', async (c) => {
  const slug = c.req.param('slug');
  if (!slug || slug.length > 120) return c.html(renderSplashPage('Invitation Not Found'), 404);
  const wedding = await getWeddingBySlug(c.env.DB, slug);
  if (!wedding) {
    return c.html(renderSplashPage('Invitation Not Found'), 404);
  }
  const rawToken = c.req.query('g') || '';
  const guestToken = rawToken.length <= 80 ? rawToken : '';
  const [guest, wishes] = await Promise.all([
    guestToken ? getGuestByToken(c.env.DB, wedding.id, guestToken) : Promise.resolve(null),
    listWishes(c.env.DB, wedding.id),
  ]);
  const origin = new URL(c.req.url).origin;
  return c.html(renderInvitationPage({ wedding, guest, wishes, origin }));
});

// 3. Couple Read-Only RSVP & Wishes Dashboard
app.get('/r/:coupleToken', async (c) => {
  const token = c.req.param('coupleToken');
  if (!token || token.length > 64) return c.html(renderSplashPage('Dashboard Not Found'), 404);
  const wedding = await getWeddingByCoupleToken(c.env.DB, token);
  if (!wedding) {
    return c.html(renderSplashPage('Dashboard Not Found'), 404);
  }
  const [rsvps, wishes] = await Promise.all([
    listRsvps(c.env.DB, wedding.id),
    listWishes(c.env.DB, wedding.id),
  ]);
  return c.html(renderCoupleDashboard(wedding, rsvps, wishes));
});

// 4. D1 Media Delivery (Images & Audio with long cache headers — 100% card-free, no R2 needed)
app.get('/media/:key', async (c) => {
  const key = c.req.param('key');
  if (!key || key.length > 80 || !/^[a-zA-Z0-9._-]+$/.test(key)) {
    return c.text('Invalid media key', 400);
  }
  const etag = `"${key}"`;
  if (c.req.header('if-none-match') === etag) {
    return new Response(null, {
      status: 304,
      headers: {
        etag,
        'cache-control': 'public, max-age=31536000, immutable',
        'x-content-type-options': 'nosniff',
      },
    });
  }
  const item = await getMediaFromD1(c.env.DB, key);
  if (!item) {
    return c.text('Not found', 404);
  }
  const headers = new Headers();
  headers.set('content-type', item.contentType);
  headers.set('content-length', String(item.totalSize));
  headers.set('etag', etag);
  headers.set('cache-control', 'public, max-age=31536000, immutable');
  headers.set('x-content-type-options', 'nosniff');
  headers.set('content-security-policy', "default-src 'none'; media-src 'self'; img-src 'self'; sandbox");
  return new Response(item.bytes, { headers });
});

// 5. Public Guest APIs (RSVP & Wishes)
app.post('/api/public/weddings/:slug/rsvp', async (c) => {
  if (!checkRateLimit(`rsvp:${getClientIp(c)}`, 20, 60_000)) {
    return c.json({ error: 'Too many requests. Please try again shortly.' }, 429);
  }
  if (isBodyTooLarge(c, 16 * 1024)) return c.json({ error: 'Request too large' }, 413);
  const slug = c.req.param('slug');
  if (!slug || slug.length > 120) return c.json({ error: 'Invitation not found' }, 404);
  const wedding = await getWeddingBySlug(c.env.DB, slug);
  if (!wedding) return c.json({ error: 'Invitation not found' }, 404);
  if (!wedding.config.enableRsvpForm) return c.json({ error: 'Online attendance confirmation is disabled' }, 403);

  try {
    const body = await c.req.json<{
      guestToken?: string;
      guestName?: string;
      attending?: boolean;
      guestCount?: number;
      note?: string;
    }>();
    const rsvp = await submitRsvp(c.env.DB, wedding.id, {
      guestToken: body.guestToken,
      guestName: String(body.guestName || ''),
      attending: Boolean(body.attending),
      guestCount: Number(body.guestCount || 1),
      note: String(body.note || ''),
    });
    return c.json({ rsvp }, 201);
  } catch (err) {
    return c.json(
      { error: publicErrorMessage(err, new Set(['Name is required']), 'Invalid attendance response') },
      400
    );
  }
});

app.post('/api/public/weddings/:slug/wishes', async (c) => {
  if (!checkRateLimit(`wishes:${getClientIp(c)}`, 20, 60_000)) {
    return c.json({ error: 'Too many requests. Please try again shortly.' }, 429);
  }
  if (isBodyTooLarge(c, 16 * 1024)) return c.json({ error: 'Request too large' }, 413);
  const slug = c.req.param('slug');
  if (!slug || slug.length > 120) return c.json({ error: 'Invitation not found' }, 404);
  const wedding = await getWeddingBySlug(c.env.DB, slug);
  if (!wedding) return c.json({ error: 'Invitation not found' }, 404);
  if (!wedding.config.enableWishes) return c.json({ error: 'Wishes wall is disabled' }, 403);

  try {
    const body = await c.req.json<{ authorName?: string; message?: string }>();
    const wish = await createWish(c.env.DB, wedding.id, {
      authorName: String(body.authorName || ''),
      message: String(body.message || ''),
    });
    return c.json({ wish }, 201);
  } catch (err) {
    return c.json(
      { error: publicErrorMessage(err, new Set(['Name and message are required']), 'Invalid wish') },
      400
    );
  }
});

// 6. Admin Auth & Views
app.get('/admin', async (c) => {
  const authed = await isAdminAuthenticated(c);
  return c.html(authed ? renderAdminDashboardPage() : renderAdminLoginPage());
});

app.get('/admin/preview', async (c) => {
  const authed = await isAdminAuthenticated(c);
  if (!authed) return c.text('Unauthorized', 401);
  const sampleWedding: Wedding = {
    id: 'preview',
    slug: 'preview',
    coupleToken: 'preview',
    groom: 'Omar',
    bride: 'Laila',
    date: '2027-03-12',
    time: '18:30',
    config: defaultWeddingConfig('Omar', 'Laila', '2027-03-12'),
    createdAt: '',
    updatedAt: '',
  };
  const origin = new URL(c.req.url).origin;
  return c.html(
    renderInvitationPage({
      wedding: sampleWedding,
      guest: {
        id: 'sample',
        weddingId: 'preview',
        token: 'sample',
        name: 'Sample Guest',
        maxSeats: 2,
        note: '',
        createdAt: '',
        rsvp: null,
      },
      wishes: [
        {
          id: 'w1',
          weddingId: 'preview',
          authorName: 'Sarah & Kareem',
          message: 'Wishing you a lifetime of love and happiness together!',
          createdAt: '',
        },
      ],
      origin,
      previewMode: true,
    })
  );
});

app.post('/api/admin/login', async (c) => {
  const rateKey = `login:${getClientIp(c)}`;
  if (!checkRateLimit(rateKey, 10, 5 * 60_000)) {
    return c.json({ error: 'Too many login attempts. Please try again later.' }, 429);
  }
  if (isBodyTooLarge(c, 4 * 1024)) return c.json({ error: 'Request too large' }, 413);
  try {
    const body = await c.req.json<{ password?: unknown }>();
    const rawPw = typeof body.password === 'string' ? body.password : '';
    const ok = await verifyPassword(rawPw, c.env);
    if (!ok) return c.json({ error: 'Incorrect password' }, 401);
    clearRateLimit(rateKey);
    await createAdminSession(c);
    return c.json({ ok: true });
  } catch {
    return c.json({ error: 'Invalid request' }, 400);
  }
});

app.post('/api/admin/logout', (c) => {
  clearAdminSession(c);
  return c.json({ ok: true });
});

// Admin middleware for all remaining /api/admin/* routes
app.use('/api/admin/*', async (c, next) => {
  if (c.req.path === '/api/admin/login' || c.req.path === '/api/admin/logout') {
    return next();
  }
  const authed = await isAdminAuthenticated(c);
  if (!authed) return c.json({ error: 'Unauthorized' }, 401);
  return next();
});

// 7. Admin CRUD APIs
app.get('/api/admin/weddings', async (c) => {
  const weddings = await listWeddings(c.env.DB);
  return c.json({ weddings });
});

app.post('/api/admin/weddings', async (c) => {
  if (isBodyTooLarge(c, 128 * 1024)) return c.json({ error: 'Request too large' }, 413);
  try {
    const body = await c.req.json();
    const wedding = await createWedding(c.env.DB, {
      slug: body.slug,
      groom: String(body.groom || 'Groom').trim(),
      bride: String(body.bride || 'Bride').trim(),
      date: String(body.date || '2027-03-12'),
      time: String(body.time || '18:30'),
      config: body.config,
    });
    return c.json({ wedding }, 201);
  } catch (err) {
    if (err instanceof Error && err.message === 'SLUG_TAKEN') {
      return c.json({ error: 'That URL slug is already in use by another wedding.' }, 409);
    }
    console.error('Create wedding error:', err);
    return c.json({ error: 'Failed to create wedding' }, 400);
  }
});

app.get('/api/admin/weddings/:id', async (c) => {
  const id = c.req.param('id');
  const wedding = await getWeddingById(c.env.DB, id);
  if (!wedding) return c.json({ error: 'Not found' }, 404);
  const [guests, rsvps, wishes] = await Promise.all([
    listGuests(c.env.DB, id),
    listRsvps(c.env.DB, id),
    listWishes(c.env.DB, id),
  ]);
  return c.json({ wedding, guests, rsvps, wishes });
});

app.put('/api/admin/weddings/:id', async (c) => {
  if (isBodyTooLarge(c, 128 * 1024)) return c.json({ error: 'Request too large' }, 413);
  const id = c.req.param('id');
  try {
    const body = await c.req.json();
    const wedding = await updateWedding(c.env.DB, id, {
      slug: body.slug,
      groom: String(body.groom || 'Groom').trim(),
      bride: String(body.bride || 'Bride').trim(),
      date: String(body.date || '2027-03-12'),
      time: String(body.time || '18:30'),
      config: body.config || {},
    });
    if (!wedding) return c.json({ error: 'Not found' }, 404);
    return c.json({ wedding });
  } catch (err) {
    if (err instanceof Error && err.message === 'SLUG_TAKEN') {
      return c.json({ error: 'That URL slug is already in use by another wedding.' }, 409);
    }
    console.error('Update wedding error:', err);
    return c.json({ error: 'Failed to update wedding' }, 400);
  }
});

app.delete('/api/admin/weddings/:id', async (c) => {
  const deleted = await deleteWedding(c.env.DB, c.req.param('id'));
  if (!deleted) return c.json({ error: 'Not found' }, 404);
  return c.json({ ok: true });
});

// Guests
app.post('/api/admin/weddings/:id/guests', async (c) => {
  if (isBodyTooLarge(c, 16 * 1024)) return c.json({ error: 'Request too large' }, 413);
  const weddingId = c.req.param('id');
  const wedding = await getWeddingById(c.env.DB, weddingId);
  if (!wedding) return c.json({ error: 'Wedding not found' }, 404);
  try {
    const body = await c.req.json<{ name?: string; maxSeats?: number | null; note?: string }>();
    if (typeof body.name !== 'string' || !body.name.trim()) return c.json({ error: 'Guest name is required' }, 400);
    const guest = await createGuest(c.env.DB, weddingId, {
      name: body.name,
      maxSeats: body.maxSeats,
      note: typeof body.note === 'string' ? body.note : '',
    });
    return c.json({ guest }, 201);
  } catch (err) {
    console.error('Create guest error:', err);
    return c.json({ error: 'Failed to add guest' }, 400);
  }
});

app.delete('/api/admin/weddings/:id/guests/:guestId', async (c) => {
  const ok = await deleteGuest(c.env.DB, c.req.param('id'), c.req.param('guestId'));
  return ok ? c.json({ ok: true }) : c.json({ error: 'Not found' }, 404);
});

// RSVPs & Wishes admin deletion
app.delete('/api/admin/weddings/:id/rsvps/:rsvpId', async (c) => {
  const ok = await deleteRsvp(c.env.DB, c.req.param('id'), c.req.param('rsvpId'));
  return ok ? c.json({ ok: true }) : c.json({ error: 'Not found' }, 404);
});

app.delete('/api/admin/weddings/:id/wishes/:wishId', async (c) => {
  const ok = await deleteWish(c.env.DB, c.req.param('id'), c.req.param('wishId'));
  return ok ? c.json({ ok: true }) : c.json({ error: 'Not found' }, 404);
});

// D1 Media Upload (card-free, chunked inside D1 SQLite)
app.post('/api/admin/upload', async (c) => {
  if (isBodyTooLarge(c, 11 * 1024 * 1024)) return c.json({ error: 'File too large (max 10MB)' }, 413);
  try {
    const form = await c.req.formData();
    const rawFile = form.get('file') as unknown;
    const kind = String(form.get('kind') || 'image');
    if (kind !== 'image' && kind !== 'audio') {
      return c.json({ error: 'Invalid upload kind' }, 400);
    }
    if (
      !rawFile ||
      typeof rawFile !== 'object' ||
      typeof (rawFile as { arrayBuffer?: unknown }).arrayBuffer !== 'function'
    ) {
      return c.json({ error: 'No file provided' }, 400);
    }
    const file = rawFile as { size: number; type: string; arrayBuffer(): Promise<ArrayBuffer> };

    const maxBytes = kind === 'audio' ? 10 * 1024 * 1024 : 4 * 1024 * 1024;
    if (file.size <= 0 || file.size > maxBytes) {
      return c.json({ error: `File too large (max ${kind === 'audio' ? '10MB' : '4MB'})` }, 400);
    }

    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const detected = kind === 'audio' ? detectAudioType(bytes) : detectImageType(bytes);
    if (!detected) {
      return c.json(
        {
          error:
            kind === 'audio'
              ? 'Please upload a valid audio file (MP3, M4A, WAV, OGG)'
              : 'Please upload a valid JPG, PNG, WebP, GIF, or AVIF image',
        },
        400
      );
    }

    const key = `${kind}-${Date.now()}-${randomId(8)}.${detected.ext}`;

    await saveMediaToD1(c.env.DB, key, detected.mime, buf);

    return c.json({ key, url: `/media/${key}` }, 201);
  } catch (err) {
    console.error('Upload error:', err);
    return c.json({ error: 'Upload failed' }, 500);
  }
});

app.onError((err, c) => {
  console.error('Unhandled error:', err);
  if (c.req.path.startsWith('/api/')) {
    return c.json({ error: 'Internal server error' }, 500);
  }
  return c.html(renderSplashPage('Something Went Wrong'), 500);
});

app.notFound((c) => c.html(renderSplashPage('Page Not Found'), 404));

export default app;

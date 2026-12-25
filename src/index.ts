import { Hono } from 'hono';
import {
  clearAdminSession,
  createAdminSession,
  isAdminAuthenticated,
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

// 1. Root Private Splash Page
app.get('/', (c) => {
  return c.html(renderSplashPage('Private Wedding Invitation'));
});

// 2. Public Server-Rendered Wedding Invitation (with dynamic WhatsApp OG tags)
app.get('/w/:slug', async (c) => {
  const slug = c.req.param('slug');
  const wedding = await getWeddingBySlug(c.env.DB, slug);
  if (!wedding) {
    return c.html(renderSplashPage('Invitation Not Found'), 404);
  }
  const guestToken = c.req.query('g') || '';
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
  if (!key || !/^[a-zA-Z0-9._-]+$/.test(key)) {
    return c.text('Invalid media key', 400);
  }
  const item = await getMediaFromD1(c.env.DB, key);
  if (!item) {
    return c.text('Not found', 404);
  }
  const headers = new Headers();
  headers.set('content-type', item.contentType);
  headers.set('content-length', String(item.totalSize));
  headers.set('etag', `"${key}"`);
  headers.set('cache-control', 'public, max-age=31536000, immutable');
  headers.set('x-content-type-options', 'nosniff');
  headers.set('content-security-policy', "default-src 'none'; media-src 'self'; img-src 'self'; sandbox");
  return new Response(item.bytes, { headers });
});

// 5. Public Guest APIs (RSVP & Wishes)
app.post('/api/public/weddings/:slug/rsvp', async (c) => {
  const slug = c.req.param('slug');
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
    return c.json({ error: err instanceof Error ? err.message : 'Invalid attendance response' }, 400);
  }
});

app.post('/api/public/weddings/:slug/wishes', async (c) => {
  const slug = c.req.param('slug');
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
    return c.json({ error: err instanceof Error ? err.message : 'Invalid wish' }, 400);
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
  try {
    const body = await c.req.json<{ password?: string }>();
    const ok = await verifyPassword(String(body.password || ''), c.env);
    if (!ok) return c.json({ error: 'Incorrect password' }, 401);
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
    return c.json({ error: err instanceof Error ? err.message : 'Failed to create wedding' }, 400);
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
    return c.json({ error: err instanceof Error ? err.message : 'Failed to update wedding' }, 400);
  }
});

app.delete('/api/admin/weddings/:id', async (c) => {
  const deleted = await deleteWedding(c.env.DB, c.req.param('id'));
  if (!deleted) return c.json({ error: 'Not found' }, 404);
  return c.json({ ok: true });
});

// Guests
app.post('/api/admin/weddings/:id/guests', async (c) => {
  const weddingId = c.req.param('id');
  const wedding = await getWeddingById(c.env.DB, weddingId);
  if (!wedding) return c.json({ error: 'Wedding not found' }, 404);
  try {
    const body = await c.req.json<{ name?: string; maxSeats?: number | null; note?: string }>();
    if (!body.name || !body.name.trim()) return c.json({ error: 'Guest name is required' }, 400);
    const guest = await createGuest(c.env.DB, weddingId, {
      name: body.name,
      maxSeats: body.maxSeats,
      note: body.note,
    });
    return c.json({ guest }, 201);
  } catch (err) {
    return c.json({ error: err instanceof Error ? err.message : 'Failed to add guest' }, 400);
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
  try {
    const form = await c.req.formData();
    const rawFile = form.get('file') as unknown;
    const kind = String(form.get('kind') || 'image');
    if (
      !rawFile ||
      typeof rawFile !== 'object' ||
      typeof (rawFile as { arrayBuffer?: unknown }).arrayBuffer !== 'function'
    ) {
      return c.json({ error: 'No file provided' }, 400);
    }
    const file = rawFile as { size: number; type: string; arrayBuffer(): Promise<ArrayBuffer> };

    const maxBytes = kind === 'audio' ? 10 * 1024 * 1024 : 4 * 1024 * 1024;
    if (file.size > maxBytes) {
      return c.json({ error: `File too large (max ${kind === 'audio' ? '10MB' : '4MB'})` }, 400);
    }

    const mime = file.type || (kind === 'audio' ? 'audio/mpeg' : 'image/jpeg');
    const ALLOWED_IMAGES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);
    if (kind === 'audio' && !mime.startsWith('audio/')) {
      return c.json({ error: 'Please upload an audio file (MP3, M4A, WAV)' }, 400);
    }
    if (kind === 'image' && !ALLOWED_IMAGES.has(mime)) {
      return c.json({ error: 'Please upload a JPG, PNG, WebP, GIF, or AVIF image' }, 400);
    }

    const extMap: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
      'image/gif': 'gif',
      'image/avif': 'avif',
      'audio/mpeg': 'mp3',
      'audio/mp4': 'm4a',
      'audio/x-m4a': 'm4a',
      'audio/wav': 'wav',
      'audio/ogg': 'ogg',
    };
    const ext = extMap[mime] || (kind === 'audio' ? 'mp3' : 'jpg');
    const key = `${kind}-${Date.now()}-${randomId(8)}.${ext}`;

    await saveMediaToD1(c.env.DB, key, mime, await file.arrayBuffer());

    return c.json({ key, url: `/media/${key}` }, 201);
  } catch (err) {
    return c.json({ error: err instanceof Error ? err.message : 'Upload failed' }, 500);
  }
});

app.notFound((c) => c.html(renderSplashPage('Page Not Found'), 404));

export default app;

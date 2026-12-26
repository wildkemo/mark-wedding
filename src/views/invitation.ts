import { GOOGLE_FONT_SPECS, type Guest, type Wedding, type Wish } from '../types';
import { escapeHtml, safeJsonForScript } from '../html';

interface RenderInvitationOptions {
  wedding: Wedding;
  guest: Guest | null;
  wishes: Wish[];
  origin: string;
  previewMode?: boolean;
}

function buildFontsUrl(nameFont: string, bodyFont: string, loadAll: boolean): string {
  const families = loadAll
    ? Object.values(GOOGLE_FONT_SPECS)
    : Array.from(
        new Set([
          GOOGLE_FONT_SPECS[nameFont] || GOOGLE_FONT_SPECS['Alex Brush'],
          GOOGLE_FONT_SPECS[bodyFont] || GOOGLE_FONT_SPECS['Montserrat'],
          GOOGLE_FONT_SPECS['Cormorant Garamond'],
        ])
      );
  return `https://fonts.googleapis.com/css2?${families.join('&')}&display=swap`;
}

function formatReadableDate(dateStr: string, rtl: boolean): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr || '');
  if (!m) return dateStr || '';
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0);
  try {
    return d.toLocaleDateString(rtl ? 'ar-EG' : 'en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export function renderInvitationPage(opts: RenderInvitationOptions): string {
  const { wedding, guest, wishes, origin, previewMode = false } = opts;
  const cfg = wedding.config;
  const firstName = cfg.brideFirst ? wedding.bride : wedding.groom;
  const secondName = cfg.brideFirst ? wedding.groom : wedding.bride;

  const title = guest
    ? `${cfg.lDear} ${guest.name} — ${firstName} & ${secondName}`
    : `${firstName} & ${secondName} — Wedding Invitation`;

  const dateHuman = formatReadableDate(wedding.date, cfg.rtl);
  const firstVenue = cfg.events[0]?.venue ? ` · ${cfg.events[0].venue}` : '';
  const description = `${cfg.intro} ${firstName} & ${secondName} ${cfg.invite}. ${dateHuman}${firstVenue}`.trim();

  const ogImagePath = cfg.photo || cfg.bgImage || '';
  const ogImageUrl = ogImagePath
    ? /^https?:\/\//i.test(ogImagePath)
      ? ogImagePath
      : ogImagePath.startsWith('/')
        ? `${origin}${ogImagePath}`
        : ''
    : '';

  const pageUrl = guest
    ? `${origin}/w/${encodeURIComponent(wedding.slug)}?g=${encodeURIComponent(guest.token)}`
    : `${origin}/w/${encodeURIComponent(wedding.slug)}`;

  const fontsUrl = buildFontsUrl(cfg.nameFont, cfg.bodyFont, previewMode);
  const payload = safeJsonForScript({ wedding, guest, previewMode });

  return `<!doctype html>
<html lang="${cfg.rtl ? 'ar' : 'en'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${escapeHtml(pageUrl)}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  ${ogImageUrl ? `<meta property="og:image" content="${escapeHtml(ogImageUrl)}">` : ''}
  <meta name="twitter:card" content="${ogImageUrl ? 'summary_large_image' : 'summary'}">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  ${ogImageUrl ? `<meta name="twitter:image" content="${escapeHtml(ogImageUrl)}">` : ''}
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="${escapeHtml(fontsUrl)}">
  <style>
    :root {
      color-scheme: light;
      --bg: #f7f2ea;
      --bg-rgb: 247,242,234;
      --surface: #fffdf9;
      --surface-rgb: 255,253,249;
      --ink: #2b2520;
      --ink-rgb: 43,37,32;
      --accent: #9d7b48;
      --accent-rgb: 157,123,72;
      --on-accent: #ffffff;
      --muted: rgba(43,37,32,.72);
      --line: rgba(157,123,72,.38);
      --line-soft: rgba(157,123,72,.18);
      --env-body: #f2eadf;
      --env-flap: #ebe1d3;
      --env-shade: rgba(0,0,0,.08);
      --ov: .22;
      --name-font: 'Alex Brush', cursive;
      --body-font: 'Montserrat', system-ui, sans-serif;
      --name-size: clamp(2.8rem, 11vw, 4.9rem);
      --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
      --ease-flap: cubic-bezier(0.42, 0, 0.2, 1);
    }
    * { box-sizing: border-box; }
    [hidden] { display: none !important; }
    html, body {
      max-width: 100%;
      overflow-x: hidden;
      scrollbar-width: none;
      -ms-overflow-style: none;
    }
    html::-webkit-scrollbar, body::-webkit-scrollbar,
    .wishes-list::-webkit-scrollbar, .rsvp-modal::-webkit-scrollbar {
      display: none;
    }
    .wishes-list, .rsvp-modal { scrollbar-width: none; -ms-overflow-style: none; }
    html.locked, html.locked body { overflow: hidden; height: 100%; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--ink);
      font-family: var(--body-font);
      font-size: 15.5px;
      line-height: 1.7;
      padding-left: max(18px, env(safe-area-inset-left, 0px));
      padding-right: max(18px, env(safe-area-inset-right, 0px));
      -webkit-font-smoothing: antialiased;
      text-rendering: optimizeLegibility;
    }
    img { max-width: 100%; display: block; }
    button, input, select, textarea { font: inherit; }
    :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

    /* Fixed atmospheric backdrop (GPU layer) */
    .stage {
      position: fixed;
      inset: 0;
      z-index: 0;
      background-color: var(--bg);
      background-size: cover;
      background-position: center;
      transform: translateZ(0);
    }
    .stage::before {
      content: "";
      position: absolute;
      inset: 0;
      background:
        radial-gradient(75% 50% at 50% -5%, rgba(var(--accent-rgb), .22), transparent 70%),
        radial-gradient(55% 40% at 100% 100%, rgba(var(--accent-rgb), .14), transparent 70%),
        radial-gradient(50% 35% at 0% 85%, rgba(var(--accent-rgb), .10), transparent 70%);
    }
    .stage.has-img::before { display: none; }
    .stage::after {
      content: "";
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, var(--ov));
      opacity: 0;
    }
    .stage.has-img::after { opacity: 1; }

    /* Ambient 60fps floating gold-dust motes */
    .motes {
      position: fixed;
      inset: 0;
      z-index: 1;
      pointer-events: none;
      overflow: hidden;
    }
    .mote {
      position: absolute;
      bottom: -16px;
      width: var(--sz, 5px);
      height: var(--sz, 5px);
      left: var(--x, 50%);
      border-radius: 50%;
      background: radial-gradient(circle, rgba(var(--accent-rgb), .85), rgba(var(--accent-rgb), 0) 70%);
      opacity: 0;
      animation: floatMote var(--dur, 12s) linear var(--del, 0s) infinite;
      will-change: transform, opacity;
    }
    @keyframes floatMote {
      0% { transform: translate3d(0, 0, 0) scale(.6); opacity: 0; }
      15% { opacity: .65; }
      85% { opacity: .45; }
      100% { transform: translate3d(var(--dx, 18px), -105vh, 0) scale(1.1); opacity: 0; }
    }

    /* Viewport frame & corner ornaments (hidden cleanly while full-screen envelope is sealed) */
    .frame {
      position: fixed;
      inset: 10px;
      border: 1px solid var(--line);
      pointer-events: none;
      z-index: 2;
      transition: opacity .5s ease;
    }
    .frame::after {
      content: "";
      position: absolute;
      inset: 5px;
      border: 1px solid var(--line-soft);
    }
    .corner {
      position: fixed;
      width: 78px;
      height: 78px;
      color: var(--accent);
      opacity: .72;
      pointer-events: none;
      z-index: 2;
      transition: opacity .5s ease;
    }
    html.locked .frame, html.locked .corner { opacity: 0; }
    .corner.tl { top: 14px; left: 14px; }
    .corner.tr { top: 14px; right: 14px; transform: scaleX(-1); }
    .corner.bl { bottom: 14px; left: 14px; transform: scaleY(-1); }
    .corner.br { bottom: 14px; right: 14px; transform: scale(-1, -1); }
    [data-orn="minimal"] .corner { display: none; }

    /* ========== FULL-SCREEN EDGE-TO-EDGE 3D ENVELOPE COVER (60FPS) ========== */
    .cover {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100dvh;
      z-index: 15;
      padding: 0;
      overflow: hidden;
      transition: opacity .65s var(--ease-out);
      will-change: opacity;
    }
    .cover.s-done {
      opacity: 0;
      pointer-events: none;
    }
    .guest-pill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 6px 18px;
      border: 1px solid var(--line);
      border-radius: 999px;
      background: rgba(var(--surface-rgb), .94);
      font-size: .84rem;
      letter-spacing: .05em;
      color: var(--ink);
      box-shadow: 0 6px 18px rgba(0, 0, 0, .08);
      max-width: 90vw;
    }
    .guest-pill strong { color: var(--accent); font-weight: 600; }

    /* Full-Viewport 3D Envelope Assembly */
    .env-scene {
      position: relative;
      width: 100%;
      height: 100%;
      perspective: 1800px;
      overflow: hidden;
    }
    .env-box {
      position: relative;
      width: 100%;
      height: 100%;
      transform-style: preserve-3d;
      cursor: pointer;
    }

    /* 1. Envelope Back Wall & Inner Liner */
    .env-back {
      position: absolute;
      inset: 0;
      background: var(--env-body);
      z-index: 1;
      overflow: hidden;
    }
    .env-liner {
      position: absolute;
      inset: 0;
      opacity: .75;
      pointer-events: none;
    }

    /* 2. Centered Luxury Stationery Card tucked inside full-screen pocket */
    .env-letter {
      position: absolute;
      left: 50%;
      bottom: 6%;
      width: min(500px, 86vw);
      height: min(66dvh, 440px);
      z-index: 2;
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 28px 24px;
      display: grid;
      align-content: center;
      justify-items: center;
      text-align: center;
      gap: 8px;
      overflow: hidden;
      box-shadow: 0 12px 34px rgba(0, 0, 0, .14);
      transform: translate3d(-50%, 16%, 0);
      transition: transform .72s var(--ease-out), box-shadow .5s ease;
      will-change: transform;
    }
    .env-letter::after {
      content: "";
      position: absolute;
      inset: 10px;
      border: 1px solid var(--line-soft);
      border-radius: 7px;
      pointer-events: none;
    }
    .env-letter-names {
      font-family: var(--name-font);
      font-size: clamp(2.1rem, 7vw, 3.6rem);
      line-height: 1.08;
      color: var(--ink);
      margin: 4px 0;
    }
    .env-letter-date {
      font-size: .78rem;
      letter-spacing: .22em;
      text-transform: uppercase;
      color: var(--accent);
      font-weight: 600;
    }
    /* Stage 3: Card physically slides UP into center stage! */
    .cover.s-pull .env-letter {
      transform: translate3d(-50%, -18%, 0) scale(1.03);
      box-shadow: 0 28px 60px rgba(0, 0, 0, .26);
    }

    /* 3. Front Folded Paper Pocket (spans 100vw x 100dvh edge-to-edge) */
    .env-pocket {
      position: absolute;
      inset: 0;
      z-index: 3;
      pointer-events: none;
      overflow: hidden;
      transition: transform .68s var(--ease-out), opacity .55s ease;
      will-change: transform, opacity;
    }
    .cover.s-done .env-pocket {
      transform: translate3d(0, 55%, 0);
      opacity: 0;
    }
    .env-pocket svg {
      width: 100%;
      height: 100%;
      display: block;
    }

    /* 4. Top Hinged Full-Width 3D Flap (height set dynamically in 1:1 px) */
    .env-flap-3d {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 52%;
      z-index: 5;
      transform-origin: top center;
      transform-style: preserve-3d;
      transform: rotateX(0deg);
      transition: transform .72s var(--ease-flap);
      will-change: transform;
      pointer-events: none;
    }
    .cover.s-flap .env-flap-3d {
      transform: rotateX(180deg);
    }
    .cover.s-flap-behind .env-flap-3d {
      z-index: 1;
    }
    .env-flap-face {
      position: absolute;
      inset: 0;
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
    }
    .env-flap-back {
      transform: rotateX(180deg);
    }
    .env-flap-face svg { width: 100%; height: 100%; display: block; }

    /* Envelope Style Modifiers */
    [data-env="botanical-vellum"] .env-letter { box-shadow: 0 4px 16px rgba(0,0,0,.08); }

    /* 5. Top & Bottom Overlay Typography (cleanly positioned, fades smoothly on unseal) */
    .env-top-ui {
      position: absolute;
      top: clamp(92px, 19.5dvh, 168px);
      left: 50%;
      transform: translate3d(-50%, 0, 12px);
      width: min(540px, 92vw);
      z-index: 6;
      display: grid;
      justify-items: center;
      gap: 8px;
      text-align: center;
      pointer-events: none;
      transition: opacity .32s ease, transform .35s var(--ease-out);
    }
    .env-top-ui.has-parents {
      top: clamp(56px, 12.5dvh, 114px);
      gap: 6px;
    }
    .env-top-ui.has-avatar {
      top: clamp(32px, 8.5dvh, 72px);
      gap: 6px;
    }
    .env-top-ui.has-avatar.has-parents {
      top: clamp(20px, 5dvh, 46px);
      gap: 4px;
    }
    .env-top-ui.has-avatar.has-parents .cover-avatar-wrap {
      width: 62px;
      height: 62px;
    }
    @media (max-height: 700px) {
      .env-top-ui {
        top: clamp(64px, 15.5dvh, 120px);
      }
      .env-top-ui.has-parents {
        top: clamp(38px, 9.5dvh, 80px);
        gap: 4px;
      }
      .env-top-ui.has-avatar.has-parents .cover-avatar-wrap {
        width: 52px;
        height: 52px;
      }
      .env-top-ui.has-avatar.has-parents {
        top: clamp(14px, 3.5dvh, 30px);
        gap: 3px;
      }
    }
    .env-top-ui .eyebrow {
      color: var(--env-ink, var(--ink));
      opacity: .84;
    }
    .cover.s-unseal .env-top-ui {
      opacity: 0;
      transform: translate3d(-50%, -14px, 12px);
    }
    .env-bottom-ui {
      position: absolute;
      bottom: clamp(18px, 5dvh, 44px);
      left: 50%;
      transform: translate3d(-50%, 0, 12px);
      width: min(580px, 92vw);
      z-index: 6;
      display: grid;
      justify-items: center;
      gap: 7px;
      text-align: center;
      transition: opacity .32s ease, transform .35s var(--ease-out);
    }
    .cover.s-unseal .env-bottom-ui {
      opacity: 0;
      transform: translate3d(-50%, 16px, 12px);
      pointer-events: none;
    }

    /* 6. Sculpted 3D Wax Seal positioned dynamically at exact flap tip */
    .wax-wrap {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate3d(-50%, -50%, 24px);
      z-index: 8;
      transition: transform .36s var(--ease-out), opacity .3s ease;
      will-change: transform, opacity;
    }
    .cover.s-unseal .wax-wrap {
      transform: translate3d(-50%, -66%, 36px) scale(1.16);
      opacity: 0;
      pointer-events: none;
    }
    .wax-halo {
      position: absolute;
      inset: -12px;
      border-radius: 50%;
      border: 1.5px solid rgba(var(--accent-rgb), .58);
      animation: haloPulse 2.6s var(--ease-out) infinite;
      pointer-events: none;
    }
    @keyframes haloPulse {
      0% { transform: scale(.9); opacity: .75; }
      72% { transform: scale(1.28); opacity: 0; }
      100% { transform: scale(1.28); opacity: 0; }
    }
    .wax-seal {
      position: relative;
      width: clamp(84px, 11vw, 112px);
      height: clamp(84px, 11vw, 112px);
      border: 0;
      padding: 0;
      background: transparent;
      cursor: pointer;
      display: grid;
      place-items: center;
      color: var(--on-accent);
      transition: transform .25s var(--ease-out);
    }
    .wax-seal:hover { transform: scale(1.07); }
    .wax-seal:active { transform: scale(0.95); }
    .wax-bg { position: absolute; inset: 0; width: 100%; height: 100%; filter: drop-shadow(0 12px 24px rgba(0,0,0,.32)); }
    .wax-mono {
      position: relative;
      z-index: 2;
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-style: italic;
      font-size: clamp(1.22rem, 2.2vw, 1.55rem);
      font-weight: 600;
      letter-spacing: .04em;
      text-shadow: 0 1px 2px rgba(0,0,0,.22);
    }

    .cover-names-sub {
      font-family: var(--name-font);
      font-size: clamp(2.1rem, 6.5vw, 3.6rem);
      line-height: 1.08;
      margin: 0;
      color: var(--env-ink, var(--ink));
    }
    .env-bottom-ui .invite-line {
      color: var(--env-ink, var(--ink));
      opacity: .84;
    }
    .cover-tap-btn {
      margin-top: 4px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 24px;
      border-radius: 999px;
      border: 1px solid var(--env-ink, var(--ink));
      background: rgba(255, 255, 255, .14);
      color: var(--env-ink, var(--ink));
      font-size: .74rem;
      letter-spacing: .16em;
      text-transform: uppercase;
      font-weight: 600;
      cursor: pointer;
      transition: background .2s, transform .2s var(--ease-out);
    }
    .cover-tap-btn:hover { background: var(--env-ink, var(--ink)); color: var(--accent); transform: translate3d(0,-1px,0); }

    /* Typography */
    .eyebrow {
      font-size: .72rem;
      letter-spacing: .28em;
      text-transform: uppercase;
      color: var(--accent);
      font-weight: 600;
      margin: 0;
    }
    .names {
      font-family: var(--name-font);
      font-weight: 400;
      line-height: 1.06;
      font-size: var(--name-size);
      margin: .14em 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-wrap: balance;
      overflow-wrap: anywhere;
    }
    .names .amp {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: .46em;
      font-style: italic;
      color: var(--accent);
      line-height: 1.15;
    }
    .invite-line {
      color: var(--muted);
      margin: 2px 0 8px;
      max-width: 34ch;
      font-size: .94rem;
    }
    .hero-couple {
      display: grid;
      justify-items: center;
      gap: 2px;
      margin: .12em 0 .1em;
      width: 100%;
    }
    .hero-person {
      display: grid;
      justify-items: center;
      gap: 1px;
      width: 100%;
    }
    .hero-name {
      font-family: var(--name-font);
      font-weight: 400;
      line-height: 1.04;
      font-size: var(--name-size);
      margin: 0;
      text-wrap: balance;
      overflow-wrap: anywhere;
    }
    .hero-amp {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: calc(var(--name-size) * 0.42);
      font-style: italic;
      color: var(--accent);
      line-height: 1;
      margin: 2px 0 4px;
    }
    .parents-block {
      display: grid;
      justify-items: center;
      gap: 5px;
      margin: 8px 0 6px;
      width: 100%;
      max-width: 100%;
      text-align: center;
    }
    .parent-row {
      margin: 0;
      line-height: 1.35;
      color: var(--ink);
      text-wrap: balance;
      max-width: 100%;
    }
    .parent-role {
      font-family: var(--body-font);
      font-size: .72rem;
      letter-spacing: .16em;
      text-transform: uppercase;
      font-weight: 700;
      color: var(--accent);
      margin-inline-end: 6px;
    }
    .parent-names {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: clamp(1.06rem, 4vw, 1.24rem);
      font-weight: 600;
      letter-spacing: .01em;
      color: var(--ink);
    }
    .cover-names-block {
      display: grid;
      justify-items: center;
      width: 100%;
    }
    .cover-couple {
      display: grid;
      justify-items: center;
      gap: 2px;
      width: 100%;
    }
    .cover-person {
      display: grid;
      justify-items: center;
      gap: 1px;
      width: 100%;
    }
    .cover-name-line {
      font-family: var(--name-font);
      font-size: clamp(2rem, 6.2vw, 3.2rem);
      line-height: 1.04;
      color: var(--env-ink, var(--ink));
      margin: 0;
    }
    .cover-amp {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-style: italic;
      font-size: 1.15rem;
      line-height: 1;
      color: var(--env-ink, var(--ink));
      opacity: .85;
      margin: 1px 0 3px;
    }
    .cover-parent-row {
      margin: 0 0 1px;
      line-height: 1.25;
      color: var(--env-ink, var(--ink));
    }
    .cover-parent-row .parent-role {
      font-size: .64rem;
      letter-spacing: .15em;
      font-weight: 700;
      color: var(--env-ink, var(--ink));
      opacity: .92;
      margin-inline-end: 5px;
    }
    .cover-parent-row .parent-names {
      font-size: clamp(.86rem, 3.4vw, 1.02rem);
      font-weight: 600;
      color: var(--env-ink, var(--ink));
      opacity: .96;
    }
    [dir="rtl"] .parent-role {
      letter-spacing: 0;
      text-transform: none;
      font-size: .88rem;
    }
    [dir="rtl"] .cover-parent-row .parent-role {
      font-size: .78rem;
    }
    [dir="rtl"] .parent-names {
      font-family: var(--body-font);
      font-size: clamp(.94rem, 3.5vw, 1.08rem);
      font-weight: 600;
      letter-spacing: 0;
    }
    [dir="rtl"] .cover-parent-row .parent-names {
      font-size: clamp(.8rem, 3.1vw, .94rem);
    }

    /* Buttons */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 44px;
      padding: 10px 26px;
      border: 1px solid var(--accent);
      background: transparent;
      color: var(--accent);
      border-radius: 999px;
      cursor: pointer;
      text-decoration: none;
      letter-spacing: .15em;
      text-transform: uppercase;
      font-size: .74rem;
      font-weight: 600;
      transition: transform .2s var(--ease-out), background .2s ease, opacity .2s ease;
    }
    .btn:hover { background: rgba(var(--accent-rgb), .12); transform: translate3d(0, -1px, 0); }
    .btn:active { transform: translate3d(0, 1px, 0); }
    .btn.solid {
      background: var(--accent);
      color: var(--on-accent);
      box-shadow: 0 8px 22px rgba(var(--accent-rgb), .28);
    }
    .btn.solid:hover { opacity: .92; }
    .btn.lg { min-height: 50px; padding: 12px 32px; font-size: .78rem; }
    .btn:disabled { opacity: .55; cursor: not-allowed; transform: none; }

    /* ========== MAIN CONTENT & 60FPS SCROLL REVEALS ========== */
    .main {
      position: relative;
      z-index: 3;
      max-width: 620px;
      margin: 0 auto;
      padding-block: 56px 110px;
      display: grid;
      gap: 26px;
    }

    .reveal {
      opacity: 0;
      transition: opacity .75s var(--ease-out), transform .75s var(--ease-out);
      will-change: opacity, transform;
    }
    [data-anim="gentle-rise"] .reveal { transform: translate3d(0, 26px, 0); }
    [data-anim="cinematic-fade"] .reveal { transform: translate3d(0, 8px, 0); }
    [data-anim="editorial-scale"] .reveal { transform: translate3d(0, 18px, 0) scale(.94); }
    [data-anim="curtain-glide"] .reveal:nth-of-type(odd) { transform: translate3d(-26px, 12px, 0); }
    [data-anim="curtain-glide"] .reveal:nth-of-type(even) { transform: translate3d(26px, 12px, 0); }
    [data-anim="none"] .reveal { opacity: 1; transform: none; transition: none; }
    .reveal.in-view {
      opacity: 1 !important;
      transform: translate3d(0, 0, 0) scale(1) !important;
      will-change: auto;
    }

    .hero {
      text-align: center;
      display: grid;
      justify-items: center;
      gap: 8px;
      padding-block: 10px 4px;
    }

    /* 6 Distinct Couple Photo Frame Styles + Size, Zoom, Position, Filter & Caption */
    .photo-wrap {
      position: relative;
      width: min(var(--photo-w, 236px), 76%);
      margin-bottom: 16px;
      padding: 8px;
      border: 1px solid var(--line);
      background: rgba(var(--surface-rgb), .75);
      box-shadow: 0 14px 32px rgba(0, 0, 0, .14);
    }
    .photo-inner { overflow: hidden; width: 100%; position: relative; }
    .photo {
      width: 100%;
      aspect-ratio: 3 / 4;
      object-fit: cover;
      object-position: var(--photo-pos, center center);
      transform: scale(var(--photo-zoom, 1));
      filter: var(--photo-filter, none);
      transition: transform .3s ease, filter .3s ease;
    }
    .photo-cap {
      margin: 10px 0 0;
      font-family: var(--name-font);
      font-size: 1.25rem;
      line-height: 1.2;
      color: var(--ink);
      opacity: .88;
    }
    .cover-avatar-wrap {
      width: 82px;
      height: 82px;
      padding: 4px;
      border-radius: 50%;
      border: 1.5px solid var(--accent);
      background: rgba(var(--surface-rgb), .85);
      box-shadow: 0 10px 24px rgba(0, 0, 0, .18);
      overflow: hidden;
    }
    .cover-avatar {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
      object-position: var(--photo-pos, center center);
      transform: scale(var(--photo-zoom, 1));
      filter: var(--photo-filter, none);
    }
    [data-photo="arch"] .photo-wrap { border-radius: 999px 999px 14px 14px; }
    [data-photo="arch"] .photo-inner { border-radius: 999px 999px 8px 8px; }
    [data-photo="oval"] .photo-wrap { border-radius: 50%; width: min(var(--photo-w, 224px), 70%); border: 2px double var(--accent); padding: 10px; }
    [data-photo="oval"] .photo-inner { border-radius: 50%; }
    [data-photo="oval"] .photo { aspect-ratio: 4 / 5; }
    [data-photo="polaroid"] .photo-wrap { border-radius: 4px; padding: 11px 11px 22px; background: #fffdf9; border: 1px solid rgba(0,0,0,.09); transform: rotate(-2.2deg); box-shadow: 0 18px 40px rgba(0,0,0,.22); color: #2b2520; }
    [data-photo="polaroid"] .photo-inner { border-radius: 2px; }
    [data-photo="polaroid"] .photo { aspect-ratio: 4 / 5; }
    [data-photo="polaroid"] .photo-cap { color: #2b2520; margin-top: 12px; }
    [data-photo="circle"] .photo-wrap { border-radius: 50%; width: min(var(--photo-w, 220px), 68%); padding: 11px; border: 1.5px dashed var(--accent); background: transparent; box-shadow: none; }
    [data-photo="circle"] .photo-inner { border-radius: 50%; box-shadow: 0 14px 30px rgba(0,0,0,.2); }
    [data-photo="circle"] .photo { aspect-ratio: 1 / 1; }
    [data-photo="scalloped"] .photo-wrap { border: 0; background: transparent; box-shadow: none; padding: 10px; width: min(var(--photo-w, 232px), 74%); background-image: radial-gradient(circle, var(--accent) 48%, transparent 50%); background-size: 16px 16px; border-radius: 24px; }
    [data-photo="scalloped"] .photo-inner { border-radius: 18px; border: 4px solid var(--surface); }
    [data-photo="scalloped"] .photo { aspect-ratio: 3 / 4; }
    [data-photo="museum-mounts"] .photo-wrap { border-radius: 2px; padding: 14px; background: var(--surface); border: 1px solid var(--line); }
    [data-photo="museum-mounts"] .photo-wrap::before,
    [data-photo="museum-mounts"] .photo-wrap::after {
      content: ""; position: absolute; width: 26px; height: 26px; border: 3px solid var(--accent); pointer-events: none; z-index: 2;
    }
    [data-photo="museum-mounts"] .photo-wrap::before { top: 4px; left: 4px; border-right: 0; border-bottom: 0; }
    [data-photo="museum-mounts"] .photo-wrap::after { bottom: 4px; right: 4px; border-left: 0; border-top: 0; }
    [data-photo="museum-mounts"] .photo-inner { border-radius: 1px; }
    [data-photo="museum-mounts"] .photo { aspect-ratio: 4 / 5; }

    .divider { width: 170px; height: 28px; color: var(--accent); opacity: .85; margin: 4px auto; }

    /* 6 Distinct Card Style Variants */
    .card, .event-card {
      position: relative;
      width: 100%;
      max-width: 100%;
      min-width: 0;
      overflow: hidden;
      border-radius: 16px;
      padding: 34px 26px;
      text-align: center;
      display: grid;
      gap: 14px;
      justify-items: center;
    }
    .card > *, .event-card > * { min-width: 0; max-width: 100%; }
    [data-card="editorial"] .card,
    [data-card="editorial"] .event-card {
      background: var(--surface);
      border: 1px solid var(--line);
      box-shadow: 0 14px 36px rgba(0, 0, 0, .08);
    }
    [data-card="editorial"] .card::after,
    [data-card="editorial"] .event-card::after {
      content: "";
      position: absolute;
      inset: 7px;
      border: 1px solid var(--line-soft);
      border-radius: 10px;
      pointer-events: none;
    }
    [data-card="arch"] .card,
    [data-card="arch"] .event-card {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: min(42vw, 180px) min(42vw, 180px) 18px 18px;
      padding: 58px 24px 32px;
      box-shadow: 0 16px 40px rgba(0, 0, 0, .09);
    }
    [data-card="arch"] .card::after,
    [data-card="arch"] .event-card::after {
      content: "";
      position: absolute;
      inset: 8px;
      border: 1px solid var(--line-soft);
      border-radius: min(40vw, 172px) min(40vw, 172px) 12px 12px;
      pointer-events: none;
    }
    [data-card="ticket"] .card,
    [data-card="ticket"] .event-card {
      border-radius: 0;
      border: 0;
      padding: 36px 28px;
      background:
        radial-gradient(circle 16px at 0 0, transparent 98%, var(--surface) 100%) top left / 51% 51% no-repeat,
        radial-gradient(circle 16px at 100% 0, transparent 98%, var(--surface) 100%) top right / 51% 51% no-repeat,
        radial-gradient(circle 16px at 0 100%, transparent 98%, var(--surface) 100%) bottom left / 51% 51% no-repeat,
        radial-gradient(circle 16px at 100% 100%, transparent 98%, var(--surface) 100%) bottom right / 51% 51% no-repeat;
      filter: drop-shadow(0 12px 24px rgba(0,0,0,.11));
    }
    [data-card="ticket"] .card::after,
    [data-card="ticket"] .event-card::after {
      content: "";
      position: absolute;
      inset: 14px;
      border: 1.5px solid var(--line);
      pointer-events: none;
    }
    [data-card="ribbon-top"] .card,
    [data-card="ribbon-top"] .event-card {
      background: var(--surface);
      border: 1px solid var(--line);
      border-top: 8px solid var(--accent);
      border-radius: 6px 6px 16px 16px;
      padding-top: 38px;
      box-shadow: 0 14px 36px rgba(0, 0, 0, .09);
    }
    [data-card="ribbon-top"] .card::before,
    [data-card="ribbon-top"] .event-card::before {
      content: "◆";
      position: absolute;
      top: 10px;
      left: 50%;
      transform: translateX(-50%);
      font-size: 11px;
      color: var(--accent);
      opacity: .75;
    }
    [data-card="frosted"] .card,
    [data-card="frosted"] .event-card {
      background: rgba(var(--surface-rgb), .78);
      border: 1px solid var(--line);
      box-shadow: 0 12px 30px rgba(0, 0, 0, .14);
    }
    [data-card="minimal"] .card,
    [data-card="minimal"] .event-card {
      background: transparent;
      border: 0;
      border-top: 1px solid var(--line);
      border-radius: 0;
      padding: 34px 10px;
      box-shadow: none;
    }

    .card h2, .event-card h3 {
      font-family: var(--name-font);
      font-weight: 400;
      font-size: clamp(2rem, 7vw, 2.8rem);
      margin: 0;
      line-height: 1.15;
      text-wrap: balance;
    }
    .card p, .event-card p { margin: 0; color: var(--muted); }
    .big { color: var(--ink) !important; font-family: 'Cormorant Garamond', Georgia, serif; font-style: italic; font-size: 1.34rem; line-height: 1.55; }
    .msg { white-space: pre-line; max-width: 42ch; }

    /* ========== 6 DISTINCT THEMED CALENDAR DESIGNS ========== */
    .cal-mount { width: 100%; display: grid; justify-items: center; }
    .cal-box {
      width: 100%;
      max-width: 380px;
      min-width: 0;
      border: 1px solid var(--line);
      border-radius: 14px;
      padding: 18px 12px 16px;
      background: rgba(var(--accent-rgb), .05);
      display: grid;
      gap: 10px;
    }
    .cal-box.ring-grid .cal-days { gap: 4px; }
    .cal-box.ring-grid .cal-day { border-radius: 6px; border: 1px solid rgba(var(--accent-rgb), .08); }

    /* Calendar Style 3: Editorial Typographic Split */
    .cal-split {
      width: 100%; max-width: 380px; padding: 14px 8px;
      display: grid; grid-template-columns: minmax(0,1fr) auto minmax(0,1fr); align-items: center; gap: 14px;
    }
    .cal-split-side {
      padding: 10px 4px; border-top: 1px solid var(--accent); border-bottom: 1px solid var(--accent);
      font-size: .78rem; letter-spacing: .2em; text-transform: uppercase; font-weight: 600; color: var(--ink);
    }
    .cal-split-num {
      font-family: 'Cormorant Garamond', Georgia, serif; font-size: clamp(3.4rem, 13vw, 4.8rem);
      font-weight: 600; line-height: .9; color: var(--accent); padding: 0 6px;
    }

    /* Calendar Style 4: Tear-Off Flip Calendar Card */
    .cal-flip {
      width: min(230px, 86%); border-radius: 16px; border: 1.5px solid var(--line);
      background: var(--surface); box-shadow: 0 14px 32px rgba(0,0,0,.12);
      overflow: hidden; position: relative; margin-top: 10px;
    }
    .cal-flip-top {
      background: var(--accent); color: var(--on-accent); padding: 16px 12px 12px;
      font-size: .78rem; letter-spacing: .22em; text-transform: uppercase; font-weight: 700;
      position: relative;
    }
    .cal-flip-rings {
      display: flex; justify-content: space-evenly; padding: 0 36px; position: absolute; top: 5px; left: 0; right: 0;
    }
    .cal-flip-rings i { width: 10px; height: 10px; border-radius: 50%; background: var(--surface); border: 2px solid rgba(0,0,0,.18); }
    .cal-flip-body { padding: 18px 14px 20px; display: grid; gap: 4px; }
    .cal-flip-num { font-family: 'Cormorant Garamond', Georgia, serif; font-size: 4.4rem; font-weight: 600; line-height: .92; color: var(--ink); }
    .cal-flip-wk { font-size: .76rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent); font-weight: 600; }

    /* Calendar Style 5: Cathedral Arch Date Plaque */
    .cal-arch {
      width: min(240px, 88%); padding: 34px 20px 24px;
      border-radius: 140px 140px 14px 14px; border: 1.5px solid var(--accent);
      background: rgba(var(--accent-rgb), .06); position: relative; display: grid; gap: 6px; justify-items: center;
    }
    .cal-arch::after { content: ""; position: absolute; inset: 6px; border: 1px solid var(--line-soft); border-radius: 132px 132px 10px 10px; pointer-events: none; }
    .cal-arch-month { font-family: var(--name-font); font-size: 2rem; line-height: 1; color: var(--ink); }
    .cal-arch-day { font-family: 'Cormorant Garamond', Georgia, serif; font-size: 4.2rem; font-weight: 600; line-height: .95; color: var(--accent); }
    .cal-arch-yr { font-size: .78rem; letter-spacing: .24em; text-transform: uppercase; color: var(--ink); font-weight: 600; }

    /* Calendar Style 6: Heraldic Ribbon Banner */
    .cal-ribbon-wrap { width: min(300px, 94%); display: grid; justify-items: center; gap: 12px; padding: 6px 0; }
    .cal-ribbon-bar {
      position: relative; background: var(--accent); color: var(--on-accent);
      padding: 8px 34px; font-size: .82rem; letter-spacing: .22em; text-transform: uppercase; font-weight: 700;
      clip-path: polygon(0 0, 100% 0, 94% 50%, 100% 100%, 0 100%, 6% 50%);
    }
    .cal-ribbon-medallion {
      width: 112px; height: 112px; border-radius: 50%; border: 2px double var(--accent);
      background: rgba(var(--accent-rgb), .08); display: grid; place-items: center; align-content: center;
    }
    .cal-ribbon-medallion b { font-family: 'Cormorant Garamond', Georgia, serif; font-size: 3.2rem; line-height: .95; color: var(--ink); }
    .cal-ribbon-medallion span { font-size: .68rem; letter-spacing: .18em; text-transform: uppercase; color: var(--accent); font-weight: 700; }
    .cal-header {
      display: flex;
      align-items: baseline;
      justify-content: center;
      flex-wrap: wrap;
      gap: 8px;
      padding-bottom: 10px;
      border-bottom: 1px solid var(--line-soft);
    }
    .cal-month {
      font-family: var(--name-font);
      font-size: clamp(1.8rem, 7vw, 2.2rem);
      line-height: 1;
      color: var(--ink);
    }
    .cal-year {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 1.12rem;
      letter-spacing: .16em;
      color: var(--accent);
      font-weight: 600;
    }
    .cal-weekdays, .cal-days {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      gap: 3px;
      width: 100%;
      align-items: center;
      justify-items: center;
    }
    .cal-weekdays span {
      font-size: clamp(.56rem, 2.2vw, .66rem);
      letter-spacing: .1em;
      text-transform: uppercase;
      color: var(--accent);
      font-weight: 600;
      padding-bottom: 4px;
    }
    .cal-day {
      position: relative;
      width: 100%;
      max-width: 38px;
      aspect-ratio: 1 / 1;
      display: grid;
      place-items: center;
      font-size: clamp(.8rem, 3.2vw, .92rem);
      font-variant-numeric: tabular-nums;
      color: var(--ink);
      opacity: .78;
    }
    .cal-day.empty { visibility: hidden; }
    .cal-day.is-wedding {
      opacity: 1;
      font-weight: 700;
      color: var(--accent);
    }
    .cal-day .cal-mark {
      position: absolute;
      inset: -3px;
      width: calc(100% + 6px);
      height: calc(100% + 6px);
      color: var(--accent);
      pointer-events: none;
    }
    .cal-day.is-wedding.mark-wax {
      background: var(--accent);
      color: var(--on-accent);
      border-radius: 50%;
      box-shadow: 0 4px 14px rgba(var(--accent-rgb), .38);
    }
    .cal-time-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 10px;
      font-size: .9rem;
      color: var(--ink);
      font-weight: 500;
    }
    .cal-link {
      color: var(--accent);
      font-size: .78rem;
      letter-spacing: .12em;
      text-transform: uppercase;
      font-weight: 600;
      text-decoration: none;
      border-bottom: 1px solid var(--line);
      padding-bottom: 1px;
    }
    .cal-link:hover { border-bottom-color: var(--accent); }

    /* Confirm Attendance CTA directly below Calendar Box */
    .rsvp-cta-wrap {
      display: grid;
      justify-items: center;
      gap: 10px;
      margin-top: 6px;
      width: 100%;
    }
    .rsvp-status-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 18px;
      border-radius: 999px;
      background: rgba(var(--accent-rgb), .12);
      border: 1px solid var(--line);
      color: var(--ink);
      font-size: .88rem;
      font-weight: 500;
    }

    /* Countdown */
    .count {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 8px;
      width: 100%;
      max-width: 410px;
      margin-top: 4px;
    }
    .count div {
      min-width: 0;
      display: grid;
      gap: 2px;
      padding: 12px 4px;
      border: 1px solid var(--line-soft);
      border-radius: 10px;
      background: rgba(var(--accent-rgb), .06);
    }
    .count b {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: clamp(1.55rem, 6.5vw, 2.6rem);
      font-weight: 600;
      line-height: 1.05;
      font-variant-numeric: tabular-nums;
      color: var(--ink);
    }
    .count span {
      font-size: clamp(.54rem, 2.1vw, .65rem);
      letter-spacing: .12em;
      text-transform: uppercase;
      color: var(--accent);
      font-weight: 600;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Multi-Event Cards & Interactive Location Map Window */
    .events-grid { display: grid; gap: 22px; width: 100%; }
    .event-icon {
      width: 42px;
      height: 42px;
      border-radius: 50%;
      border: 1px solid var(--line);
      display: grid;
      place-items: center;
      color: var(--accent);
      background: rgba(var(--accent-rgb), .08);
    }
    .event-meta { font-size: .96rem; color: var(--ink) !important; font-weight: 500; }
    .event-sub { color: var(--muted); font-size: .9rem; }
    .dress-pill {
      display: inline-block;
      padding: 4px 14px;
      border-radius: 999px;
      border: 1px solid var(--line);
      background: rgba(var(--accent-rgb), .08);
      font-size: .74rem;
      color: var(--accent);
      letter-spacing: .08em;
      text-transform: uppercase;
      font-weight: 600;
    }
    .map-window {
      width: 100%;
      height: 220px;
      margin-top: 4px;
      border-radius: 12px;
      overflow: hidden;
      border: 1px solid var(--line);
      background: rgba(var(--accent-rgb), .07);
      box-shadow: inset 0 2px 8px rgba(0, 0, 0, .08);
      position: relative;
    }
    .map-window iframe {
      width: 100%;
      height: 100%;
      border: 0;
      display: block;
    }
    .row { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-top: 6px; }

    /* Program Timeline */
    .prog {
      list-style: none;
      margin: 6px 0 0;
      padding: 0;
      display: grid;
      gap: 12px;
      width: 100%;
      max-width: 430px;
      text-align: start;
    }
    .prog li {
      display: grid;
      grid-template-columns: minmax(4.8em, auto) minmax(0, 1fr);
      gap: 8px 14px;
      align-items: baseline;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--line-soft);
      overflow-wrap: anywhere;
    }
    .prog li:last-child { border-bottom: 0; padding-bottom: 0; }
    .prog time { color: var(--accent); font-variant-numeric: tabular-nums; font-weight: 600; font-size: .9rem; }
    .prog span { color: var(--ink); }

    /* Forms (Modal RSVP & Wishes) */
    .form {
      width: 100%;
      max-width: 440px;
      display: grid;
      gap: 13px;
      text-align: start;
      margin-top: 6px;
    }
    .f-group { display: grid; gap: 5px; }
    .f-group label {
      font-size: .72rem;
      letter-spacing: .14em;
      text-transform: uppercase;
      color: var(--accent);
      font-weight: 600;
    }
    .f-input, .f-select, .f-textarea {
      width: 100%;
      padding: 11px 14px;
      border: 1px solid var(--line);
      border-radius: 10px;
      background: rgba(var(--ink-rgb), .04);
      color: var(--ink);
      font-size: 15.5px;
      transition: border-color .2s ease;
    }
    .f-input:focus, .f-select:focus, .f-textarea:focus { border-color: var(--accent); outline: none; }
    .f-select option { background: #1e242c; color: #fff; }
    .f-textarea { min-height: 84px; resize: vertical; }
    .f-input::placeholder, .f-textarea::placeholder { color: var(--muted); opacity: .7; }
    .att-toggle { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .att-opt {
      padding: 11px 12px;
      border: 1px solid var(--line);
      border-radius: 10px;
      background: transparent;
      color: var(--ink);
      cursor: pointer;
      text-align: center;
      font-size: .88rem;
      font-weight: 500;
      transition: background .2s ease, color .2s ease;
    }
    .att-opt.active {
      background: var(--accent);
      color: var(--on-accent);
      border-color: var(--accent);
      font-weight: 600;
    }
    .seat-hint { font-size: .8rem; color: var(--muted); }

    /* Themed RSVP Modal (60fps GPU fade & scale) */
    .rsvp-modal-bg {
      position: fixed;
      inset: 0;
      z-index: 50;
      background: rgba(10, 14, 22, .62);
      display: grid;
      place-items: center;
      padding: 18px;
      opacity: 0;
      pointer-events: none;
      transition: opacity .28s var(--ease-out);
    }
    .rsvp-modal-bg.open { opacity: 1; pointer-events: auto; }
    .rsvp-modal {
      position: relative;
      width: min(460px, 100%);
      max-height: 90vh;
      overflow-y: auto;
      background: var(--surface);
      color: var(--ink);
      border: 1px solid var(--line);
      border-radius: 16px;
      padding: 30px 24px 26px;
      box-shadow: 0 28px 70px rgba(0, 0, 0, .38);
      text-align: center;
      display: grid;
      gap: 10px;
      justify-items: center;
      transform: translate3d(0, 18px, 0) scale(.96);
      transition: transform .32s var(--ease-out);
      will-change: transform;
    }
    .rsvp-modal-bg.open .rsvp-modal { transform: translate3d(0, 0, 0) scale(1); }
    .rsvp-close {
      position: absolute;
      top: 12px;
      right: 12px;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 1px solid var(--line-soft);
      background: transparent;
      color: var(--ink);
      cursor: pointer;
      display: grid;
      place-items: center;
    }
    [dir="rtl"] .rsvp-close { right: auto; left: 12px; }

    /* Wishes Wall */
    .wishes-list {
      width: 100%;
      display: grid;
      gap: 12px;
      margin-top: 12px;
      text-align: start;
      max-height: 420px;
      overflow-y: auto;
      padding-right: 4px;
    }
    .wish-item {
      padding: 15px 18px;
      border: 1px solid var(--line-soft);
      border-left: 3px solid var(--accent);
      border-radius: 10px;
      background: rgba(var(--accent-rgb), .05);
      display: grid;
      gap: 4px;
    }
    [dir="rtl"] .wish-item { border-left: 1px solid var(--line-soft); border-right: 3px solid var(--accent); }
    .wish-item strong {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 1.22rem;
      color: var(--accent);
      font-weight: 600;
    }
    .wish-item p { margin: 0; color: var(--ink); white-space: pre-line; font-size: .93rem; }

    .sel { user-select: all; -webkit-user-select: all; color: var(--ink); font-size: .95rem; }
    .closing {
      text-align: center;
      font-family: var(--name-font);
      font-size: clamp(1.9rem, 6vw, 2.5rem);
      margin: 6px 0 0;
      color: var(--accent);
      text-wrap: balance;
    }

    /* Floating Music Button */
    .music {
      position: fixed;
      z-index: 20;
      left: calc(16px + env(safe-area-inset-left, 0px));
      bottom: calc(16px + env(safe-area-inset-bottom, 0px));
      width: 48px;
      height: 48px;
      border-radius: 50%;
      border: 0;
      cursor: pointer;
      display: grid;
      place-items: center;
      background: var(--accent);
      color: var(--on-accent);
      box-shadow: 0 6px 20px rgba(0, 0, 0, .28);
      transition: transform .2s var(--ease-out);
    }
    .music:hover { transform: scale(1.07); }

    .toast {
      position: fixed;
      z-index: 70;
      left: 50%;
      bottom: calc(22px + env(safe-area-inset-bottom, 0px));
      transform: translate3d(-50%, 16px, 0);
      background: #1c2430;
      color: #fff;
      padding: 10px 18px;
      border-radius: 999px;
      font-size: 13.5px;
      opacity: 0;
      pointer-events: none;
      transition: opacity .25s ease, transform .25s var(--ease-out);
      max-width: calc(100% - 32px);
      text-align: center;
    }
    .toast.show { opacity: 1; transform: translate3d(-50%, 0, 0); }

    @media (max-width: 480px) {
      .frame { inset: 6px; }
      .corner { width: 50px; height: 50px; opacity: .55; }
      .corner.tl { top: 10px; left: 10px; }
      .corner.tr { top: 10px; right: 10px; }
      .corner.bl { bottom: 10px; left: 10px; }
      .corner.br { bottom: 10px; right: 10px; }
      .main { padding-block: 42px 96px; gap: 20px; }
      .card, .event-card { padding: 26px 16px; }
      [data-card="arch"] .card, [data-card="arch"] .event-card { padding: 48px 16px 26px; }
      .cal-box { padding: 14px 8px 12px; }
      .att-opt { padding: 10px 8px; font-size: .82rem; line-height: 1.3; }
      .btn { padding: 10px 18px; max-width: 100%; }
      .btn.lg { padding: 12px 22px; }
    }

    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; }
      .reveal { opacity: 1 !important; transform: none !important; }
    }
  </style>
</head>
<body>
<div id="app" data-card="editorial" data-orn="botanical" data-anim="gentle-rise" data-env="floral-liner" data-photo="arch">
  <div class="stage" id="stage"></div>
  <div class="motes" id="motes" aria-hidden="true"></div>
  <div class="frame" aria-hidden="true"></div>

  <div class="corner tl" id="ornTL" aria-hidden="true"></div>
  <div class="corner tr" id="ornTR" aria-hidden="true"></div>
  <div class="corner bl" id="ornBL" aria-hidden="true"></div>
  <div class="corner br" id="ornBR" aria-hidden="true"></div>

  <!-- ========== FULL-SCREEN EDGE-TO-EDGE 3D ENVELOPE COVER ========== -->
  <section class="cover" id="cover" aria-label="Invitation envelope">
    <div class="env-scene">
      <div class="env-box" id="envBox" role="button" tabindex="0" aria-label="Open wedding envelope">
        <!-- 1. Back wall + decorative inner liner -->
        <div class="env-back">
          <div class="env-liner" id="envLiner"></div>
        </div>

        <!-- 2. Luxury stationery card tucked inside -->
        <div class="env-letter" aria-hidden="true">
          <span class="eyebrow" style="font-size:.66rem;" id="letterIntro"></span>
          <div class="env-letter-names"><span class="o-groom"></span> &amp; <span class="o-bride"></span></div>
          <div class="env-letter-date" id="letterDate"></div>
        </div>

        <!-- 3. Full-viewport front folded paper pocket -->
        <div class="env-pocket" id="envPocket" aria-hidden="true"></div>

        <!-- 4. Full-width top hinged 3D flap -->
        <div class="env-flap-3d" aria-hidden="true">
          <div class="env-flap-face env-flap-front" id="envFlapFront"></div>
          <div class="env-flap-face env-flap-back" id="envFlapBack"></div>
        </div>

        <!-- 5. Upper envelope guest greeting & cameo (also holds Couple Names on mobile portrait) -->
        <div class="env-top-ui" id="envTopUi">
          <div class="cover-avatar-wrap" id="coverAvatarWrap" hidden>
            <img class="cover-avatar" id="coverAvatar" alt="The couple">
          </div>
          <div class="guest-pill" id="coverGuest" hidden><span id="coverDear"></span> <strong id="coverGuestName"></strong></div>
          <p class="eyebrow" id="c-intro"></p>
        </div>

        <!-- 6. Sculpted 3D Wax Seal at the center of the screen -->
        <div class="wax-wrap">
          <div class="wax-halo" aria-hidden="true"></div>
          <button class="wax-seal" id="waxBtn" type="button" aria-label="Break wax seal and open invitation">
            <span class="wax-bg" id="waxSvg"></span>
            <span class="wax-mono" id="monogram">O &amp; L</span>
          </button>
        </div>

        <!-- 7. Lower envelope couple names (desktop) & open prompt -->
        <div class="env-bottom-ui" id="envBottomUi">
          <div id="coverNamesBlock" class="cover-names-block">
            <h1 class="cover-names-sub" id="coverNames"><span class="o-groom"></span> &amp; <span class="o-bride"></span></h1>
            <div class="cover-couple" id="coverCouple" hidden>
              <div class="cover-person">
                <p class="parent-row cover-parent-row" id="coverFirstParent" hidden></p>
                <span class="cover-name-line o-groom"></span>
              </div>
              <span class="cover-amp" aria-hidden="true">&amp;</span>
              <div class="cover-person">
                <p class="parent-row cover-parent-row" id="coverSecondParent" hidden></p>
                <span class="cover-name-line o-bride"></span>
              </div>
            </div>
          </div>
          <p class="invite-line" id="c-invite" style="margin:0;"></p>
          <button class="cover-tap-btn" id="openBtn" type="button"></button>
        </div>
      </div>
    </div>
  </section>

  <!-- ========== MAIN INVITATION ========== -->
  <main class="main" id="main" hidden>
    <header class="hero reveal">
      <div class="guest-pill" id="mainGuest" hidden><span id="mainDear"></span> <strong id="mainGuestName"></strong></div>
      <div class="photo-wrap" id="photoWrap" hidden>
        <div class="photo-inner">
          <img class="photo" id="photo" alt="The couple">
        </div>
        <p class="photo-cap" id="photoCap" hidden></p>
      </div>
      <p class="eyebrow" id="m-intro"></p>
      <div class="hero-couple" id="heroCouple">
        <div class="hero-person">
          <p class="parent-row" id="heroFirstParent" hidden></p>
          <h2 class="hero-name o-groom"></h2>
        </div>
        <span class="hero-amp" aria-hidden="true">&amp;</span>
        <div class="hero-person">
          <p class="parent-row" id="heroSecondParent" hidden></p>
          <h2 class="hero-name o-bride"></h2>
        </div>
      </div>
      <p class="invite-line" id="m-invite" style="margin:0"></p>
      <div class="divider" id="heroDivider" aria-hidden="true"></div>
    </header>

    <section class="card reveal" id="msgCard">
      <p class="msg big" id="message"></p>
    </section>

    <section class="card reveal" id="countCard">
      <p class="eyebrow" id="l-count"></p>
      <div class="count" id="countGrid">
        <div><b id="cd">0</b><span id="lblDays">Days</span></div>
        <div><b id="ch">0</b><span id="lblHours">Hours</span></div>
        <div><b id="cm">0</b><span id="lblMins">Minutes</span></div>
        <div><b id="cs">0</b><span id="lblSecs">Seconds</span></div>
      </div>
      <p id="countDone" hidden></p>
    </section>

    <!-- Themed Calendar Box + Confirm Your Attendance CTA -->
    <section class="card reveal" id="dateCard">
      <p class="eyebrow" id="l-saveDate">Save the Date</p>
      <div class="cal-mount" id="calMount"></div>
      <div class="cal-time-row">
        <span id="calTimeText"></span>
        <a class="cal-link" id="mainCalLink" target="_blank" rel="noopener noreferrer">Add to Calendar</a>
      </div>

      <!-- Clean "Confirm Your Attendance" Button right below the calendar -->
      <div class="rsvp-cta-wrap" id="rsvpCtaWrap">
        <div class="rsvp-status-pill" id="rsvpStatusPill" hidden>
          <span id="rsvpStatusText"></span>
        </div>
        <button class="btn solid lg" id="openRsvpModalBtn" type="button">Confirm Your Attendance</button>
        <p id="rsvpByNote" style="font-size:.82rem;"></p>
      </div>
    </section>

    <!-- Multi-Event Cards with Embedded Location Map Windows -->
    <section class="events-grid" id="eventsSection" aria-label="Wedding venues and locations"></section>

    <section class="card reveal" id="progCard">
      <p class="eyebrow" id="l-prog"></p>
      <ul class="prog" id="prog"></ul>
    </section>

    <!-- Optional WhatsApp Contact Card -->
    <section class="card reveal" id="waCard" hidden>
      <p class="eyebrow" id="l-rsvp"></p>
      <p id="rsvpName" style="color:var(--ink);font-weight:500;"></p>
      <p class="sel" id="rsvpPhone"></p>
      <div class="row">
        <a class="btn solid" id="waBtn" target="_blank" rel="noopener noreferrer"></a>
        <button class="btn" id="copyPhone" type="button">Copy number</button>
      </div>
    </section>

    <!-- Guest Wishes Wall -->
    <section class="card reveal" id="wishesCard">
      <p class="eyebrow" id="l-wishes"></p>
      <p id="l-wishesSub"></p>
      <form class="form" id="wishForm">
        <div class="f-group">
          <label for="w-name" id="lblWishName">Your Name</label>
          <input class="f-input" id="w-name" required maxlength="100" placeholder="Your name">
        </div>
        <div class="f-group">
          <label for="w-msg" id="lblWishMsg">Your Wish</label>
          <textarea class="f-textarea" id="w-msg" required maxlength="800" placeholder="Write your blessing or congratulations..."></textarea>
        </div>
        <button class="btn solid" type="submit" id="wishSubmit">Send Wish</button>
      </form>
      <p class="rsvp-status-pill" id="wishSentNote" hidden></p>
    </section>

    <p class="closing reveal" id="closing"></p>
  </main>

  <!-- Themed RSVP Modal (opened by "Confirm Your Attendance") -->
  <div class="rsvp-modal-bg" id="rsvpModal" role="dialog" aria-modal="true" aria-labelledby="rsvpModalHeading">
    <div class="rsvp-modal">
      <button type="button" class="rsvp-close" id="closeRsvpModal" aria-label="Close">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
      </button>
      <p class="eyebrow" id="rsvpModalEyebrow">Attendance</p>
      <h2 id="rsvpModalHeading" style="font-family:var(--name-font);font-size:2.2rem;margin:0;line-height:1.1;">Confirm Your Attendance</h2>
      <p id="rsvpModalSub" style="margin:0;color:var(--muted);font-size:.9rem;"></p>
      <form class="form" id="rsvpForm">
        <div class="f-group">
          <label for="r-name" id="lblRsvpName">Your Name</label>
          <input class="f-input" id="r-name" required maxlength="120" placeholder="Full name">
        </div>
        <div class="f-group">
          <label id="lblAttending">Will you attend?</label>
          <div class="att-toggle">
            <button type="button" class="att-opt active" data-att="1" id="attYes">Joyfully Accepts</button>
            <button type="button" class="att-opt" data-att="0" id="attNo">Regretfully Declines</button>
          </div>
        </div>
        <div class="f-group" id="seatGroup">
          <label for="r-count" id="lblGuests">Number of Guests</label>
          <select class="f-select" id="r-count"></select>
          <span class="seat-hint" id="seatHint" hidden></span>
        </div>
        <div class="f-group">
          <label for="r-note" id="lblNote">Message or Note (Optional)</label>
          <textarea class="f-textarea" id="r-note" maxlength="500" placeholder="Any dietary notes or message..."></textarea>
        </div>
        <button class="btn solid lg" type="submit" id="rsvpSubmit" style="width:100%;">Confirm Attendance</button>
      </form>
    </div>
  </div>
</div>

<button class="music" id="musicBtn" type="button" aria-label="Play music" hidden></button>
<audio id="bgm" loop preload="none"></audio>
<div class="toast" id="toast" role="status" aria-live="polite"></div>

<script>
(function () {
  var BOOT = ${payload};
  var W = BOOT.wedding;
  var GUEST = BOOT.guest;
  var PREVIEW = !!BOOT.previewMode;

  var FONT_FALLBACK = {
    'Alex Brush': 'cursive', 'Pinyon Script': 'cursive', 'Great Vibes': 'cursive', 'Allura': 'cursive',
    'Cormorant Garamond': 'Georgia,serif', 'Cinzel': 'Georgia,serif', 'Playfair Display': 'Georgia,serif',
    'Bodoni Moda': 'Georgia,serif', 'Italiana': 'Georgia,serif',
    'Amiri': 'Georgia,serif', 'Aref Ruqaa': 'serif', 'Reem Kufi': 'sans-serif',
    'Montserrat': 'system-ui,sans-serif', 'Jost': 'system-ui,sans-serif', 'Lora': 'Georgia,serif',
    'EB Garamond': 'Georgia,serif', 'Plus Jakarta Sans': 'system-ui,sans-serif',
    'Cairo': 'system-ui,sans-serif', 'Tajawal': 'system-ui,sans-serif'
  };
  var NAME_SCALES = {
    compact: 'clamp(2.2rem, 8.5vw, 3.6rem)',
    classic: 'clamp(2.8rem, 11vw, 4.8rem)',
    grand: 'clamp(3.3rem, 13vw, 5.8rem)'
  };

  // 6 Distinct Ornate SVG Sets
  var SVG_BOTANICAL = '<svg viewBox="0 0 84 84" fill="none" stroke="currentColor" stroke-width="1.15"><path d="M4 76 C 5 32, 32 5, 76 4" opacity=".65"/><path d="M16 46 C 21 28, 32 19, 50 14" opacity=".5"/><path d="M13 28 C 22 24, 27 17, 27 8 C 18 10, 12 19, 13 28 Z" fill="currentColor" opacity=".24"/><path d="M31 15 C 40 15, 46 10, 49 4 C 40 4, 33 8, 31 15 Z" fill="currentColor" opacity=".24"/><path d="M8 49 C 15 47, 19 40, 19 31 C 12 34, 8 41, 8 49 Z" fill="currentColor" opacity=".24"/><circle cx="13" cy="13" r="2.2" fill="currentColor"/></svg>';
  var SVG_ARTDECO = '<svg viewBox="0 0 84 84" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M4 78 V4 H78" opacity=".8"/><path d="M12 64 V12 H64" opacity=".5"/><path d="M20 48 V20 H48" opacity=".35"/><path d="M4 28 L28 4 M12 36 L36 12" opacity=".6"/><polygon points="22,22 29,15 36,22 29,29" fill="currentColor" opacity=".3"/></svg>';
  var SVG_WREATH = '<svg viewBox="0 0 84 84" fill="none" stroke="currentColor" stroke-width="1.1"><path d="M6 74 Q 10 24 74 6" opacity=".6"/><circle cx="24" cy="24" r="9" fill="currentColor" opacity=".14"/><circle cx="24" cy="24" r="5" opacity=".7"/><circle cx="24" cy="24" r="2" fill="currentColor"/><circle cx="44" cy="13" r="5.5" fill="currentColor" opacity=".14"/><circle cx="44" cy="13" r="2.5" opacity=".7"/><circle cx="13" cy="44" r="5.5" fill="currentColor" opacity=".14"/><circle cx="13" cy="44" r="2.5" opacity=".7"/></svg>';
  var SVG_ARABESQUE = '<svg viewBox="0 0 84 84" fill="none" stroke="currentColor" stroke-width="1.15"><path d="M4 76 V18 Q18 18 18 4 H76" opacity=".8"/><path d="M12 68 V24 Q24 24 24 12 H68" opacity=".45"/><polygon points="26,26 30,16 34,26 44,30 34,34 30,44 26,34 16,30" fill="currentColor" opacity=".28"/><circle cx="30" cy="30" r="3" fill="currentColor"/><path d="M44 12 L52 4 L60 12 L52 20 Z M12 44 L20 52 L12 60 L4 52 Z" opacity=".45"/></svg>';
  var SVG_CELESTIAL = '<svg viewBox="0 0 84 84" fill="none" stroke="currentColor" stroke-width="1.1"><path d="M26 12 A 14 14 0 1 0 38 34 A 11 11 0 1 1 26 12 Z" fill="currentColor" opacity=".38"/><path d="M52 14 L54 20 L60 22 L54 24 L52 30 L50 24 L44 22 L50 20 Z" fill="currentColor" opacity=".75"/><path d="M18 52 L19.5 56 L23.5 57.5 L19.5 59 L18 63 L16.5 59 L12.5 57.5 L16.5 56 Z" fill="currentColor" opacity=".6"/><circle cx="38" cy="44" r="1.6" fill="currentColor"/><circle cx="64" cy="12" r="1.3" fill="currentColor"/><path d="M8 72 Q 16 40 70 8" stroke-dasharray="2 5" opacity=".45"/></svg>';

  var DIV_BOTANICAL = '<svg viewBox="0 0 160 26" fill="none" stroke="currentColor" stroke-width="1.15"><line x1="2" y1="13" x2="58" y2="13" opacity=".45"/><path d="M62 13 C68 7, 74 7, 80 13 C74 19, 68 19, 62 13 Z" fill="currentColor" opacity=".25"/><path d="M98 13 C92 7, 86 7, 80 13 C86 19, 92 19, 98 13 Z" fill="currentColor" opacity=".25"/><circle cx="80" cy="13" r="2.5" fill="currentColor"/><line x1="102" y1="13" x2="158" y2="13" opacity=".45"/></svg>';
  var DIV_ARTDECO = '<svg viewBox="0 0 160 26" fill="none" stroke="currentColor" stroke-width="1.25"><line x1="2" y1="13" x2="56" y2="13" opacity=".55"/><polygon points="80,3 92,13 80,23 68,13" fill="currentColor" opacity=".22"/><polygon points="80,7 87,13 80,19 73,13" fill="currentColor" opacity=".65"/><line x1="104" y1="13" x2="158" y2="13" opacity=".55"/></svg>';
  var DIV_ARABESQUE = '<svg viewBox="0 0 160 26" fill="none" stroke="currentColor" stroke-width="1.15"><line x1="4" y1="13" x2="56" y2="13" opacity=".5"/><polygon points="80,3 83,10 90,13 83,16 80,23 77,16 70,13 77,10" fill="currentColor" opacity=".45"/><path d="M56 13 L64 7 L70 13 L64 19 Z M90 13 L96 7 L104 13 L96 19 Z" opacity=".5"/><line x1="104" y1="13" x2="156" y2="13" opacity=".5"/></svg>';
  var DIV_CELESTIAL = '<svg viewBox="0 0 160 26" fill="none" stroke="currentColor" stroke-width="1.1"><line x1="10" y1="13" x2="58" y2="13" stroke-dasharray="2 3" opacity=".5"/><path d="M80 4 L82 11 L89 13 L82 15 L80 22 L78 15 L71 13 L78 11 Z" fill="currentColor" opacity=".8"/><circle cx="64" cy="13" r="2" fill="currentColor" opacity=".5"/><circle cx="96" cy="13" r="2" fill="currentColor" opacity=".5"/><line x1="102" y1="13" x2="150" y2="13" stroke-dasharray="2 3" opacity=".5"/></svg>';
  var DIV_MINIMAL = '<svg viewBox="0 0 160 26" fill="none" stroke="currentColor" stroke-width="1"><line x1="24" y1="13" x2="72" y2="13" opacity=".4"/><circle cx="80" cy="13" r="2" fill="currentColor" opacity=".7"/><line x1="88" y1="13" x2="136" y2="13" opacity=".4"/></svg>';

  var $ = function (s) { return document.querySelector(s); };
  var tt = null;
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('show'); }, 3000);
  }
  function safeHex(val, fallback) {
    return (typeof val === 'string' && /^#[0-9a-f]{6}$/i.test(val.trim())) ? val.trim().toLowerCase() : fallback;
  }
  function safeFont(val, fallback) {
    return (typeof val === 'string' && Object.prototype.hasOwnProperty.call(FONT_FALLBACK, val)) ? val : fallback;
  }
  function safeMediaUrl(val) {
    if (typeof val !== 'string') return '';
    var s = val.trim();
    if (!s || /[\\s"'<>()\\\\]/.test(s)) return '';
    if (/^\\/media\\/[a-zA-Z0-9._-]+$/.test(s)) return s;
    try {
      var u = new URL(s);
      if (u.protocol === 'https:' || u.protocol === 'http:') return s;
    } catch (e) {}
    return '';
  }
  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function rgb(hex) {
    var m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || '');
    return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [157, 123, 72];
  }
  function lum(hex) { var c = rgb(hex); return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255; }
  function shiftHex(hex, delta) {
    var c = rgb(hex).map(function (v) { return Math.max(0, Math.min(255, v + delta)); });
    return '#' + c.map(function (v) { return (v < 16 ? '0' : '') + v.toString(16); }).join('');
  }
  function parseDateTime(dateStr, timeStr) {
    var m = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(dateStr || '');
    if (!m) return null;
    var t = /^(\\d{2}):(\\d{2})/.exec(timeStr || '') || [null, '18', '00'];
    return new Date(+m[1], +m[2] - 1, +m[3], +t[1], +t[2]);
  }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function calFmt(d) { return d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + 'T' + p2(d.getHours()) + p2(d.getMinutes()) + '00'; }
  function setText(sel, v) { document.querySelectorAll(sel).forEach(function (e) { e.textContent = v || ''; }); }
  function initials(a, b) {
    return ((a || 'A').trim().charAt(0) + ' & ' + (b || 'B').trim().charAt(0)).toUpperCase();
  }

  // Build Google Maps free zero-API-key embed URL with guaranteed Red Pin marker
  function buildMapEmbedUrl(ev) {
    var query = '';
    if (ev.mapsUrl) {
      // Exact Google Maps pin coordinates (!3dLAT!4dLNG) take priority over camera center (@LAT,LNG)
      var pin = /!3d(-?\\d+\\.\\d+)!4d(-?\\d+\\.\\d+)/.exec(ev.mapsUrl);
      if (pin) {
        query = 'loc:' + pin[1] + ',' + pin[2];
      } else {
        var coord = /@(-?\\d+\\.\\d+),(-?\\d+\\.\\d+)/.exec(ev.mapsUrl);
        if (coord) {
          query = 'loc:' + coord[1] + ',' + coord[2];
        } else {
          var qParam = /[?&]q=([^&]+)/.exec(ev.mapsUrl);
          if (qParam) {
            try { query = decodeURIComponent(qParam[1].replace(/\\+/g, ' ')); } catch (e) {}
          }
        }
      }
    }
    if (!query) query = ((ev.venue || '') + (ev.venue && ev.address ? ', ' : '') + (ev.address || '')).trim();
    if (!query) return '';
    return 'https://maps.google.com/maps?q=' + encodeURIComponent(query) + '&hl=' + (W.config.rtl ? 'ar' : 'en') + '&z=15&ie=UTF8&iwloc=A&output=embed';
  }

  // Build 14 lightweight GPU motes once
  (function initMotes() {
    var box = $('#motes');
    for (var i = 0; i < 14; i++) {
      var sp = document.createElement('span');
      sp.className = 'mote';
      sp.style.setProperty('--x', ((i * 7.3 + 4) % 94) + '%');
      sp.style.setProperty('--sz', (4 + (i % 4) * 2) + 'px');
      sp.style.setProperty('--dur', (10 + (i % 6) * 2.4) + 's');
      sp.style.setProperty('--del', (-i * 1.3) + 's');
      sp.style.setProperty('--dx', ((i % 2 === 0 ? 1 : -1) * (12 + (i % 5) * 6)) + 'px');
      box.appendChild(sp);
    }
  })();

  // Render 6 Dramatically Distinct 3D Envelope & 6 Wax Seal Designs in True 1:1 Pixel Coordinates
  // Uses dedicated envelopeColor so every palette has a cohesive, unmistakable outer envelope!
  function renderEnvelopeArt() {
    var cfg = W.config;
    var style = cfg.envelopeStyle || 'floral-liner';
    var seal = cfg.sealStyle || 'round-wax';
    var baseColor = safeHex(cfg.envelopeColor, safeHex(cfg.accent, '#a8844c'));
    var isEnvLight = lum(baseColor) > 0.56;

    // Rich shaded folds derived directly from the Envelope color
    var leftColor = shiftHex(baseColor, isEnvLight ? -12 : -10);
    var rightColor = shiftHex(baseColor, isEnvLight ? -20 : -18);
    var bottomColor = shiftHex(baseColor, isEnvLight ? -4 : 8);
    var flapFrontColor = shiftHex(baseColor, isEnvLight ? -8 : 14);
    var linerColor = style === 'floral-liner' || style === 'gilded-frame'
      ? safeHex(cfg.surfaceColor, '#fffdf9')
      : shiftHex(baseColor, isEnvLight ? -24 : -22);

    // If Accent contrasts cleanly with Envelope color (e.g. Gold on Navy/Emerald/Burgundy),
    // use the true Accent color for trim & wax seal; otherwise derive a contrasting metallic tone!
    var safeAccent = safeHex(cfg.accent, '#a8844c');
    var accentDist = Math.abs(lum(safeAccent) - lum(baseColor));
    var trimColor = accentDist > 0.16 ? safeAccent : (isEnvLight ? shiftHex(baseColor, -65) : shiftHex(baseColor, 76));
    var sealBase = accentDist > 0.16 ? safeAccent : (isEnvLight ? shiftHex(baseColor, -42) : shiftHex(baseColor, 46));
    var acDark = shiftHex(sealBase, -26);
    var acLight = shiftHex(sealBase, 34);
    var strokeGold = trimColor;

    document.documentElement.style.setProperty('--env-body', shiftHex(baseColor, -20));
    document.documentElement.style.setProperty('--env-ink', isEnvLight ? '#231d18' : '#fbf7ef');
    var waxBtn = $('#waxBtn');
    if (waxBtn) waxBtn.style.color = lum(sealBase) > 0.56 ? '#1f1a16' : '#ffffff';

    // Measure actual viewport/container pixels so geometry never distorts on mobile portrait or wide desktop
    var boxEl = $('#envBox');
    var rect = boxEl ? boxEl.getBoundingClientRect() : null;
    var vw = Math.max(320, Math.round((rect && rect.width) || window.innerWidth || 390));
    var vh = Math.max(480, Math.round((rect && rect.height) || window.innerHeight || 780));
    var cx = Math.round(vw / 2);
    var isPortrait = vh > vw;

    // On mobile portrait, place Groom & Bride names (and optional parents) prominently in the top area above the seal
    var coverNamesBlock = $('#coverNamesBlock');
    var topUi = $('#envTopUi');
    var botUi = $('#envBottomUi');
    if (coverNamesBlock && topUi && botUi) {
      if (isPortrait) {
        if (coverNamesBlock.parentNode !== topUi) topUi.appendChild(coverNamesBlock);
      } else {
        if (coverNamesBlock.parentNode !== botUi) botUi.insertBefore(coverNamesBlock, botUi.firstChild);
      }
    }

    // Natural fold proportions: classic wide V on desktop, natural ~45° fold with upper band on portrait phones
    var sealY = Math.round(vh * (isPortrait ? 0.53 : 0.52));
    var flapH = sealY + 14;
    var dropY = isPortrait ? Math.max(0, Math.round(sealY - vw * 0.52)) : 0;
    var tipR = Math.min(22, Math.round(vw * 0.04));
    var botBridge = Math.min(54, Math.round(vw * 0.11));

    var flapEl = document.querySelector('.env-flap-3d');
    var waxWrap = document.querySelector('.wax-wrap');
    if (flapEl) flapEl.style.height = flapH + 'px';
    if (waxWrap) waxWrap.style.top = sealY + 'px';

    // 1. Inner Liner Pattern (1:1 crisp SVG pattern)
    var linerInk = lum(linerColor) > 0.5 ? baseColor : trimColor;
    if (style === 'floral-liner') {
      $('#envLiner').innerHTML = '<svg width="100%" height="100%" viewBox="0 0 ' + vw + ' ' + vh + '"><defs><pattern id="flp" width="52" height="52" patternUnits="userSpaceOnUse"><path d="M26 8 C31 17, 40 17, 26 28 C12 17, 21 17, 26 8 Z" fill="' + linerInk + '" opacity=".24"/><circle cx="26" cy="40" r="2" fill="' + linerInk + '" opacity=".32"/><path d="M6 30 Q 15 26 17 40" stroke="' + linerInk + '" fill="none" stroke-width="1" opacity=".26"/></pattern></defs><rect width="' + vw + '" height="' + vh + '" fill="' + linerColor + '"/><rect width="' + vw + '" height="' + vh + '" fill="url(#flp)"/></svg>';
    } else if (style === 'gilded-frame') {
      $('#envLiner').innerHTML = '<svg width="100%" height="100%" viewBox="0 0 ' + vw + ' ' + vh + '"><defs><pattern id="dmp" width="34" height="34" patternUnits="userSpaceOnUse"><polygon points="17,2 32,17 17,32 2,17" fill="none" stroke="' + linerInk + '" stroke-width=".9" opacity=".32"/><circle cx="17" cy="17" r="1.6" fill="' + linerInk + '" opacity=".42"/></pattern></defs><rect width="' + vw + '" height="' + vh + '" fill="' + linerColor + '"/><rect width="' + vw + '" height="' + vh + '" fill="url(#dmp)"/></svg>';
    } else {
      $('#envLiner').innerHTML = '<svg width="100%" height="100%" viewBox="0 0 ' + vw + ' ' + vh + '"><rect width="' + vw + '" height="' + vh + '" fill="' + linerColor + '" opacity=".85"/></svg>';
    }

    // 2. Front Pocket in 1:1 pixels (always Accent colored, zero stretching!)
    var pocketOpacity = style === 'botanical-vellum' ? '0.68' : '1';
    var pocketExtras = '';
    var pad = isPortrait ? 16 : 26;
    if (style === 'velvet-ribbon') {
      var rb = isPortrait ? 28 : 36;
      pocketExtras =
        '<rect x="' + (cx - rb / 2) + '" y="0" width="' + rb + '" height="' + vh + '" fill="' + trimColor + '" opacity=".82"/>' +
        '<rect x="' + (cx - rb / 2 + 4) + '" y="0" width="' + (rb - 8) + '" height="' + vh + '" fill="#ffffff" opacity=".18"/>' +
        '<rect x="0" y="' + (sealY - rb / 2) + '" width="' + vw + '" height="' + rb + '" fill="' + trimColor + '" opacity=".85"/>' +
        '<rect x="0" y="' + (sealY - rb / 2 + 4) + '" width="' + vw + '" height="' + (rb - 8) + '" fill="#ffffff" opacity=".16"/>';
    } else if (style === 'gilded-frame') {
      pocketExtras =
        '<rect x="' + pad + '" y="' + pad + '" width="' + (vw - pad * 2) + '" height="' + (vh - pad * 2) + '" rx="6" fill="none" stroke="' + trimColor + '" stroke-width="2" opacity=".78"/>' +
        '<rect x="' + (pad + 8) + '" y="' + (pad + 8) + '" width="' + (vw - (pad + 8) * 2) + '" height="' + (vh - (pad + 8) * 2) + '" rx="3" fill="none" stroke="' + trimColor + '" stroke-width="1" stroke-dasharray="5 4" opacity=".55"/>';
    } else if (style === 'pocket-fold') {
      var bh = isPortrait ? 58 : 70;
      var by = Math.round(sealY - bh / 2);
      pocketExtras =
        '<rect x="0" y="' + by + '" width="' + vw + '" height="' + bh + '" fill="' + shiftHex(baseColor, isEnvLight ? -24 : -26) + '" opacity=".95"/>' +
        '<line x1="0" y1="' + (by + 5) + '" x2="' + vw + '" y2="' + (by + 5) + '" stroke="' + trimColor + '" stroke-width="1.5" opacity=".78"/>' +
        '<line x1="0" y1="' + (by + bh - 5) + '" x2="' + vw + '" y2="' + (by + bh - 5) + '" stroke="' + trimColor + '" stroke-width="1.5" opacity=".78"/>';
    } else if (style === 'arched-flap') {
      pocketExtras = '<path d="M' + pad + ',' + (vh - pad) + ' Q' + cx + ',' + (vh - pad - Math.min(90, vw * 0.22)) + ' ' + (vw - pad) + ',' + (vh - pad) + '" fill="none" stroke="' + trimColor + '" stroke-width="1.3" stroke-dasharray="3 5" opacity=".7"/>';
    } else if (style === 'botanical-vellum') {
      var spW = Math.min(120, vw * 0.28);
      pocketExtras =
        '<path d="M' + pad + ' ' + (vh - pad) + ' C ' + (pad + spW * 0.3) + ' ' + (vh - pad - 48) + ', ' + (pad + spW * 0.7) + ' ' + (vh - pad - 60) + ', ' + (pad + spW) + ' ' + (vh - pad - 62) + '" fill="none" stroke="' + trimColor + '" stroke-width="1.4" opacity=".62"/>' +
        '<path d="M' + (vw - pad) + ' ' + (vh - pad) + ' C ' + (vw - pad - spW * 0.3) + ' ' + (vh - pad - 48) + ', ' + (vw - pad - spW * 0.7) + ' ' + (vh - pad - 60) + ', ' + (vw - pad - spW) + ' ' + (vh - pad - 62) + '" fill="none" stroke="' + trimColor + '" stroke-width="1.4" opacity=".62"/>';
    }

    var pTop = dropY;
    var leftEdge = pTop > 0 ? ('0,' + pTop + ' ') : '0,0 ';
    var rightEdge = pTop > 0 ? (vw + ',' + pTop + ' ') : (vw + ',0 ');
    var bL = cx - botBridge, bR = cx + botBridge, bY = sealY - 8;

    $('#envPocket').innerHTML =
      '<svg viewBox="0 0 ' + vw + ' ' + vh + '">' +
        '<g opacity="' + pocketOpacity + '">' +
          '<polygon points="' + leftEdge + cx + ',' + sealY + ' 0,' + vh + '" fill="' + leftColor + '"/>' +
          '<polygon points="' + rightEdge + cx + ',' + sealY + ' ' + vw + ',' + vh + '" fill="' + rightColor + '"/>' +
          '<polygon points="0,' + vh + ' ' + bL + ',' + bY + ' ' + bR + ',' + bY + ' ' + vw + ',' + vh + '" fill="' + bottomColor + '"/>' +
          '<path d="M0,' + vh + ' L' + bL + ',' + bY + ' L' + bR + ',' + bY + ' L' + vw + ',' + vh + '" fill="none" stroke="rgba(0,0,0,0.18)" stroke-width="1.2"/>' +
          '<path d="M0,' + pTop + ' L' + bL + ',' + bY + ' M' + vw + ',' + pTop + ' L' + bR + ',' + bY + '" fill="none" stroke="rgba(0,0,0,0.12)" stroke-width="1"/>' +
        '</g>' +
        pocketExtras +
      '</svg>';

    // 3. Top Hinged 3D Flap in 1:1 pixels (natural angle on mobile & desktop!)
    var flapPath, flapTrim;
    if (style === 'arched-flap') {
      var archCtrlY = sealY + Math.round(Math.min(110, vw * 0.28));
      var archSideY = Math.max(dropY, Math.round(sealY - vw * 0.34));
      flapPath = 'M0,0 L' + vw + ',0 L' + vw + ',' + archSideY + ' Q' + cx + ',' + archCtrlY + ' 0,' + archSideY + ' Z';
      flapTrim = '<path d="M12,8 L' + (vw - 12) + ',8 L' + (vw - 12) + ',' + Math.max(12, archSideY - 6) + ' Q' + cx + ',' + (archCtrlY - 14) + ' 12,' + Math.max(12, archSideY - 6) + ' Z" fill="none" stroke="' + trimColor + '" stroke-dasharray="3 5" stroke-width="1.4" opacity=".78"/>';
    } else if (style === 'pocket-fold') {
      var trapW = Math.round(vw * 0.16);
      flapPath = 'M0,0 L' + vw + ',0 L' + vw + ',' + dropY + ' L' + (vw - trapW) + ',' + sealY + ' L' + trapW + ',' + sealY + ' L0,' + dropY + ' Z';
      flapTrim = '<path d="M12,8 L' + (vw - 12) + ',8 L' + (vw - 12) + ',' + Math.max(10, dropY - 2) + ' L' + (vw - trapW - 6) + ',' + (sealY - 9) + ' L' + (trapW + 6) + ',' + (sealY - 9) + ' L12,' + Math.max(10, dropY - 2) + ' Z" fill="none" stroke="' + trimColor + '" stroke-width="1.3" opacity=".72"/>';
    } else {
      flapPath = 'M0,0 L' + vw + ',0 L' + vw + ',' + dropY + ' L' + (cx + tipR) + ',' + (sealY - tipR * 0.7) + ' Q' + cx + ',' + (sealY + 4) + ' ' + (cx - tipR) + ',' + (sealY - tipR * 0.7) + ' L0,' + dropY + ' Z';
      flapTrim = '<path d="M12,8 L' + (vw - 12) + ',8 L' + (vw - 12) + ',' + Math.max(10, dropY - 2) + ' L' + (cx + tipR * 0.7) + ',' + (sealY - tipR * 0.7 - 8) + ' Q' + cx + ',' + (sealY - 8) + ' ' + (cx - tipR * 0.7) + ',' + (sealY - tipR * 0.7 - 8) + ' L12,' + Math.max(10, dropY - 2) + ' Z" fill="none" stroke="' + trimColor + '" stroke-width="1.3" opacity=".68"/>';
    }

    $('#envFlapFront').innerHTML =
      '<svg viewBox="0 0 ' + vw + ' ' + flapH + '">' +
        '<defs><linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + flapFrontColor + '"/><stop offset="100%" stop-color="' + shiftHex(flapFrontColor, -14) + '"/></linearGradient></defs>' +
        '<path d="' + flapPath + '" fill="url(#fg)" fill-opacity="' + (style === 'botanical-vellum' ? '0.86' : '1') + '" stroke="rgba(0,0,0,0.18)" stroke-width="1.2"/>' +
        flapTrim +
      '</svg>';

    $('#envFlapBack').innerHTML =
      '<svg viewBox="0 0 ' + vw + ' ' + flapH + '">' +
        '<defs><pattern id="flp2" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M22 6 C26 14, 34 14, 22 24 C10 14, 18 14, 22 6 Z" fill="' + linerInk + '" opacity=".26"/><circle cx="22" cy="34" r="1.8" fill="' + linerInk + '" opacity=".34"/></pattern></defs>' +
        '<path d="' + flapPath + '" fill="' + linerColor + '"/>' +
        (style === 'floral-liner' ? '<path d="' + flapPath + '" fill="url(#flp2)"/>' : '') +
        '<path d="' + flapPath + '" fill="none" stroke="' + linerInk + '" stroke-opacity="0.45" stroke-width="1.3"/>' +
      '</svg>';

    // Use contrasting sealBase for the 6 Wax Seal SVGs below
    strokeGold = sealBase;

    // 6 Distinct Wax Seal & Monogram Designs
    if (seal === 'floral-crest') {
      $('#waxSvg').innerHTML =
        '<svg viewBox="0 0 88 88">' +
          '<defs><radialGradient id="wg" cx="32%" cy="28%"><stop offset="0%" stop-color="' + acLight + '"/><stop offset="65%" stop-color="' + strokeGold + '"/><stop offset="100%" stop-color="' + acDark + '"/></radialGradient></defs>' +
          '<circle cx="44" cy="44" r="34" fill="url(#wg)"/>' +
          '<path d="M16 56 C8 38, 16 18, 36 12 M72 56 C80 38, 72 18, 52 12" fill="none" stroke="' + acLight + '" stroke-width="2" stroke-linecap="round"/>' +
          '<circle cx="44" cy="44" r="27" fill="none" stroke="rgba(255,255,255,0.48)" stroke-width="1.2" stroke-dasharray="3 2"/>' +
        '</svg>';
    } else if (seal === 'royal-crown') {
      $('#waxSvg').innerHTML =
        '<svg viewBox="0 0 88 88">' +
          '<defs><radialGradient id="wgc" cx="32%" cy="28%"><stop offset="0%" stop-color="' + acLight + '"/><stop offset="65%" stop-color="' + strokeGold + '"/><stop offset="100%" stop-color="' + acDark + '"/></radialGradient></defs>' +
          '<path d="M26 24 L30 10 L38 18 L44 6 L50 18 L58 10 L62 24 Z" fill="' + strokeGold + '" stroke="' + acLight + '" stroke-width="1.2"/>' +
          '<circle cx="44" cy="50" r="32" fill="url(#wgc)"/>' +
          '<circle cx="44" cy="50" r="25" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1.3"/>' +
        '</svg>';
    } else if (seal === 'heart-wax') {
      $('#waxSvg').innerHTML =
        '<svg viewBox="0 0 88 88">' +
          '<defs><radialGradient id="wgh" cx="34%" cy="30%"><stop offset="0%" stop-color="' + acLight + '"/><stop offset="62%" stop-color="' + strokeGold + '"/><stop offset="100%" stop-color="' + acDark + '"/></radialGradient></defs>' +
          '<path d="M44 78 C44 78 10 56 10 31 C10 17 20 8 31 8 C38 8 42 13 44 17 C46 13 50 8 57 8 C68 8 78 17 78 31 C78 56 44 78 44 78 Z" fill="url(#wgh)"/>' +
          '<path d="M44 69 C44 69 18 51 18 32 C18 22 25 16 32 16 C37 16 41 20 44 24 C47 20 51 16 56 16 C63 16 70 22 70 32 C70 51 44 69 44 69 Z" fill="none" stroke="rgba(255,255,255,0.38)" stroke-width="1.4"/>' +
        '</svg>';
    } else if (seal === 'gold-octagon') {
      $('#waxSvg').innerHTML =
        '<svg viewBox="0 0 88 88">' +
          '<defs><linearGradient id="mg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="' + acLight + '"/><stop offset="50%" stop-color="' + strokeGold + '"/><stop offset="100%" stop-color="' + acDark + '"/></linearGradient></defs>' +
          '<polygon points="44,4 72,16 84,44 72,72 44,84 16,72 4,44 16,16" fill="url(#mg)" stroke="rgba(255,255,255,0.45)" stroke-width="1.5"/>' +
          '<polygon points="44,12 66,22 76,44 66,66 44,76 22,66 12,44 22,22" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="1"/>' +
        '</svg>';
    } else if (seal === 'ribbon-bow') {
      $('#waxSvg').innerHTML =
        '<svg viewBox="0 0 88 88">' +
          '<defs><linearGradient id="rb" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="' + acLight + '"/><stop offset="60%" stop-color="' + strokeGold + '"/><stop offset="100%" stop-color="' + acDark + '"/></linearGradient></defs>' +
          '<path d="M44 44 C26 20, 6 24, 10 42 C14 58, 30 52, 44 44 Z M44 44 C62 20, 82 24, 78 42 C74 58, 58 52, 44 44 Z" fill="url(#rb)" stroke="rgba(255,255,255,0.3)" stroke-width="1"/>' +
          '<path d="M36 48 L22 80 L34 74 L42 52 Z M52 48 L66 80 L54 74 L46 52 Z" fill="' + acDark + '"/>' +
          '<circle cx="44" cy="44" r="21" fill="url(#rb)" stroke="rgba(255,255,255,0.48)" stroke-width="1.4"/>' +
        '</svg>';
    } else {
      $('#waxSvg').innerHTML =
        '<svg viewBox="0 0 88 88">' +
          '<defs><radialGradient id="wg2" cx="30%" cy="26%"><stop offset="0%" stop-color="' + acLight + '"/><stop offset="60%" stop-color="' + strokeGold + '"/><stop offset="100%" stop-color="' + acDark + '"/></radialGradient></defs>' +
          '<path d="M44 4 C56 3, 66 7, 74 16 C82 25, 85 37, 83 49 C82 62, 74 74, 63 80 C51 86, 36 86, 24 79 C12 72, 5 60, 5 46 C4 33, 9 20, 19 12 C27 6, 35 4, 44 4 Z" fill="url(#wg2)"/>' +
          '<circle cx="44" cy="44" r="29" fill="none" stroke="rgba(0,0,0,0.18)" stroke-width="3"/>' +
          '<circle cx="44" cy="44" r="27" fill="none" stroke="rgba(255,255,255,0.36)" stroke-width="1"/>' +
        '</svg>';
    }
  }

  // Render 6 Dramatically Distinct Themed Calendar Designs
  function renderCalendarBox() {
    var cfg = W.config;
    var rtl = !!cfg.rtl;
    var d = parseDateTime(W.date, W.time);
    var card = $('#dateCard');
    if (!d) { card.hidden = true; return; }
    card.hidden = false;

    var y = d.getFullYear(), m = d.getMonth(), targetDay = d.getDate();
    var loc = rtl ? 'ar-EG' : 'en-US';
    var monthName = d.toLocaleDateString(loc, { month: 'long' });
    var weekdayName = d.toLocaleDateString(loc, { weekday: 'long' });
    var timeText = d.toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit' });
    var mount = $('#calMount');
    mount.textContent = '';

    var calStyle = cfg.calendarStyle || 'monthly-heart';

    if (calStyle === 'editorial-split') {
      mount.innerHTML =
        '<div class="cal-split">' +
          '<div class="cal-split-side">' + escHtml(weekdayName) + '</div>' +
          '<div class="cal-split-num">' + Number(targetDay) + '</div>' +
          '<div class="cal-split-side">' + escHtml(monthName) + ' ' + Number(y) + '</div>' +
        '</div>';
    } else if (calStyle === 'flip-card') {
      mount.innerHTML =
        '<div class="cal-flip">' +
          '<div class="cal-flip-top"><div class="cal-flip-rings"><i></i><i></i></div>' + escHtml(monthName) + ' ' + Number(y) + '</div>' +
          '<div class="cal-flip-body">' +
            '<div class="cal-flip-num">' + Number(targetDay) + '</div>' +
            '<div class="cal-flip-wk">' + escHtml(weekdayName) + '</div>' +
          '</div>' +
        '</div>';
    } else if (calStyle === 'arch-plaque') {
      mount.innerHTML =
        '<div class="cal-arch">' +
          '<div class="cal-arch-month">' + escHtml(monthName) + '</div>' +
          '<div class="cal-arch-day">' + Number(targetDay) + '</div>' +
          '<div class="cal-arch-yr">' + escHtml(weekdayName) + ' · ' + Number(y) + '</div>' +
        '</div>';
    } else if (calStyle === 'ribbon-banner') {
      mount.innerHTML =
        '<div class="cal-ribbon-wrap">' +
          '<div class="cal-ribbon-bar">' + escHtml(monthName) + '</div>' +
          '<div class="cal-ribbon-medallion"><b>' + Number(targetDay) + '</b><span>' + Number(y) + '</span></div>' +
        '</div>';
    } else {
      // Full Monthly Grid (monthly-heart OR monthly-ring)
      var box = document.createElement('div');
      box.className = 'cal-box' + (calStyle === 'monthly-ring' ? ' ring-grid' : '');
      var hdr = document.createElement('div'); hdr.className = 'cal-header';
      hdr.innerHTML = '<span class="cal-month"></span><span class="cal-year"></span>';
      hdr.querySelector('.cal-month').textContent = monthName;
      hdr.querySelector('.cal-year').textContent = String(y);
      box.appendChild(hdr);

      var wkBox = document.createElement('div'); wkBox.className = 'cal-weekdays';
      (rtl ? ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']).forEach(function (w) {
        var sp = document.createElement('span'); sp.textContent = w; wkBox.appendChild(sp);
      });
      box.appendChild(wkBox);

      var firstDay = new Date(y, m, 1).getDay();
      var daysInMonth = new Date(y, m + 1, 0).getDate();
      var grid = document.createElement('div'); grid.className = 'cal-days'; grid.id = 'calGrid';
      for (var i = 0; i < firstDay; i++) {
        var emp = document.createElement('span'); emp.className = 'cal-day empty'; grid.appendChild(emp);
      }
      for (var day = 1; day <= daysInMonth; day++) {
        var cell = document.createElement('span'); cell.className = 'cal-day';
        if (day === targetDay) {
          cell.classList.add('is-wedding');
          if (calStyle === 'monthly-ring') {
            cell.innerHTML =
              '<svg class="cal-mark" viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="1.5">' +
                '<circle cx="22" cy="22" r="18" opacity=".9"/>' +
                '<circle cx="22" cy="22" r="14.5" opacity=".5" stroke-dasharray="2 2"/>' +
              '</svg><span>' + day + '</span>';
          } else {
            cell.innerHTML =
              '<svg class="cal-mark" viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="1.65">' +
                '<path d="M22 38 C22 38 6 28 6 16.5 C6 10.5 10.8 6.5 15.8 6.5 C19 6.5 21.1 8.4 22 10.4 C22.9 8.4 25 6.5 28.2 6.5 C33.2 6.5 38 10.5 38 16.5 C38 28 22 38 22 38 Z" fill="currentColor" fill-opacity="0.16"/>' +
              '</svg><span>' + day + '</span>';
          }
        } else {
          cell.textContent = String(day);
        }
        grid.appendChild(cell);
      }
      box.appendChild(grid);
      mount.appendChild(box);
    }

    $('#calTimeText').textContent = weekdayName + ' · ' + timeText;

    var end = new Date(d.getTime() + 5 * 3600 * 1000);
    var firstEv = (cfg.events && cfg.events[0]) || null;
    var locStr = firstEv ? ((firstEv.venue || '') + ', ' + (firstEv.address || '')).trim() : '';
    var calLink = $('#mainCalLink');
    calLink.textContent = cfg.lCal || 'Add to Calendar';
    var calTitle = (cfg.brideFirst ? (W.bride + ' & ' + W.groom) : (W.groom + ' & ' + W.bride)) + ' Wedding';
    calLink.href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' +
      encodeURIComponent(calTitle) +
      '&dates=' + calFmt(d) + '/' + calFmt(end) +
      '&location=' + encodeURIComponent(locStr) +
      '&details=' + encodeURIComponent(cfg.message || '');
  }

  // IntersectionObserver for 60fps scroll reveals
  var io = null;
  function observeReveals() {
    if (io) io.disconnect();
    var els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || W.config.animationStyle === 'none') {
      els.forEach(function (el) { el.classList.add('in-view'); });
      return;
    }
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
    els.forEach(function (el) {
      if (!el.classList.contains('in-view')) io.observe(el);
    });
  }

  // Music
  var bgm = $('#bgm'), mbtn = $('#musicBtn');
  var ICON_PLAY = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
  var ICON_PAUSE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
  function musicReady() { return !!bgm.getAttribute('src'); }
  function musicUi() {
    var ready = musicReady();
    mbtn.hidden = !ready;
    var on = ready && !bgm.paused;
    mbtn.innerHTML = on ? ICON_PAUSE : ICON_PLAY;
    mbtn.setAttribute('aria-label', on ? 'Pause music' : 'Play music');
  }
  function playMusic() {
    if (!musicReady() || !W.config.musicOn || PREVIEW) return;
    var p = bgm.play();
    if (p && p.catch) p.catch(function () {});
  }
  mbtn.addEventListener('click', function () {
    if (bgm.paused) {
      var p = bgm.play();
      if (p && p.catch) p.catch(function () { toast('Tap again to start music'); });
    } else { bgm.pause(); }
  });
  bgm.addEventListener('play', musicUi);
  bgm.addEventListener('pause', musicUi);

  // 4-Stage Physical Envelope Opening Choreography + Gentle Auto-Scroll
  var cover = $('#cover'), main = $('#main'), root = document.documentElement;
  var isOpened = false;
  var timers = [];
  var autoScrollRaf = null;
  var autoScrollActive = false;
  var autoScrollPos = 0;
  var autoScrollStartTs = 0;
  var autoScrollLastTs = 0;
  var autoScrollSpeed = 52; // px per second
  var userInteractedAfterOpen = false;

  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  function stopAutoScroll() {
    if (autoScrollRaf !== null) {
      cancelAnimationFrame(autoScrollRaf);
      autoScrollRaf = null;
    }
    autoScrollActive = false;
  }

  function stepAutoScroll(ts) {
    if (!autoScrollActive || !isOpened || main.hidden) {
      stopAutoScroll();
      return;
    }
    if (!autoScrollStartTs) {
      autoScrollStartTs = ts;
      autoScrollLastTs = ts;
      autoScrollPos = window.scrollY || window.pageYOffset || 0;
    }
    var dt = Math.min(64, Math.max(0, ts - autoScrollLastTs));
    autoScrollLastTs = ts;
    var elapsed = ts - autoScrollStartTs;
    var ramp = Math.min(1, elapsed / 900);
    var ease = ramp * ramp * (3 - 2 * ramp);
    var maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    if (maxScroll <= 1 || autoScrollPos >= maxScroll - 1) {
      stopAutoScroll();
      return;
    }
    autoScrollPos = Math.min(maxScroll, autoScrollPos + (autoScrollSpeed * ease * dt) / 1000);
    window.scrollTo(0, autoScrollPos);
    autoScrollRaf = requestAnimationFrame(stepAutoScroll);
  }

  function startAutoScroll() {
    stopAutoScroll();
    if (!W.config.autoScroll || userInteractedAfterOpen) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    autoScrollActive = true;
    autoScrollStartTs = 0;
    autoScrollLastTs = 0;
    autoScrollRaf = requestAnimationFrame(stepAutoScroll);
  }

  function handleUserScrollInteract() {
    if (isOpened && !main.hidden) userInteractedAfterOpen = true;
    stopAutoScroll();
  }
  ['wheel', 'touchstart', 'pointerdown'].forEach(function (evtName) {
    window.addEventListener(evtName, handleUserScrollInteract, { passive: true });
  });
  window.addEventListener('keydown', function (e) {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].indexOf(e.key) > -1) {
      handleUserScrollInteract();
    }
  });

  function openInv(instant) {
    if (isOpened && !instant) return;
    isOpened = true;
    userInteractedAfterOpen = false;
    clearTimers();
    stopAutoScroll();
    playMusic();

    if (instant) {
      cover.hidden = true;
      cover.classList.add('s-unseal', 's-flap', 's-flap-behind', 's-pull', 's-done');
      main.hidden = false;
      root.classList.remove('locked');
      observeReveals();
      return;
    }

    // Stage 1: Break wax seal
    cover.classList.add('s-unseal');
    // Stage 2: Unfold triangular flap upward in 3D
    timers.push(setTimeout(function () { cover.classList.add('s-flap'); }, 180));
    // Flap passes 90deg -> drop z-index behind rising card
    timers.push(setTimeout(function () { cover.classList.add('s-flap-behind'); }, 490));
    // Stage 3: Stationery card slides UP out of the pocket!
    timers.push(setTimeout(function () { cover.classList.add('s-pull'); }, 560));
    // Stage 4: Cross-fade into full invitation
    timers.push(setTimeout(function () {
      cover.classList.add('s-done');
      main.hidden = false;
      root.classList.remove('locked');
      window.scrollTo(0, 0);
      document.querySelectorAll('.reveal').forEach(function (el) { el.classList.remove('in-view'); });
      requestAnimationFrame(observeReveals);
    }, 1140));
    timers.push(setTimeout(function () { cover.hidden = true; }, 1780));
    // Stage 5: Gently auto-scroll down after a short pause on the hero
    timers.push(setTimeout(function () { startAutoScroll(); }, 2400));
  }

  function showCover() {
    isOpened = false;
    userInteractedAfterOpen = false;
    clearTimers();
    stopAutoScroll();
    cover.hidden = false;
    cover.classList.remove('s-unseal', 's-flap', 's-flap-behind', 's-pull', 's-done');
    main.hidden = true;
    root.classList.add('locked');
    window.scrollTo(0, 0);
    requestAnimationFrame(renderEnvelopeArt);
  }

  root.classList.add('locked');
  $('#openBtn').addEventListener('click', function (e) { e.stopPropagation(); openInv(false); });
  $('#waxBtn').addEventListener('click', function (e) { e.stopPropagation(); openInv(false); });
  $('#envBox').addEventListener('click', function () { openInv(false); });
  $('#envBox').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openInv(false); } });

  // RSVP Modal
  var rsvpModal = $('#rsvpModal');
  function openRsvpModal() { stopAutoScroll(); rsvpModal.classList.add('open'); }
  function closeRsvpModal() { rsvpModal.classList.remove('open'); }
  $('#openRsvpModalBtn').addEventListener('click', openRsvpModal);
  $('#closeRsvpModal').addEventListener('click', closeRsvpModal);
  rsvpModal.addEventListener('click', function (e) { if (e.target === rsvpModal) closeRsvpModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeRsvpModal(); });

  var attending = GUEST && GUEST.rsvp ? (GUEST.rsvp.attending ? 1 : 0) : 1;
  function syncAttButtons() {
    document.querySelectorAll('.att-opt').forEach(function (b) {
      b.classList.toggle('active', Number(b.dataset.att) === attending);
    });
    $('#seatGroup').hidden = attending === 0;
  }
  document.querySelectorAll('.att-opt').forEach(function (b) {
    b.addEventListener('click', function () { attending = Number(b.dataset.att); syncAttButtons(); });
  });

  function renderRsvpState() {
    var cfg = W.config;
    var rtl = cfg.rtl;
    var hasRsvpForm = cfg.enableRsvpForm;

    $('#rsvpCtaWrap').hidden = !hasRsvpForm;
    $('#rsvpByNote').textContent = cfg.rsvpBy || '';
    $('#rsvpByNote').hidden = !cfg.rsvpBy;
    $('#rsvpModalEyebrow').textContent = cfg.lRsvp || (rtl ? 'تأكيد الحضور' : 'Attendance');
    $('#rsvpModalHeading').textContent = cfg.lConfirmBtn || (rtl ? 'تأكيد الحضور' : 'Confirm Your Attendance');
    $('#rsvpModalSub').textContent = cfg.rsvpBy || '';

    $('#lblRsvpName').textContent = rtl ? 'الاسم الكامل' : 'Your Name';
    $('#lblAttending').textContent = rtl ? 'هل ستحضر؟' : 'Will you attend?';
    $('#attYes').textContent = rtl ? 'سأحضر بكل سرور' : 'Joyfully Accepts';
    $('#attNo').textContent = rtl ? 'أعتذر عن الحضور' : 'Regretfully Declines';
    $('#lblGuests').textContent = rtl ? 'عدد الأشخاص' : 'Number of Guests';
    $('#lblNote').textContent = rtl ? 'ملاحظة (اختياري)' : 'Message or Note (Optional)';
    $('#rsvpSubmit').textContent = rtl ? 'تأكيد الحضور' : 'Confirm Attendance';

    if (hasRsvpForm) {
      var maxSeats = (GUEST && GUEST.maxSeats) ? GUEST.maxSeats : 10;
      var sel = $('#r-count');
      var prevVal = sel.value || (GUEST && GUEST.rsvp && GUEST.rsvp.guestCount ? String(GUEST.rsvp.guestCount) : '1');
      sel.textContent = '';
      for (var i = 1; i <= maxSeats; i++) {
        var o = document.createElement('option'); o.value = String(i); o.textContent = String(i); sel.appendChild(o);
      }
      sel.value = Number(prevVal) <= maxSeats && Number(prevVal) >= 1 ? prevVal : '1';
      if (GUEST && GUEST.maxSeats) {
        $('#seatHint').hidden = false;
        $('#seatHint').textContent = rtl
          ? ('المقاعد المخصصة لك: حتى ' + GUEST.maxSeats)
          : ('Reserved seats for your invitation: up to ' + GUEST.maxSeats);
      } else {
        $('#seatHint').hidden = true;
      }

      if (GUEST && GUEST.rsvp) {
        $('#rsvpStatusPill').hidden = false;
        $('#rsvpStatusText').textContent = GUEST.rsvp.attending
          ? (rtl ? ('✓ تم تأكيد حضورك (' + GUEST.rsvp.guestCount + ' ضيوف)') : ('✓ Attending · ' + GUEST.rsvp.guestCount + ' guest' + (GUEST.rsvp.guestCount > 1 ? 's' : '')))
          : (rtl ? 'تم تسجيل الاعتذار عن الحضور' : 'Recorded: Regretfully Declines');
        $('#openRsvpModalBtn').textContent = rtl ? 'تعديل تأكيد الحضور' : 'Update Your Response';
        $('#r-name').value = GUEST.rsvp.guestName || GUEST.name;
        $('#r-note').value = GUEST.rsvp.note || '';
        attending = GUEST.rsvp.attending ? 1 : 0;
      } else {
        $('#rsvpStatusPill').hidden = true;
        $('#openRsvpModalBtn').textContent = cfg.lConfirmBtn || (rtl ? 'تأكيد الحضور' : 'Confirm Your Attendance');
        if (GUEST && !$('#r-name').value) $('#r-name').value = GUEST.name;
      }
      syncAttButtons();
    }

    // Optional WhatsApp contact card
    var digits = (cfg.rsvpPhone || '').replace(/\\D/g, '');
    $('#waCard').hidden = !digits;
    $('#rsvpName').textContent = cfg.rsvpName || '';
    $('#rsvpName').hidden = !cfg.rsvpName;
    $('#rsvpPhone').textContent = cfg.rsvpPhone || '';
    var waBtn = $('#waBtn');
    waBtn.textContent = cfg.lWa || 'Message on WhatsApp';
    if (digits) waBtn.href = 'https://wa.me/' + digits;
    else waBtn.removeAttribute('href');
    $('#copyPhone').textContent = rtl ? 'نسخ الرقم' : 'Copy number';
  }

  $('#rsvpForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (PREVIEW) { closeRsvpModal(); toast('Preview mode: Attendance confirmation works on the live link.'); return; }
    var btn = $('#rsvpSubmit');
    btn.disabled = true;
    fetch('/api/public/weddings/' + encodeURIComponent(W.slug) + '/rsvp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        guestToken: GUEST ? GUEST.token : undefined,
        guestName: $('#r-name').value.trim(),
        attending: attending === 1,
        guestCount: attending === 1 ? Number($('#r-count').value) : 0,
        note: $('#r-note').value.trim()
      })
    }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        btn.disabled = false;
        if (!res.ok) { toast(res.d.error || 'Could not save your response'); return; }
        if (!GUEST) GUEST = { id: '', weddingId: W.id, token: '', name: res.d.rsvp.guestName, maxSeats: null, note: '', createdAt: '', rsvp: res.d.rsvp };
        else GUEST.rsvp = res.d.rsvp;
        renderRsvpState();
        closeRsvpModal();
        toast(W.config.rtl ? 'شكراً لتأكيد حضورك!' : 'Thank you for confirming your attendance!');
      })
      .catch(function () { btn.disabled = false; toast('Network error. Please try again.'); });
  });

  $('#copyPhone').addEventListener('click', function () {
    try { navigator.clipboard.writeText(W.config.rsvpPhone || '').then(function () { toast('Copied'); }); }
    catch (e) { toast(W.config.rsvpPhone || ''); }
  });

  $('#wishForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (PREVIEW) { toast('Preview mode: Private wishes work on the live link.'); return; }
    var btn = $('#wishSubmit');
    btn.disabled = true;
    fetch('/api/public/weddings/' + encodeURIComponent(W.slug) + '/wishes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ authorName: $('#w-name').value.trim(), message: $('#w-msg').value.trim() })
    }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        btn.disabled = false;
        if (!res.ok) { toast(res.d.error || 'Could not send wish'); return; }
        $('#w-msg').value = '';
        var sentNote = $('#wishSentNote');
        if (sentNote) {
          sentNote.hidden = false;
          sentNote.textContent = W.config.rtl
            ? '✓ تم إرسال تهنئتك للعروسين بشكل خاص!'
            : '✓ Sent privately to the couple. Thank you!';
        }
        toast(W.config.rtl ? 'تم إرسال تهنئتك للعروسين بشكل خاص!' : 'Your wish was sent privately to the couple!');
      })
      .catch(function () { btn.disabled = false; toast('Network error. Please try again.'); });
  });

  function render() {
    var cfg = W.config;
    var rtl = !!cfg.rtl;
    var r = document.documentElement.style;
    var safeBg = safeHex(cfg.bgColor, '#f7f2ea');
    var safeSurface = safeHex(cfg.surfaceColor, '#fffdf9');
    var safeInk = safeHex(cfg.ink, '#2b2520');
    var safeAccent = safeHex(cfg.accent, '#9d7b48');
    var safeNameFont = safeFont(cfg.nameFont, 'Alex Brush');
    var safeBodyFont = safeFont(cfg.bodyFont, 'Montserrat');
    var ac = rgb(safeAccent), ik = rgb(safeInk), sf = rgb(safeSurface), bg = rgb(safeBg);
    r.setProperty('--bg', safeBg);
    r.setProperty('--bg-rgb', bg.join(','));
    r.setProperty('--surface', safeSurface);
    r.setProperty('--surface-rgb', sf.join(','));
    r.setProperty('--ink', safeInk);
    r.setProperty('--ink-rgb', ik.join(','));
    r.setProperty('--accent', safeAccent);
    r.setProperty('--accent-rgb', ac.join(','));
    r.setProperty('--on-accent', lum(safeAccent) > 0.58 ? '#1b1b1b' : '#ffffff');
    r.setProperty('--muted', 'rgba(' + ik.join(',') + ',.72)');
    r.setProperty('--line', 'rgba(' + ac.join(',') + ',.42)');
    r.setProperty('--line-soft', 'rgba(' + ac.join(',') + ',.2)');
    r.setProperty('--ov', String(Math.max(0, Math.min(0.85, Number(cfg.overlay) || 0))));
    r.setProperty('--name-font', "'" + safeNameFont + "'," + (FONT_FALLBACK[safeNameFont] || 'serif'));
    r.setProperty('--body-font', "'" + safeBodyFont + "'," + (FONT_FALLBACK[safeBodyFont] || 'sans-serif'));
    r.setProperty('--name-size', NAME_SCALES[cfg.nameScale || 'classic'] || NAME_SCALES.classic);

    var app = $('#app');
    app.dataset.card = cfg.cardStyle || 'editorial';
    app.dataset.orn = cfg.ornamentStyle || 'botanical';
    app.dataset.anim = cfg.animationStyle || 'gentle-rise';
    app.dataset.env = cfg.envelopeStyle || 'floral-liner';
    app.dataset.photo = cfg.photoStyle || 'arch';
    app.dir = rtl ? 'rtl' : 'ltr';
    document.documentElement.lang = rtl ? 'ar' : 'en';

    var cornerMap = {
      'botanical': SVG_BOTANICAL,
      'floral-wreath': SVG_WREATH,
      'art-deco': SVG_ARTDECO,
      'arabesque': SVG_ARABESQUE,
      'celestial': SVG_CELESTIAL
    };
    var divMap = {
      'botanical': DIV_BOTANICAL,
      'floral-wreath': DIV_BOTANICAL,
      'art-deco': DIV_ARTDECO,
      'arabesque': DIV_ARABESQUE,
      'celestial': DIV_CELESTIAL,
      'minimal': DIV_MINIMAL
    };
    var cornerSvg = cornerMap[cfg.ornamentStyle] || SVG_BOTANICAL;
    ['#ornTL', '#ornTR', '#ornBL', '#ornBR'].forEach(function (id) { $(id).innerHTML = cornerSvg; });
    $('#heroDivider').innerHTML = divMap[cfg.ornamentStyle] || DIV_BOTANICAL;

    $('#motes').hidden = !cfg.particles;
    renderEnvelopeArt();

    var stage = $('#stage');
    var bgUrl = safeMediaUrl(cfg.bgImage);
    var hasImg = !!bgUrl;
    stage.classList.toggle('has-img', hasImg);
    stage.style.backgroundImage = hasImg ? 'url("' + bgUrl + '")' : 'none';

    if (GUEST && GUEST.name) {
      $('#coverGuest').hidden = false; $('#mainGuest').hidden = false;
      $('#coverDear').textContent = cfg.lDear || (rtl ? 'عزيزنا' : 'Dear');
      $('#mainDear').textContent = cfg.lDear || (rtl ? 'عزيزنا' : 'Dear');
      $('#coverGuestName').textContent = GUEST.name;
      $('#mainGuestName').textContent = GUEST.name;
      if (!$('#w-name').value) $('#w-name').value = GUEST.name;
    } else {
      $('#coverGuest').hidden = true; $('#mainGuest').hidden = true;
    }

    function formatParentSide(father, mother, joiner) {
      var f = (father || '').trim();
      var m = (mother || '').trim();
      if (f && m) return f + ' ' + joiner + ' ' + m;
      return f || m || '';
    }
    function fillParentRow(el, roleText, namesText) {
      if (!el) return false;
      el.textContent = '';
      if (!namesText) { el.hidden = true; return false; }
      var role = document.createElement('span');
      role.className = 'parent-role';
      role.textContent = roleText;
      var line = document.createElement('span');
      line.className = 'parent-names';
      line.textContent = namesText;
      el.appendChild(role);
      el.appendChild(document.createTextNode(' '));
      el.appendChild(line);
      el.hidden = false;
      return true;
    }

    var firstName = cfg.brideFirst ? W.bride : W.groom;
    var secondName = cfg.brideFirst ? W.groom : W.bride;
    var joiner = rtl ? 'و' : '&';
    var sonLabel = rtl ? 'نجل' : 'Son of';
    var daughterLabel = rtl ? 'كريمة' : 'Daughter of';
    var gLine = formatParentSide(cfg.groomFather, cfg.groomMother, joiner);
    var bLine = formatParentSide(cfg.brideFather, cfg.brideMother, joiner);
    var parentEntries = cfg.brideFirst
      ? [
          { role: daughterLabel, names: bLine },
          { role: sonLabel, names: gLine }
        ]
      : [
          { role: sonLabel, names: gLine },
          { role: daughterLabel, names: bLine }
        ];
    var activeParents = parentEntries.filter(function (entry) { return !!entry.names; });

    fillParentRow($('#heroFirstParent'), parentEntries[0].role, parentEntries[0].names);
    fillParentRow($('#heroSecondParent'), parentEntries[1].role, parentEntries[1].names);

    var hasCoverParents = !!cfg.parentsOnCover && activeParents.length > 0;
    $('#coverNames').hidden = hasCoverParents;
    $('#coverCouple').hidden = !hasCoverParents;
    if (hasCoverParents) {
      fillParentRow($('#coverFirstParent'), parentEntries[0].role, parentEntries[0].names);
      fillParentRow($('#coverSecondParent'), parentEntries[1].role, parentEntries[1].names);
    } else {
      fillParentRow($('#coverFirstParent'), '', '');
      fillParentRow($('#coverSecondParent'), '', '');
    }

    $('#monogram').textContent = initials(firstName, secondName);
    setText('.o-groom', firstName);
    setText('.o-bride', secondName);
    setText('#c-intro', cfg.intro); setText('#m-intro', cfg.intro); setText('#letterIntro', cfg.intro);
    setText('#c-invite', cfg.invite); setText('#m-invite', cfg.invite);
    setText('#message', cfg.message);
    $('#msgCard').hidden = !(cfg.message || '').trim();
    setText('#closing', cfg.closing);
    setText('#openBtn', cfg.lOpen || 'Tap the seal to open');
    setText('#l-saveDate', cfg.lSaveTheDate || (rtl ? 'احفظوا التاريخ' : 'Save the Date'));
    setText('#l-count', cfg.lCount || 'Counting Down');
    setText('#l-prog', cfg.lProg || 'The Evening');
    setText('#l-rsvp', cfg.lRsvp || 'Contact');
    setText('#l-wishes', cfg.lWishes || 'Wishes & Blessings');
    setText('#l-wishesSub', cfg.lWishesSub || '');
    setText('#countDone', cfg.lDone || 'The celebration has begun!');

    $('#lblDays').textContent = rtl ? 'أيام' : 'Days';
    $('#lblHours').textContent = rtl ? 'ساعات' : 'Hours';
    $('#lblMins').textContent = rtl ? 'دقائق' : 'Minutes';
    $('#lblSecs').textContent = rtl ? 'ثوانٍ' : 'Seconds';
    $('#lblWishName').textContent = rtl ? 'الاسم' : 'Your Name';
    $('#lblWishMsg').textContent = rtl ? 'رسالة التهنئة' : 'Your Wish';
    $('#wishSubmit').textContent = rtl ? 'إرسال التهنئة' : 'Send Wish';

    var photoUrl = safeMediaUrl(cfg.photo);
    var hasPhoto = !!photoUrl;
    var photoWidths = { small: '176px', medium: '236px', large: '296px' };
    var photoPositions = { top: '50% 15%', center: '50% 50%', bottom: '50% 85%' };
    var photoFilters = {
      none: 'none',
      warm: 'sepia(0.18) saturate(1.12) contrast(1.03)',
      bw: 'grayscale(1) contrast(1.08)',
      vintage: 'sepia(0.32) contrast(0.95) brightness(1.03)',
      soft: 'contrast(0.94) brightness(1.06) saturate(0.92)'
    };
    r.setProperty('--photo-w', photoWidths[cfg.photoSize || 'medium'] || '236px');
    r.setProperty('--photo-pos', photoPositions[cfg.photoPosition || 'center'] || '50% 50%');
    r.setProperty('--photo-zoom', String(cfg.photoZoom || 1));
    r.setProperty('--photo-filter', photoFilters[cfg.photoFilter || 'none'] || 'none');

    $('#photoWrap').hidden = !hasPhoto;
    if (hasPhoto) {
      $('#photo').src = photoUrl;
      var cap = (cfg.photoCaption || '').trim();
      $('#photoCap').hidden = !cap;
      $('#photoCap').textContent = cap;
    }
    var showCoverPic = hasPhoto && !!cfg.photoOnCover;
    $('#coverAvatarWrap').hidden = !showCoverPic;
    if (showCoverPic) $('#coverAvatar').src = photoUrl;
    var envTopUi = $('#envTopUi');
    if (envTopUi) {
      envTopUi.classList.toggle('has-avatar', showCoverPic);
      envTopUi.classList.toggle('has-parents', hasCoverParents);
    }

    var d = parseDateTime(W.date, W.time);
    var loc = rtl ? 'ar-EG' : 'en-US';
    $('#letterDate').textContent = d ? d.toLocaleDateString(loc, { month: 'long', day: 'numeric', year: 'numeric' }) : '';

    renderCalendarBox();

    // Multi-Event Cards with Embedded Google Maps Location Window (preserves map iframes during live typing!)
    var evBox = $('#eventsSection');
    var events = Array.isArray(cfg.events) ? cfg.events : [];
    var evSig = JSON.stringify({
      events: events,
      date: W.date, time: W.time, groom: W.groom, bride: W.bride, brideFirst: !!cfg.brideFirst,
      lEvents: cfg.lEvents, lMap: cfg.lMap, lCal: cfg.lCal, rtl: cfg.rtl
    });
    if (evBox.dataset.sig !== evSig) {
      var prevMaps = {};
      evBox.querySelectorAll('.map-window iframe').forEach(function (ifr) {
        if (ifr.dataset.embed) prevMaps[ifr.dataset.embed] = ifr;
      });
      evBox.dataset.sig = evSig;
      evBox.textContent = '';
      evBox.hidden = !events.length;
      events.forEach(function (ev) {
        var card = document.createElement('article');
        card.className = 'event-card reveal' + (isOpened ? ' in-view' : '');
        var icon = document.createElement('div');
        icon.className = 'event-icon';
        icon.innerHTML = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/></svg>';
        var ey = document.createElement('p'); ey.className = 'eyebrow'; ey.textContent = cfg.lEvents || 'Venue & Location';
        var h3 = document.createElement('h3'); h3.textContent = ev.title || 'Celebration';
        card.appendChild(icon); card.appendChild(ey); card.appendChild(h3);

        var ed = parseDateTime(ev.date || W.date, ev.time || W.time);
        if (ed) {
          var dtP = document.createElement('p'); dtP.className = 'event-meta';
          dtP.textContent = ed.toLocaleDateString(loc, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) +
            ' · ' + ed.toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit' });
          card.appendChild(dtP);
        }
        if (ev.venue) { var vP = document.createElement('p'); vP.className = 'event-meta'; vP.textContent = ev.venue; card.appendChild(vP); }
        if (ev.address) { var aP = document.createElement('p'); aP.className = 'event-sub'; aP.textContent = ev.address; card.appendChild(aP); }
        if (ev.dressCode) { var dc = document.createElement('span'); dc.className = 'dress-pill'; dc.textContent = ev.dressCode; card.appendChild(dc); }

        // Interactive Google Maps Location Window (reuse existing iframe if URL unchanged!)
        var embedUrl = buildMapEmbedUrl(ev);
        if (embedUrl) {
          var mapWin = document.createElement('div');
          mapWin.className = 'map-window';
          var ifr = prevMaps[embedUrl];
          if (!ifr) {
            ifr = document.createElement('iframe');
            ifr.src = embedUrl;
            ifr.dataset.embed = embedUrl;
            ifr.loading = 'lazy';
            ifr.referrerPolicy = 'no-referrer-when-downgrade';
            ifr.allowFullscreen = true;
          }
          ifr.title = (ev.venue || ev.title || 'Location') + ' Map';
          mapWin.appendChild(ifr);
          card.appendChild(mapWin);
        }

        var row = document.createElement('div'); row.className = 'row';
        if (ev.mapsUrl || ev.venue || ev.address) {
          var mapA = document.createElement('a');
          mapA.className = 'btn solid'; mapA.target = '_blank'; mapA.rel = 'noopener noreferrer';
          mapA.textContent = cfg.lMap || 'Open in Google Maps';
          mapA.href = /^https?:\\/\\//i.test(ev.mapsUrl || '')
            ? ev.mapsUrl
            : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(((ev.venue || '') + ' ' + (ev.address || '')).trim());
          row.appendChild(mapA);
        }
        if (ed) {
          var calA = document.createElement('a');
          calA.className = 'btn'; calA.target = '_blank'; calA.rel = 'noopener noreferrer';
          calA.textContent = cfg.lCal || 'Add to Calendar';
          var end = new Date(ed.getTime() + 4 * 3600 * 1000);
          calA.href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' +
            encodeURIComponent(firstName + ' & ' + secondName + ' — ' + (ev.title || 'Wedding')) +
            '&dates=' + calFmt(ed) + '/' + calFmt(end) +
            '&location=' + encodeURIComponent(((ev.venue || '') + ', ' + (ev.address || '')).trim()) +
            '&details=' + encodeURIComponent(cfg.message || '');
          row.appendChild(calA);
        }
        if (row.childNodes.length) card.appendChild(row);
        evBox.appendChild(card);
      });
    }

    // Program
    var prog = $('#prog'); prog.textContent = '';
    var lines = (cfg.schedule || '').split('\\n').map(function (x) { return x.trim(); }).filter(Boolean);
    lines.forEach(function (ln) {
      var li = document.createElement('li');
      var i = ln.indexOf('|');
      var t = document.createElement('time'); var s = document.createElement('span');
      if (i > -1) { t.textContent = ln.slice(0, i).trim(); s.textContent = ln.slice(i + 1).trim(); }
      else { t.textContent = ''; s.textContent = ln; }
      li.appendChild(t); li.appendChild(s); prog.appendChild(li);
    });
    $('#progCard').hidden = !lines.length;

    var musicUrl = safeMediaUrl(cfg.music);
    if (musicUrl) { if (bgm.getAttribute('src') !== musicUrl) bgm.src = musicUrl; }
    else { bgm.pause(); bgm.removeAttribute('src'); }
    musicUi();

    $('#wishesCard').hidden = !cfg.enableWishes;
    renderRsvpState();
    tick();
    if (isOpened) observeReveals();
  }

  function tick() {
    var d = parseDateTime(W.date, W.time);
    var box = $('#countCard');
    if (!d) { box.hidden = true; return; }
    box.hidden = false;
    var ms = d.getTime() - Date.now();
    if (ms <= 0) { $('#countGrid').hidden = true; $('#countDone').hidden = false; return; }
    $('#countGrid').hidden = false; $('#countDone').hidden = true;
    var s = Math.floor(ms / 1000);
    $('#cd').textContent = Math.floor(s / 86400);
    $('#ch').textContent = Math.floor(s % 86400 / 3600);
    $('#cm').textContent = Math.floor(s % 3600 / 60);
    $('#cs').textContent = s % 60;
  }
  setInterval(tick, 1000);

  if (PREVIEW) {
    window.addEventListener('message', function (ev) {
      if (ev.origin !== window.location.origin) return;
      if (!ev.data || !ev.data.type) return;
      if (ev.data.type === 'PREVIEW_UPDATE' && ev.data.wedding && typeof ev.data.wedding === 'object' && ev.data.wedding.config && typeof ev.data.wedding.config === 'object') {
        W = ev.data.wedding;
        render();
      } else if (ev.data.type === 'PREVIEW_VIEW') {
        if (ev.data.view === 'cover') showCover();
        else openInv(true);
      } else if (ev.data.type === 'PREVIEW_JUMP') {
        openInv(true);
        var targetId = ev.data.target;
        requestAnimationFrame(function () {
          var el = document.getElementById(targetId);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
      } else if (ev.data.type === 'REPLAY_ANIMATION') {
        showCover();
        setTimeout(function () { openInv(false); }, 320);
      }
    });
  }

  // Keep 1:1 envelope proportions sharp on viewport resize / Phone↔Wide switch
  var resizeRaf = null;
  window.addEventListener('resize', function () {
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(renderEnvelopeArt);
  });

  render();
})();
</script>
</body>
</html>`;
}

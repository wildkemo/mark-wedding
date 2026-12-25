import { sanitizeFont, sanitizeHexColor, type Rsvp, type Wedding, type Wish } from '../types';
import { escapeHtml, safeJsonForScript } from '../html';

export function renderCoupleDashboard(wedding: Wedding, rsvps: Rsvp[], wishes: Wish[]): string {
  const attendingList = rsvps.filter((r) => r.attending);
  const declinedList = rsvps.filter((r) => !r.attending);
  const totalSeats = attendingList.reduce((acc, r) => acc + (r.guestCount || 0), 0);
  const cfg = wedding.config;
  const safeFont = sanitizeFont(cfg.nameFont, 'Cormorant Garamond');
  const safeBg = sanitizeHexColor(cfg.bgColor, '#243a54');
  const safeAccent = sanitizeHexColor(cfg.accent, '#9d7b48');
  const safeInk = sanitizeHexColor(cfg.ink, '#f7f2e8');
  const fontParam = encodeURIComponent(safeFont).replace(/%20/g, '+');

  const rsvpRowsHtml = rsvps.length
    ? rsvps
        .map(
          (r) => `<tr>
            <td><strong>${escapeHtml(r.guestName)}</strong></td>
            <td><span class="badge ${r.attending ? 'yes' : 'no'}">${r.attending ? 'Attending' : 'Declined'}</span></td>
            <td>${r.attending ? r.guestCount : '—'}</td>
            <td>${escapeHtml(r.note || '—')}</td>
            <td class="muted">${escapeHtml((r.updatedAt || r.createdAt || '').slice(0, 10))}</td>
          </tr>`
        )
        .join('')
    : `<tr><td colspan="5" class="empty">No attendance responses received yet.</td></tr>`;

  const wishesHtml = wishes.length
    ? wishes
        .map(
          (w) => `<article class="wish">
            <div class="wish-head">
              <strong>${escapeHtml(w.authorName)}</strong>
              <span class="muted">${escapeHtml((w.createdAt || '').slice(0, 10))}</span>
            </div>
            <p>${escapeHtml(w.message)}</p>
          </article>`
        )
        .join('')
    : `<p class="empty">No wishes received yet.</p>`;

  const csvData = safeJsonForScript(
    rsvps.map((r) => ({
      name: r.guestName,
      status: r.attending ? 'Attending' : 'Declined',
      guests: r.attending ? r.guestCount : 0,
      note: r.note,
      date: (r.updatedAt || r.createdAt || '').slice(0, 10),
    }))
  );

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(wedding.groom)} &amp; ${escapeHtml(wedding.bride)} — Guest Responses</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${fontParam}&family=Cormorant+Garamond:wght@500;600&family=Montserrat:wght@400;500;600&display=swap">
  <style>
    :root {
      --theme-bg: ${safeBg};
      --theme-accent: ${safeAccent};
      --theme-ink: ${safeInk};
      --theme-font: '${safeFont}', Georgia, serif;
    }
    * { box-sizing: border-box; }
    html, body {
      max-width: 100%;
      overflow-x: hidden;
      scrollbar-width: none;
      -ms-overflow-style: none;
    }
    html::-webkit-scrollbar, body::-webkit-scrollbar { display: none; }
    body {
      margin: 0;
      background: #f6f3ee;
      color: #231f1b;
      font-family: 'Montserrat', system-ui, sans-serif;
      line-height: 1.55;
      -webkit-font-smoothing: antialiased;
    }
    .banner {
      background: var(--theme-bg);
      color: var(--theme-ink);
      padding: 36px 20px 32px;
      border-bottom: 2px solid var(--theme-accent);
      text-align: center;
    }
    .banner-in { max-width: 960px; margin: 0 auto; display: grid; gap: 10px; justify-items: center; }
    .eyebrow { margin: 0; font-size: .72rem; letter-spacing: .24em; text-transform: uppercase; color: var(--theme-accent); }
    .banner h1 { font-family: var(--theme-font); font-size: clamp(2.2rem, 6vw, 3.4rem); font-weight: 500; margin: 0; line-height: 1.1; }
    .banner-actions { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; margin-top: 8px; }
    .btn {
      display: inline-flex; align-items: center; gap: 8px; padding: 10px 18px;
      border-radius: 999px; border: 1px solid currentColor; background: transparent;
      color: inherit; font: inherit; font-size: .84rem; font-weight: 500; cursor: pointer; text-decoration: none;
      transition: transform .18s ease, opacity .18s ease;
    }
    .btn:hover { transform: translateY(-1px); opacity: .82; }
    .btn.solid { background: var(--theme-accent); color: #fff; border-color: var(--theme-accent); }

    .wrap { max-width: 960px; margin: 0 auto; padding: 28px 18px 64px; display: grid; gap: 22px; }
    .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; }
    .stat {
      background: #fff; border: 1px solid #e7e1d6; border-radius: 14px; padding: 18px 20px;
      display: grid; gap: 4px; box-shadow: 0 6px 20px rgba(35, 31, 27, 0.04);
    }
    .stat span { font-size: .72rem; text-transform: uppercase; letter-spacing: .14em; color: #746b61; font-weight: 600; }
    .stat strong { font-family: 'Cormorant Garamond', Georgia, serif; font-size: 2.3rem; line-height: 1.05; color: var(--theme-accent); }
    .panel {
      background: #fff; border: 1px solid #e7e1d6; border-radius: 14px; padding: 22px;
      display: grid; gap: 14px; box-shadow: 0 6px 20px rgba(35, 31, 27, 0.04);
    }
    .panel h2 { margin: 0; font-family: 'Cormorant Garamond', Georgia, serif; font-size: 1.7rem; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: .92rem; }
    th, td { text-align: left; padding: 12px 10px; border-bottom: 1px solid #f0ebe2; }
    th { font-size: .7rem; text-transform: uppercase; letter-spacing: .12em; color: #746b61; }
    .badge { display: inline-block; padding: 4px 11px; border-radius: 999px; font-size: .76rem; font-weight: 600; }
    .badge.yes { background: #e3f5ea; color: #17643a; }
    .badge.no { background: #fbe9e7; color: #9c2b23; }
    .muted { color: #787066; font-size: .84rem; }
    .empty { text-align: center; color: #787066; padding: 24px 8px; }
    .wishes { display: grid; gap: 12px; }
    .wish { padding: 16px 18px; border: 1px solid #ece6db; border-radius: 10px; background: #fcfaf6; }
    .wish-head { display: flex; justify-content: space-between; gap: 8px; margin-bottom: 6px; }
    .wish p { margin: 0; white-space: pre-line; }
  </style>
</head>
<body>
  <header class="banner">
    <div class="banner-in">
      <p class="eyebrow">Couple Read-Only Dashboard</p>
      <h1>${escapeHtml(wedding.groom)} &amp; ${escapeHtml(wedding.bride)}</h1>
      <div class="banner-actions">
        <a class="btn" href="/w/${encodeURIComponent(wedding.slug)}" target="_blank" rel="noopener noreferrer">View Invitation</a>
        <button class="btn solid" id="csvBtn" type="button">Export Attendance (CSV)</button>
      </div>
    </div>
  </header>

  <div class="wrap">
    <section class="stats">
      <div class="stat"><span>Confirmed Seats</span><strong>${totalSeats}</strong></div>
      <div class="stat"><span>Attending Replies</span><strong>${attendingList.length}</strong></div>
      <div class="stat"><span>Declined</span><strong>${declinedList.length}</strong></div>
      <div class="stat"><span>Guest Wishes</span><strong>${wishes.length}</strong></div>
    </section>

    <section class="panel">
      <h2>Guest Attendance</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Guest</th><th>Status</th><th>Seats</th><th>Note</th><th>Date</th></tr></thead>
          <tbody>${rsvpRowsHtml}</tbody>
        </table>
      </div>
    </section>

    <section class="panel">
      <h2>Wishes &amp; Blessings</h2>
      <div class="wishes">${wishesHtml}</div>
    </section>
  </div>
  <script>
    (function () {
      var ROWS = ${csvData};
      document.getElementById('csvBtn').addEventListener('click', function () {
        var header = ['Name', 'Status', 'Guests', 'Note', 'Date'];
        var lines = [header.join(',')].concat(ROWS.map(function (r) {
          return [r.name, r.status, r.guests, r.note, r.date].map(function (v) {
            var s = String(v == null ? '' : v);
            if (/^[=+\\-@\\t\\r]/.test(s)) s = "'" + s;
            return '"' + s.replace(/"/g, '""') + '"';
          }).join(',');
        }));
        var blob = new Blob([lines.join('\\n')], { type: 'text/csv;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = ${safeJsonForScript(`${wedding.slug}-attendance.csv`)};
        a.click();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      });
    })();
  </script>
</body>
</html>`;
}

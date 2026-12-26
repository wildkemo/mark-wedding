export function renderAdminLoginPage(): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>Admin Login — Wedding Studio</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap">
  <style>
    * { box-sizing: border-box; }
    html, body { height: 100%; margin: 0; }
    body {
      display: grid; place-items: center; padding: 20px;
      background:
        radial-gradient(60% 45% at 50% 0%, rgba(181, 146, 86, .24), transparent 70%),
        radial-gradient(50% 40% at 100% 100%, rgba(181, 146, 86, .14), transparent 70%),
        #111822;
      color: #f6f3ec;
      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    }
    .box {
      width: min(400px, 100%); background: #ffffff; color: #161e29;
      padding: 38px 30px; border-radius: 20px; box-shadow: 0 32px 80px rgba(0,0,0,.45);
      display: grid; gap: 18px;
    }
    .badge {
      width: 48px; height: 48px; border-radius: 14px; background: #fbf6ed; color: #9d7b48;
      display: grid; place-items: center; border: 1px solid #eadcc5;
    }
    h1 { margin: 12px 0 0; font-family: 'Cormorant Garamond', Georgia, serif; font-size: 2rem; line-height: 1.1; }
    p { margin: 4px 0 0; color: #5f6b7a; font-size: .9rem; }
    label { display: grid; gap: 6px; font-size: .82rem; font-weight: 600; color: #344054; }
    input {
      width: 100%; padding: 12px 14px; border: 1.5px solid #e2e6ec; border-radius: 11px; font-size: 16px;
      transition: border-color .18s, box-shadow .18s;
    }
    input:focus { border-color: #9d7b48; box-shadow: 0 0 0 3px rgba(157,123,72,.14); outline: none; }
    button {
      padding: 13px 16px; border: 0; border-radius: 11px; background: #182334; color: #fff;
      font-size: 14.5px; font-weight: 600; cursor: pointer; transition: transform .15s, background .15s;
    }
    button:hover { background: #22324a; }
    button:active { transform: scale(.985); }
    button:disabled { opacity: .6; }
    .err { color: #c43227; font-size: .86rem; min-height: 1.2em; }
  </style>
</head>
<body>
  <form class="box" id="loginForm">
    <div>
      <div class="badge" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
        </svg>
      </div>
      <h1>Wedding Studio</h1>
      <p>Sign in with your admin password to design and manage invitations.</p>
    </div>
    <label>Admin Password
      <input type="password" id="pw" required autofocus autocomplete="current-password" placeholder="Enter password">
    </label>
    <div class="err" id="err"></div>
    <button type="submit" id="btn">Sign In to Studio</button>
  </form>
  <script>
    document.getElementById('loginForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = document.getElementById('btn');
      var err = document.getElementById('err');
      btn.disabled = true; err.textContent = '';
      fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: document.getElementById('pw').value })
      }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          if (res.ok) { location.reload(); return; }
          btn.disabled = false;
          err.textContent = res.d.error || 'Incorrect password';
        }).catch(function () {
          btn.disabled = false;
          err.textContent = 'Connection error';
        });
    });
  </script>
</body>
</html>`;
}

export function renderAdminDashboardPage(): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>Wedding Studio — Admin Dashboard</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alex+Brush&family=Allura&family=Amiri:wght@400;700&family=Aref+Ruqaa:wght@400;700&family=Bodoni+Moda:wght@500&family=Cairo:wght@400;600&family=Cinzel:wght@500&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=EB+Garamond:wght@400;500&family=Great+Vibes&family=Italiana&family=Jost:wght@400;500&family=Lora:wght@400;500&family=Montserrat:wght@400;500;600&family=Pinyon+Script&family=Playfair+Display:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Reem+Kufi:wght@500&family=Tajawal:wght@400;500&display=swap">
  <style>
    :root {
      --bg: #f5f4f0;
      --surface: #ffffff;
      --surface-2: #faf9f6;
      --ink: #151c26;
      --sub: #667085;
      --line: #e6e4dc;
      --line-strong: #d4d0c5;
      --accent: #182334;
      --gold: #9d7b48;
      --gold-soft: #faf4e8;
      --gold-ring: rgba(157, 123, 72, .18);
      --danger: #c43227;
      --ok: #157347;
    }
    * { box-sizing: border-box; }
    [hidden] { display: none !important; }
    html, body {
      width: 100%;
      max-width: 100%;
      overflow-x: clip;
      scrollbar-width: none;
      -ms-overflow-style: none;
    }
    html::-webkit-scrollbar, body::-webkit-scrollbar,
    .rail::-webkit-scrollbar, .editor-pane::-webkit-scrollbar,
    .data-pane::-webkit-scrollbar, .mobile-subbar::-webkit-scrollbar,
    .modal::-webkit-scrollbar {
      display: none;
    }
    .rail, .editor-pane, .data-pane, .mobile-subbar, .modal {
      scrollbar-width: none;
      -ms-overflow-style: none;
    }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--ink);
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      font-size: 13.5px;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }
    button, input, select, textarea { font: inherit; max-width: 100%; }
    input[type="file"], input[type="range"] { width: 100%; min-width: 0; max-width: 100%; }
    svg.ic { width: 16px; height: 16px; flex-shrink: 0; stroke: currentColor; fill: none; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }

    /* Top Bar */
    .topbar {
      position: sticky; top: 0; z-index: 30;
      height: 60px; width: 100%; max-width: 100%; overflow: hidden;
      background: rgba(255,255,255,.94);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid var(--line);
      padding: 0 20px; display: flex; align-items: center; justify-content: space-between; gap: 12px;
    }
    .brand { display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1 1 auto; overflow: hidden; }
    .brand-mark {
      width: 32px; height: 32px; border-radius: 9px; background: var(--gold-soft); color: var(--gold);
      border: 1px solid #eadcc5; display: grid; place-items: center; flex-shrink: 0;
    }
    .brand-title {
      font-family: 'Cormorant Garamond', Georgia, serif; font-size: 1.42rem; font-weight: 600;
      color: var(--accent); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0;
    }
    .save-pill {
      display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 999px;
      font-size: 11.5px; font-weight: 600; background: #ecfdf3; color: #067647; border: 1px solid #abefc6;
      flex-shrink: 0;
    }
    .save-pill.dirty { background: #fffaeb; color: #b54708; border-color: #fedf89; }
    .save-pill i { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
    .actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }

    /* Buttons */
    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      min-height: 36px; padding: 7px 14px; border-radius: 10px;
      border: 1px solid var(--line); background: var(--surface); color: var(--ink);
      cursor: pointer; text-decoration: none; font-weight: 600; font-size: 12.5px;
      transition: background .15s, border-color .15s, transform .12s, box-shadow .15s;
      white-space: nowrap;
    }
    .btn:hover { background: var(--surface-2); border-color: var(--line-strong); }
    .btn:active { transform: scale(.98); }
    .btn.primary { background: var(--accent); color: #fff; border-color: var(--accent); }
    .btn.primary:hover { background: #23334b; }
    .btn.gold { background: var(--gold); color: #fff; border-color: var(--gold); box-shadow: 0 4px 12px rgba(157,123,72,.22); }
    .btn.gold:hover { filter: brightness(1.06); }
    .btn.danger { color: var(--danger); border-color: #f4cdc9; }
    .btn.danger:hover { background: #fef3f2; }
    .btn.sm { min-height: 32px; padding: 5px 11px; font-size: 12px; border-radius: 8px; }
    .btn.icon-only { padding: 6px; width: 32px; height: 32px; }
    .btn:disabled { opacity: .5; cursor: not-allowed; transform: none; }

    /* ========== WEDDINGS GALLERY HOME ========== */
    .container { max-width: 1180px; margin: 0 auto; padding: 30px 20px 84px; }
    .home-hero {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 16px;
      margin-bottom: 24px;
    }
    .home-hero > div { min-width: 0; max-width: 100%; }
    .home-hero h1 { margin: 0; font-family: 'Cormorant Garamond', Georgia, serif; font-size: 2.2rem; line-height: 1.05; overflow-wrap: anywhere; }
    .home-hero p { margin: 4px 0 0; color: var(--sub); font-size: 13.5px; }
    .search-input {
      width: min(280px, 100%); min-width: 0; padding: 9px 13px; border: 1px solid var(--line); border-radius: 10px;
      background: var(--surface); font-size: 13px;
    }
    .search-input:focus { border-color: var(--gold); outline: none; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(310px, 100%), 1fr)); gap: 18px; }
    .w-card {
      min-width: 0; max-width: 100%;
      background: var(--surface); border: 1px solid var(--line); border-radius: 18px; overflow: hidden;
      display: grid; box-shadow: 0 2px 12px rgba(21, 28, 38, .04);
      transition: transform .22s cubic-bezier(.22,1,.36,1), box-shadow .22s ease;
    }
    .w-card:hover { transform: translateY(-3px); box-shadow: 0 16px 34px rgba(21, 28, 38, .09); }
    .w-thumb {
      position: relative; padding: 24px 20px 18px; display: grid; place-items: center; gap: 10px;
      text-align: center; border-bottom: 1px solid var(--line);
    }
    .mini-env {
      width: 146px; height: 96px; border-radius: 8px; position: relative;
      display: grid; place-items: center;
      box-shadow: 0 10px 24px rgba(0,0,0,.18);
      border: 1px solid rgba(255,255,255,.25);
      overflow: hidden;
    }
    .mini-env-flap {
      position: absolute; top: 0; left: 0; right: 0; height: 56%;
      clip-path: polygon(0 0, 100% 0, 50% 100%);
      background: rgba(0,0,0,.12);
    }
    .mini-seal {
      position: relative; z-index: 2; width: 32px; height: 32px; border-radius: 50%;
      display: grid; place-items: center; font-family: 'Cormorant Garamond', serif; font-style: italic;
      font-size: 11px; font-weight: 700; box-shadow: 0 3px 8px rgba(0,0,0,.25);
    }
    .w-thumb h2 { margin: 2px 0 0; font-size: 1.75rem; font-weight: 400; line-height: 1.1; max-width: 100%; overflow-wrap: anywhere; }
    .w-slug { font-size: 11.5px; opacity: .78; max-width: 100%; overflow-wrap: anywhere; }
    .w-date-pill {
      position: absolute; top: 12px; right: 12px; padding: 3px 10px; border-radius: 999px;
      font-size: 11px; font-weight: 600; background: rgba(255,255,255,.18); backdrop-filter: blur(4px);
    }
    .w-body { padding: 14px 18px 18px; display: grid; gap: 14px; min-width: 0; }
    .w-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; background: var(--surface-2); padding: 10px 6px; border-radius: 12px; text-align: center; border: 1px solid var(--line); min-width: 0; }
    .w-stats > div { min-width: 0; }
    .w-stats b { display: block; font-size: 1rem; color: var(--accent); }
    .w-stats span { font-size: 10px; color: var(--sub); font-weight: 600; text-transform: uppercase; letter-spacing: .02em; display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .w-btns { display: flex; flex-wrap: wrap; gap: 6px; }
    .empty-box {
      background: var(--surface); border: 1.5px dashed var(--line-strong); border-radius: 20px;
      padding: 64px 20px; text-align: center; display: grid; gap: 12px; justify-items: center;
    }

    /* ========== DESKTOP STUDIO LAYOUT ========== */
    #workspaceView { width: 100%; max-width: 100%; overflow-x: clip; }
    .studio {
      display: grid;
      grid-template-columns: 204px minmax(340px, 460px) minmax(360px, 1fr);
      height: calc(100vh - 60px);
      width: 100%;
      max-width: 100%;
    }
    .studio > * { min-width: 0; }
    .studio.full-pane { grid-template-columns: 204px minmax(0, 1fr); }

    /* Left Navigation Rail */
    .rail {
      background: var(--surface); border-right: 1px solid var(--line);
      padding: 16px 12px; display: flex; flex-direction: column; gap: 3px; overflow-y: auto;
    }
    .rail-label {
      font-size: 10.5px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;
      color: var(--sub); padding: 12px 10px 5px;
    }
    .rail-btn {
      display: flex; align-items: center; gap: 10px; width: 100%; padding: 9px 11px;
      border: 0; border-radius: 10px; background: transparent; color: #475467;
      font-weight: 600; font-size: 13px; cursor: pointer; text-align: left;
      transition: background .15s, color .15s;
    }
    .rail-btn:hover { background: var(--surface-2); color: var(--ink); }
    .rail-btn.active { background: var(--gold-soft); color: var(--gold); }
    .rail-btn .count-tag {
      margin-left: auto; font-size: 11px; padding: 1px 7px; border-radius: 999px;
      background: #f2f4f7; color: var(--sub);
    }
    .rail-btn.active .count-tag { background: var(--gold-ring); color: var(--gold); }

    /* Middle Inspector Pane */
    .editor-pane {
      min-width: 0; max-width: 100%;
      overflow-y: auto; overflow-x: hidden; padding: 22px 22px 100px; background: var(--surface);
      border-right: 1px solid var(--line);
    }
    .sec-view { min-width: 0; max-width: 100%; }
    .sec-head { margin: 0 0 18px; padding-bottom: 12px; border-bottom: 1px solid var(--line); }
    .sec-head h2 { margin: 0; font-size: 1.12rem; font-weight: 700; color: var(--accent); overflow-wrap: anywhere; }
    .sec-head p { margin: 3px 0 0; font-size: 12.5px; color: var(--sub); overflow-wrap: anywhere; }

    /* Right Live Preview Stage */
    .preview-pane {
      min-width: 0; max-width: 100%;
      background: #eae8e1;
      background-image: radial-gradient(rgba(21,28,38,.08) 1px, transparent 1px);
      background-size: 20px 20px;
      display: flex; flex-direction: column; align-items: center; padding: 14px 16px 20px; gap: 12px;
      overflow: hidden;
    }
    .preview-bar {
      max-width: 100%;
      display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px;
      background: rgba(255,255,255,.94); padding: 6px 10px; border-radius: 16px;
      border: 1px solid var(--line); box-shadow: 0 6px 20px rgba(21,28,38,.07);
    }
    .seg { display: inline-flex; flex-wrap: wrap; justify-content: center; max-width: 100%; background: #f2f1ec; padding: 3px; border-radius: 16px; gap: 2px; }
    .seg button {
      border: 0; background: transparent; padding: 5px 12px; border-radius: 999px;
      font-size: 12px; font-weight: 600; color: var(--sub); cursor: pointer; transition: all .15s;
    }
    .seg button.active { background: var(--surface); color: var(--ink); box-shadow: 0 1px 4px rgba(0,0,0,.09); }
    .phone-frame {
      width: min(392px, 100%);
      flex: 1; min-height: 0;
      background: #14181f;
      border-radius: 38px;
      padding: 11px;
      box-shadow: 0 32px 72px rgba(15, 23, 36, .26), inset 0 0 0 1px rgba(255,255,255,.12);
      display: flex; flex-direction: column; position: relative;
      transition: width .3s cubic-bezier(.22, 1, .36, 1);
    }
    .phone-notch {
      position: absolute; top: 18px; left: 50%; transform: translateX(-50%);
      width: 96px; height: 22px; background: #14181f; border-radius: 999px; z-index: 5; pointer-events: none;
    }
    .phone-frame.wide { width: min(560px, 100%); border-radius: 22px; }
    .phone-frame.wide .phone-notch { display: none; }
    .phone-frame iframe { width: 100%; height: 100%; border: 0; border-radius: 28px; background: #f7f2ea; }
    .phone-frame.wide iframe { border-radius: 14px; }

    /* Form Controls */
    .group-title {
      margin: 20px 0 8px; font-size: 11px; font-weight: 700; text-transform: uppercase;
      letter-spacing: .12em; color: var(--sub);
    }
    .field { display: grid; gap: 5px; margin: 11px 0; min-width: 0; }
    .field label { font-size: 12px; font-weight: 600; color: #344054; }
    .field input:not([type=color]):not([type=range]):not([type=checkbox]), .field select, .field textarea {
      width: 100%; min-width: 0; padding: 9px 12px; border: 1.5px solid #e2e0d8; border-radius: 10px;
      background: #fff; color: var(--ink); font-size: 13.5px; transition: border-color .15s, box-shadow .15s;
    }
    .field input:focus, .field select:focus, .field textarea:focus {
      border-color: var(--gold); box-shadow: 0 0 0 3px var(--gold-ring); outline: none;
    }
    .field textarea { min-height: 86px; resize: vertical; }
    .field input[type=color] { width: 100%; height: 38px; padding: 3px; border: 1.5px solid #e2e0d8; border-radius: 10px; background: #fff; cursor: pointer; }
    .two { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 10px; }

    /* Visual Evening Schedule Builder */
    .sched-list { display: grid; gap: 8px; margin: 8px 0 10px; min-width: 0; max-width: 100%; }
    .sched-row {
      display: grid; grid-template-columns: 108px minmax(0, 1fr) auto; gap: 8px; align-items: center;
      padding: 8px 10px; border: 1px solid var(--line); border-radius: 11px; background: var(--surface-2);
      min-width: 0; max-width: 100%;
    }
    .sched-row input {
      width: 100%; min-width: 0; padding: 7px 9px; border: 1.5px solid #e2e0d8; border-radius: 8px;
      background: #fff; color: var(--ink); font-size: 13px;
    }
    .sched-row input:focus { border-color: var(--gold); outline: none; }
    .sched-acts { display: flex; gap: 4px; align-items: center; flex-wrap: wrap; }
    .check-card {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      padding: 12px 14px; border: 1px solid var(--line); border-radius: 12px; margin: 10px 0;
      background: var(--surface-2); cursor: pointer; min-width: 0; max-width: 100%;
    }
    .check-card > div { min-width: 0; flex: 1 1 auto; }
    .check-card span { font-weight: 600; font-size: 13px; overflow-wrap: anywhere; }
    .check-card small { display: block; color: var(--sub); font-size: 11.5px; font-weight: 400; overflow-wrap: anywhere; }
    .check-card input { width: 18px; height: 18px; accent-color: var(--gold); cursor: pointer; flex-shrink: 0; }
    .hint { font-size: 12px; color: var(--sub); margin: 4px 0 0; overflow-wrap: anywhere; }

    /* Live Font Preview Box */
    .font-preview-box {
      padding: 16px 18px; border-radius: 14px; border: 1px solid var(--line);
      text-align: center; margin: 6px 0 14px; display: grid; gap: 4px;
      transition: background .2s, color .2s; min-width: 0; max-width: 100%; overflow: hidden;
    }
    .font-preview-names { font-size: 2rem; line-height: 1.1; overflow-wrap: anywhere; }
    .font-preview-sub { font-size: 12px; opacity: .78; overflow-wrap: anywhere; }

    /* Mood Filter Chips & 18 Palette Grid */
    .mood-bar { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0 10px; }
    .mood-chip {
      padding: 5px 11px; border-radius: 999px; border: 1px solid var(--line);
      background: var(--surface-2); color: var(--sub); font-size: 11.5px; font-weight: 600; cursor: pointer;
    }
    .mood-chip.active { background: var(--accent); color: #fff; border-color: var(--accent); }
    .palette-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-bottom: 14px; }
    .pal {
      min-width: 0;
      display: flex; align-items: center; gap: 10px; padding: 9px 10px;
      border: 1.5px solid var(--line); border-radius: 12px; background: var(--surface);
      cursor: pointer; text-align: left; transition: border-color .15s, transform .12s, background .15s;
    }
    .pal > div:last-child { min-width: 0; overflow: hidden; }
    .pal:hover { border-color: var(--gold); transform: translateY(-1px); }
    .pal.active { border-color: var(--gold); background: var(--gold-soft); box-shadow: 0 0 0 2px var(--gold-ring); }
    .pal-dots { display: flex; flex-shrink: 0; }
    .pal-dots i { width: 18px; height: 18px; border-radius: 50%; border: 1.5px solid rgba(0,0,0,.14); margin-left: -6px; }
    .pal-dots i:first-child { margin-left: 0; }
    .pal strong { display: block; font-size: 12px; line-height: 1.2; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .pal span { display: block; font-size: 10.5px; color: var(--sub); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

    /* Visual SVG Style Selector Tiles */
    .tile-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin: 6px 0 14px; min-width: 0; max-width: 100%; }
    .tile-grid.cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .style-tile {
      min-width: 0; max-width: 100%; overflow: hidden;
      display: grid; justify-items: center; gap: 6px; padding: 11px 6px;
      border: 1.5px solid var(--line); border-radius: 12px; background: var(--surface);
      cursor: pointer; text-align: center; color: var(--sub);
      transition: border-color .15s, background .15s, color .15s, transform .12s;
    }
    .style-tile:hover { border-color: var(--gold); color: var(--ink); transform: translateY(-1px); }
    .style-tile.active { border-color: var(--gold); background: var(--gold-soft); color: var(--gold); box-shadow: 0 0 0 2px var(--gold-ring); }
    .style-tile svg { width: 40px; height: 28px; max-width: 100%; }
    .style-tile span { font-size: 11.5px; font-weight: 600; line-height: 1.2; max-width: 100%; overflow-wrap: anywhere; }

    /* Events & Media Cards */
    .ev-item {
      border: 1px solid var(--line); border-radius: 14px; padding: 15px; margin: 12px 0; background: var(--surface-2);
      min-width: 0; max-width: 100%; overflow: hidden;
    }
    .ev-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 8px; font-weight: 700; color: var(--accent); }
    .media-card {
      border: 1px solid var(--line); border-radius: 14px; padding: 15px; margin: 12px 0; background: var(--surface-2);
      display: grid; gap: 8px; min-width: 0; max-width: 100%; overflow: hidden;
    }
    .media-row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; min-width: 0; }
    .media-thumb { width: 58px; height: 58px; object-fit: cover; border-radius: 9px; border: 1px solid var(--line); }

    /* Data Panes (Guests, RSVPs, Wishes) */
    .data-pane { min-width: 0; max-width: 100%; overflow-y: auto; overflow-x: hidden; padding: 26px 28px 96px; }
    .panel {
      max-width: 960px; width: 100%; min-width: 0; overflow: hidden; background: var(--surface); border: 1px solid var(--line); border-radius: 16px;
      padding: 22px; display: grid; gap: 16px; box-shadow: 0 2px 12px rgba(21,28,38,.03);
    }
    .inline-form { display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-end; min-width: 0; max-width: 100%; }
    .inline-form .field { margin: 0; flex: 1 1 180px; min-width: 0; max-width: 100%; }
    .stats-bar { max-width: 960px; width: 100%; min-width: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(130px, 100%), 1fr)); gap: 10px; margin-bottom: 16px; }
    .stat-card { min-width: 0; overflow: hidden; background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 14px 16px; }
    .stat-card span { font-size: 10.5px; text-transform: uppercase; letter-spacing: .08em; color: var(--sub); font-weight: 700; display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .stat-card strong { font-family: 'Cormorant Garamond', Georgia, serif; font-size: 2rem; line-height: 1.1; color: var(--accent); }
    .row-list { display: grid; gap: 10px; min-width: 0; max-width: 100%; }
    .row-card {
      min-width: 0; max-width: 100%; overflow: hidden;
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px;
      padding: 14px 16px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface-2);
    }
    .row-card-main { display: grid; gap: 2px; min-width: 0; flex: 1 1 200px; overflow-wrap: anywhere; word-break: break-word; }
    .row-card-actions { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; max-width: 100%; }
    .badge { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 11.5px; font-weight: 600; max-width: 100%; }
    .badge.yes { background: #ecfdf3; color: #067647; }
    .badge.no { background: #fef3f2; color: #b42318; }
    .badge.pending { background: #f2f4f7; color: #475467; }

    /* Modals */
    .modal-bg {
      position: fixed; inset: 0; z-index: 80; background: rgba(15, 23, 36, .58);
      backdrop-filter: blur(4px);
      display: grid; place-items: center; padding: 16px;
    }
    .modal {
      width: min(460px, 100%); max-width: 100%; min-width: 0; max-height: 92dvh; overflow-y: auto; overflow-x: hidden; background: var(--surface); border-radius: 18px;
      padding: 24px; box-shadow: 0 32px 80px rgba(0,0,0,.32); display: grid; gap: 14px;
    }
    .modal h2 { margin: 0; font-family: 'Cormorant Garamond', Georgia, serif; font-size: 1.8rem; line-height: 1.1; overflow-wrap: anywhere; }
    .modal-foot { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; margin-top: 6px; }

    /* Mobile Bars */
    .mobile-subbar { display: none; }
    .mobile-bottom-nav { display: none; }
    .mobile-save-float { display: none; }

    .toast {
      position: fixed; z-index: 99; left: 50%; bottom: 78px; transform: translate3d(-50%, 16px, 0);
      max-width: calc(100vw - 28px); text-align: center;
      background: #151c26; color: #fff; padding: 10px 18px; border-radius: 999px; font-size: 13px; font-weight: 500;
      opacity: 0; pointer-events: none; transition: opacity .2s, transform .2s;
      box-shadow: 0 10px 28px rgba(0,0,0,.22);
    }
    .toast.show { opacity: 1; transform: translate3d(-50%, 0, 0); }

    @media (max-width: 1040px) {
      .topbar { padding: 0 12px; height: 56px; gap: 8px; }
      .topbar .save-pill { display: none !important; }
      .brand-title { font-size: 1.12rem; }
      .actions { gap: 6px; }
      .topbar .btn { padding: 6px 10px; font-size: 12px; min-height: 32px; }
      .hide-sm { display: none !important; }
      .studio, .studio.full-pane { grid-template-columns: minmax(0, 1fr); height: auto; min-height: calc(100vh - 56px); }
      .rail { display: none; }
      .editor-pane { border-right: 0; padding: 16px 14px 142px; }
      .data-pane { padding: 16px 14px 128px; }
      .panel { padding: 16px 14px; }
      .preview-pane { height: calc(100dvh - 118px); padding: 10px 10px 14px; }
      .preview-bar { width: 100%; padding: 6px 8px; }
      .seg button { padding: 5px 9px; font-size: 11.5px; }
      .phone-frame { border-radius: 24px; padding: 7px; width: 100%; }
      .phone-notch { display: none; }
      .phone-frame iframe { border-radius: 18px; }

      .mobile-subbar {
        display: flex; gap: 6px; width: 100%; max-width: 100%; overflow-x: auto; padding: 10px 12px;
        overscroll-behavior-x: contain;
        background: var(--surface); border-bottom: 1px solid var(--line);
        -webkit-overflow-scrolling: touch;
      }
      .mobile-subbar button {
        flex-shrink: 0; padding: 7px 14px; border-radius: 999px; border: 1px solid var(--line);
        background: var(--surface-2); color: var(--sub); font-size: 12.5px; font-weight: 600; cursor: pointer;
      }
      .mobile-subbar button.active { background: var(--accent); color: #fff; border-color: var(--accent); }

      .mobile-bottom-nav {
        position: fixed; left: 0; right: 0; bottom: 0; z-index: 40; width: 100%; max-width: 100%;
        display: grid; grid-template-columns: repeat(5, minmax(0, 1fr));
        background: rgba(255,255,255,.96); backdrop-filter: blur(10px);
        border-top: 1px solid var(--line);
        padding: 6px 4px calc(6px + env(safe-area-inset-bottom, 0px));
      }
      .mobile-bottom-nav button {
        min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
        display: grid; place-items: center; gap: 3px; border: 0; background: transparent;
        color: var(--sub); font-size: 10px; font-weight: 600; padding: 5px 2px; cursor: pointer; border-radius: 10px;
      }
      .mobile-bottom-nav button.active { color: var(--gold); background: var(--gold-soft); }

      .mobile-save-float {
        position: fixed; left: 14px; right: 14px; bottom: calc(68px + env(safe-area-inset-bottom, 0px)); z-index: 38;
        gap: 10px; max-width: calc(100vw - 28px);
        background: var(--accent); color: #fff; padding: 10px 14px; border-radius: 14px;
        box-shadow: 0 12px 32px rgba(0,0,0,.26); display: flex; align-items: center; justify-content: space-between;
      }
    }

    @media (max-width: 540px) {
      .two:not(.keep-two) { grid-template-columns: minmax(0, 1fr); }
      .palette-grid { grid-template-columns: minmax(0, 1fr); }
      .sched-row { grid-template-columns: minmax(0, 1fr); gap: 6px; }
      .sched-acts { justify-content: flex-end; }
      .container { padding: 20px 14px 80px; }
      .search-input { width: 100%; max-width: none; }
      .inline-form .field { flex: 1 1 100%; max-width: none !important; }
      .inline-form > button { width: 100%; }
      .row-card-main { flex-basis: 100%; }
      .row-card-actions { width: 100%; }
      .tile-grid.cols-3 { gap: 6px; }
      .style-tile { padding: 9px 4px; }
      .style-tile span { font-size: 10.5px; }
      .media-card { padding: 12px; }
      .ev-item { padding: 12px; }
      .modal { padding: 18px; }
      .w-thumb { padding: 20px 14px 16px; }
      .w-body { padding: 12px 14px 14px; }
      .w-stats { gap: 4px; padding: 8px 4px; }
    }

    @media (max-width: 390px) {
      .brand-mark { display: none; }
      .topbar .btn { padding: 5px 8px; font-size: 11.5px; }
      .mobile-bottom-nav button { font-size: 9.5px; padding: 5px 1px; }
      .home-hero h1 { font-size: 1.85rem; }
    }
  </style>
</head>
<body>

<header class="topbar">
  <div class="brand">
    <button class="btn sm" id="backBtn" type="button" hidden>
      <svg class="ic" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg> All
    </button>
    <div class="brand-mark" id="brandMark">
      <svg class="ic" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
    </div>
    <span class="brand-title" id="topTitle">Wedding Studio</span>
    <span class="save-pill" id="savePill" hidden><i></i><span id="savePillTxt">Saved</span></span>
  </div>
  <div class="actions" id="listActions">
    <button class="btn gold" id="newWeddingBtn" type="button">
      <svg class="ic" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg> New Wedding
    </button>
    <button class="btn" id="logoutBtn" type="button">Sign Out</button>
  </div>
  <div class="actions" id="wsActions" hidden>
    <button class="btn sm hide-sm" id="copyInviteBtn" type="button">
      <svg class="ic" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg> Invite Link
    </button>
    <button class="btn sm hide-sm" id="copyCoupleBtn" type="button">Couple Stats</button>
    <a class="btn sm" id="openLiveBtn" target="_blank" rel="noopener noreferrer">
      <svg class="ic" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg> Live
    </a>
    <button class="btn primary sm" id="saveBtn" type="button">Save</button>
  </div>
</header>

<!-- Weddings Gallery Home -->
<main class="container" id="listView">
  <div class="home-hero">
    <div>
      <h1>Your Wedding Invitations</h1>
      <p>Design luxury digital invitations, generate personalized guest links, and track guest attendance.</p>
    </div>
    <input class="search-input" id="searchWeddings" type="search" placeholder="Search couples or slug...">
  </div>
  <div class="grid" id="weddingsGrid"></div>
  <div class="empty-box" id="emptyState" hidden>
    <div class="brand-mark" style="width:56px;height:56px;border-radius:16px;">
      <svg class="ic" style="width:26px;height:26px;" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
    </div>
    <h2 style="margin:0;font-family:'Cormorant Garamond',serif;font-size:1.9rem;">No invitations yet</h2>
    <p style="margin:0;color:var(--sub);">Create your first luxury digital wedding invitation in seconds.</p>
    <button class="btn gold" id="emptyNewBtn" type="button">+ Create First Wedding</button>
  </div>
</main>

<!-- Single Wedding Studio Workspace -->
<section id="workspaceView" hidden>
  <!-- Mobile Section Pills -->
  <div class="mobile-subbar" id="mobileSubbar">
    <button type="button" data-sec="couple" class="active">Couple</button>
    <button type="button" data-sec="events">Locations</button>
    <button type="button" data-sec="design">Colors &amp; Fonts</button>
    <button type="button" data-sec="style">Envelope &amp; Styles</button>
    <button type="button" data-sec="media">Media</button>
    <button type="button" data-sec="rsvp">Attendance &amp; Labels</button>
  </div>

  <div class="studio" id="studioGrid">
    <!-- Desktop Left Navigation Rail -->
    <aside class="rail">
      <div class="rail-label">Design Studio</div>
      <button type="button" class="rail-btn active" data-nav="couple">
        <svg class="ic" viewBox="0 0 24 24"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
        Couple &amp; Date
      </button>
      <button type="button" class="rail-btn" data-nav="events">
        <svg class="ic" viewBox="0 0 24 24"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
        Locations &amp; Maps
      </button>
      <button type="button" class="rail-btn" data-nav="design">
        <svg class="ic" viewBox="0 0 24 24"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2Z"/></svg>
        Colors &amp; Fonts
      </button>
      <button type="button" class="rail-btn" data-nav="style">
        <svg class="ic" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
        Envelope &amp; Styles
      </button>
      <button type="button" class="rail-btn" data-nav="media">
        <svg class="ic" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
        Photos &amp; Music
      </button>
      <button type="button" class="rail-btn" data-nav="rsvp">
        <svg class="ic" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
        Attendance &amp; Labels
      </button>

      <div class="rail-label" style="margin-top:8px;">Guests &amp; Responses</div>
      <button type="button" class="rail-btn" data-nav="guests">
        <svg class="ic" viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
        Guest Links <span class="count-tag" id="cntGuests">0</span>
      </button>
      <button type="button" class="rail-btn" data-nav="rsvps">
        <svg class="ic" viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
        Attendance <span class="count-tag" id="cntRsvps">0</span>
      </button>
      <button type="button" class="rail-btn" data-nav="wishes">
        <svg class="ic" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        Wishes Wall <span class="count-tag" id="cntWishes">0</span>
      </button>

      <div style="margin-top:auto;padding-top:16px;display:grid;gap:6px;">
        <button type="button" class="btn sm" id="railCopyInvite">Copy Public Link</button>
        <button type="button" class="btn sm" id="railCopyCouple">Copy Couple Stats</button>
      </div>
    </aside>

    <!-- Middle Inspector Pane -->
    <div class="editor-pane" id="editorPane">
      <!-- 1. Couple & Date -->
      <div class="sec-view" id="sec-couple">
        <div class="sec-head">
          <h2>Couple, Date &amp; Story</h2>
          <p>Names, custom URL, wedding calendar date, and message to guests.</p>
        </div>
        <div class="two">
          <div class="field"><label>Groom</label><input id="e-groom" type="text"></div>
          <div class="field"><label>Bride</label><input id="e-bride" type="text"></div>
        </div>
        <div class="two">
          <div class="field"><label>URL Slug (/w/...)</label><input id="e-slug" type="text" placeholder="omar-laila"></div>
          <div class="field" style="align-self:end;"><button class="btn" id="swapNamesBtn" type="button" style="width:100%;">Swap Names Order</button></div>
        </div>
        <div class="two">
          <div class="field"><label>Wedding Date (Calendar &amp; Countdown)</label><input id="e-date" type="date"></div>
          <div class="field"><label>Start Time</label><input id="e-time" type="time"></div>
        </div>
        <div class="group-title">Parents' Names (Optional)</div>
        <p class="hint" style="margin-top:-4px;">Displays cleanly as <strong>Son of</strong> / <strong>Daughter of</strong> (or <strong>نجل</strong> / <strong>كريمة</strong> in Arabic). Enter father only, or both on one line.</p>
        <div class="two">
          <div class="field"><label>Groom's Father</label><input data-cfg="groomFather" type="text" placeholder="e.g. Mr. Ahmed Hassan"></div>
          <div class="field"><label>Groom's Mother</label><input data-cfg="groomMother" type="text" placeholder="Optional — e.g. Mrs. Mona Ali"></div>
        </div>
        <div class="two">
          <div class="field"><label>Bride's Father</label><input data-cfg="brideFather" type="text" placeholder="e.g. Mr. Khaled Samir"></div>
          <div class="field"><label>Bride's Mother</label><input data-cfg="brideMother" type="text" placeholder="Optional — e.g. Mrs. Sara Nabil"></div>
        </div>
        <label class="check-card" style="margin:6px 0 4px;">
          <div><span>Show Parents' Names on Outer Envelope</span><small>Displays the parents' names on the closed envelope cover</small></div>
          <input data-cfg="parentsOnCover" type="checkbox">
        </label>
        <div class="field"><label>Line Above Names</label><input data-cfg="intro" type="text"></div>
        <div class="field"><label>Line Below Names</label><input data-cfg="invite" type="text"></div>
        <div class="field"><label>Welcome Message</label><textarea data-cfg="message"></textarea></div>
        <div class="group-title">Evening Schedule / Program</div>
        <p class="hint" style="margin-top:-4px;">Add, reorder, or remove moments of your wedding evening.</p>
        <div class="sched-list" id="scheduleList"></div>
        <button class="btn sm" id="addScheduleBtn" type="button" style="margin-bottom:8px;">+ Add Schedule Item</button>
        <div class="field"><label>Closing Signature</label><input data-cfg="closing" type="text"></div>
      </div>

      <!-- 2. Locations & Maps -->
      <div class="sec-view" id="sec-events" hidden>
        <div class="sec-head">
          <h2>Locations &amp; Embedded Map Windows</h2>
          <p>Each venue renders a live interactive Google Maps window plus directions &amp; calendar buttons.</p>
        </div>
        <div id="eventsList"></div>
        <button class="btn gold" id="addEventBtn" type="button" style="width:100%;">+ Add Venue / Event</button>
      </div>

      <!-- 3. Colors & Fonts -->
      <div class="sec-view" id="sec-design" hidden>
        <div class="sec-head">
          <h2>Color Palettes &amp; Wedding Fonts</h2>
          <p>Choose from 18 curated palettes or fine-tune colors and script/serif typography.</p>
        </div>

        <div class="font-preview-box" id="fontPreviewBox">
          <div class="font-preview-names" id="fpNames">Omar &amp; Laila</div>
          <div class="font-preview-sub" id="fpSub">Together with their families</div>
        </div>

        <div class="group-title">18 Curated Luxury Palettes</div>
        <div class="mood-bar" id="moodBar">
          <button type="button" class="mood-chip active" data-mood="all">All (18)</button>
          <button type="button" class="mood-chip" data-mood="light">Light &amp; Timeless</button>
          <button type="button" class="mood-chip" data-mood="floral">Rich &amp; Floral</button>
          <button type="button" class="mood-chip" data-mood="dark">Evening Luxe</button>
        </div>
        <div class="palette-grid" id="paletteGrid"></div>

        <div class="group-title">Fine-Tune Colors</div>
        <div class="two keep-two">
          <div class="field"><label>Envelope Color</label><input data-cfg="envelopeColor" type="color"></div>
          <div class="field"><label>Gold / Accent Color</label><input data-cfg="accent" type="color"></div>
        </div>
        <div class="two keep-two">
          <div class="field"><label>Backdrop Color</label><input data-cfg="bgColor" type="color"></div>
          <div class="field"><label>Card Surface Color</label><input data-cfg="surfaceColor" type="color"></div>
        </div>
        <div class="field"><label>Text Color</label><input data-cfg="ink" type="color"></div>

        <div class="group-title">Wedding Typography</div>
        <div class="two">
          <div class="field"><label>Couple Names Font</label>
            <select data-cfg="nameFont">
              <optgroup label="Romantic Script">
                <option value="Alex Brush">Alex Brush</option>
                <option value="Pinyon Script">Pinyon Script</option>
                <option value="Great Vibes">Great Vibes</option>
                <option value="Allura">Allura</option>
              </optgroup>
              <optgroup label="Editorial Serif">
                <option value="Cormorant Garamond">Cormorant Garamond</option>
                <option value="Cinzel">Cinzel (Classic Caps)</option>
                <option value="Playfair Display">Playfair Display</option>
                <option value="Bodoni Moda">Bodoni Moda</option>
                <option value="Italiana">Italiana</option>
              </optgroup>
              <optgroup label="Arabic Calligraphy">
                <option value="Aref Ruqaa">Aref Ruqaa (Arabic)</option>
                <option value="Amiri">Amiri (Arabic &amp; Latin)</option>
                <option value="Reem Kufi">Reem Kufi (Modern Arabic)</option>
              </optgroup>
            </select>
          </div>
          <div class="field"><label>Body Text Font</label>
            <select data-cfg="bodyFont">
              <optgroup label="Latin">
                <option value="Montserrat">Montserrat</option>
                <option value="Jost">Jost</option>
                <option value="Lora">Lora (Serif)</option>
                <option value="EB Garamond">EB Garamond (Serif)</option>
                <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
              </optgroup>
              <optgroup label="Arabic &amp; Bilingual">
                <option value="Cairo">Cairo (Arabic &amp; Latin)</option>
                <option value="Tajawal">Tajawal (Arabic &amp; Latin)</option>
                <option value="Amiri">Amiri (Arabic Serif)</option>
              </optgroup>
            </select>
          </div>
        </div>

        <div class="group-title">Names Scale</div>
        <div class="tile-grid cols-3" data-tile-key="nameScale">
          <button type="button" class="style-tile" data-val="compact"><span>Compact</span></button>
          <button type="button" class="style-tile" data-val="classic"><span>Classic</span></button>
          <button type="button" class="style-tile" data-val="grand"><span>Grand</span></button>
        </div>

        <label class="check-card">
          <div><span>Right-to-Left Arabic Layout (RTL)</span><small>Mirrors layout, calendar weekdays &amp; attendance form to Arabic</small></div>
          <input data-cfg="rtl" type="checkbox">
        </label>
      </div>

      <!-- 4. Envelope, Calendar & Style Options -->
      <div class="sec-view" id="sec-style" hidden>
        <div class="sec-head">
          <h2>Envelope, Calendar &amp; Style Studio</h2>
          <p>Every style transforms the structure and artwork. Click any tile to preview it live.</p>
        </div>

        <div class="group-title">3D Envelope Design (6 Styles)</div>
        <div class="tile-grid cols-3" data-tile-key="envelopeStyle" data-auto-view="cover">
          <button type="button" class="style-tile" data-val="floral-liner">
            <svg viewBox="0 0 44 30" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3" y="4" width="38" height="22" rx="3"/><path d="M3 5 22 17 41 5"/><circle cx="22" cy="17" r="3.5" fill="currentColor" opacity=".35"/></svg>
            <span>Floral Liner</span>
          </button>
          <button type="button" class="style-tile" data-val="arched-flap">
            <svg viewBox="0 0 44 30" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3" y="4" width="38" height="22" rx="3"/><path d="M3 9 Q22 26 41 9" stroke-dasharray="2 2"/></svg>
            <span>Parisian Arch</span>
          </button>
          <button type="button" class="style-tile" data-val="velvet-ribbon">
            <svg viewBox="0 0 44 30" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3" y="4" width="38" height="22" rx="3" fill="currentColor" fill-opacity=".14"/><line x1="22" y1="4" x2="22" y2="26" stroke-width="3.5" opacity=".55"/><line x1="3" y1="15" x2="41" y2="15" stroke-width="3.5" opacity=".55"/></svg>
            <span>Velvet Ribbon</span>
          </button>
          <button type="button" class="style-tile" data-val="gilded-frame">
            <svg viewBox="0 0 44 30" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3" y="4" width="38" height="22" rx="3"/><rect x="7" y="8" width="30" height="14" rx="1.5" stroke-dasharray="3 2"/><path d="M3 5 22 15 41 5"/></svg>
            <span>Royal Baroque</span>
          </button>
          <button type="button" class="style-tile" data-val="pocket-fold">
            <svg viewBox="0 0 44 30" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3" y="4" width="38" height="22" rx="2"/><rect x="3" y="12" width="38" height="7" fill="currentColor" fill-opacity=".22"/><path d="M3 5 11 12 H33 L41 5"/></svg>
            <span>Belly-Band</span>
          </button>
          <button type="button" class="style-tile" data-val="botanical-vellum">
            <svg viewBox="0 0 44 30" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3" y="4" width="38" height="22" rx="3" stroke-dasharray="3 2"/><rect x="9" y="8" width="26" height="14" rx="2" fill="currentColor" fill-opacity=".1"/><path d="M3 5 22 17 41 5" opacity=".6"/></svg>
            <span>Frosted Vellum</span>
          </button>
        </div>

        <div class="group-title">Wax Seal &amp; Crest (6 Styles)</div>
        <div class="tile-grid cols-3" data-tile-key="sealStyle" data-auto-view="cover">
          <button type="button" class="style-tile" data-val="round-wax">
            <svg viewBox="0 0 36 30" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M18 4 C25 4 30 9 29 16 C28 23 23 26 17 26 C11 26 6 21 7 14 C8 7 12 4 18 4Z" fill="currentColor" fill-opacity=".22"/><circle cx="18" cy="15" r="6"/></svg>
            <span>Melted Wax</span>
          </button>
          <button type="button" class="style-tile" data-val="floral-crest">
            <svg viewBox="0 0 36 30" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="18" cy="15" r="9.5" stroke-dasharray="3 2"/><circle cx="18" cy="15" r="5.5" fill="currentColor" fill-opacity=".22"/></svg>
            <span>Floral Crest</span>
          </button>
          <button type="button" class="style-tile" data-val="royal-crown">
            <svg viewBox="0 0 36 30" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 10 L14 5 L18 8 L22 5 L24 10 Z" fill="currentColor" fill-opacity=".3"/><circle cx="18" cy="18" r="8" fill="currentColor" fill-opacity=".18"/></svg>
            <span>Royal Crown</span>
          </button>
          <button type="button" class="style-tile" data-val="heart-wax">
            <svg viewBox="0 0 36 30" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M18 25s-10-6-10-12.5a5.5 5.5 0 0 1 10-3.2 5.5 5.5 0 0 1 10 3.2C28 19 18 25 18 25Z" fill="currentColor" fill-opacity=".24"/></svg>
            <span>Heart Seal</span>
          </button>
          <button type="button" class="style-tile" data-val="gold-octagon">
            <svg viewBox="0 0 36 30" fill="none" stroke="currentColor" stroke-width="1.4"><polygon points="18,4 27,8 30,15 27,22 18,26 9,22 6,15 9,8" fill="currentColor" fill-opacity=".18"/></svg>
            <span>Gold Octagon</span>
          </button>
          <button type="button" class="style-tile" data-val="ribbon-bow">
            <svg viewBox="0 0 36 30" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M18 14 C10 6 4 10 8 16 C10 19 15 17 18 14 Z M18 14 C26 6 32 10 28 16 C26 19 21 17 18 14 Z" fill="currentColor" fill-opacity=".2"/><path d="M16 16 L12 26 M20 16 L24 26"/></svg>
            <span>Silk Bow</span>
          </button>
        </div>

        <div class="group-title">Calendar Box Layout (6 Designs)</div>
        <div class="tile-grid cols-3" data-tile-key="calendarStyle" data-auto-jump="dateCard">
          <button type="button" class="style-tile" data-val="monthly-heart">
            <svg viewBox="0 0 40 30" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="4" y="4" width="32" height="22" rx="3"/><line x1="4" y1="10" x2="36" y2="10"/><path d="M20 22s-4.5-2.8-4.5-5.6a2.5 2.5 0 0 1 4.5-1.4 2.5 2.5 0 0 1 4.5 1.4C24.5 19.2 20 22 20 22Z" fill="currentColor" fill-opacity=".3"/></svg>
            <span>Month · Heart</span>
          </button>
          <button type="button" class="style-tile" data-val="monthly-ring">
            <svg viewBox="0 0 40 30" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="4" y="4" width="32" height="22" rx="3"/><line x1="4" y1="10" x2="36" y2="10"/><circle cx="20" cy="18" r="4.5"/><circle cx="20" cy="18" r="2.5" stroke-dasharray="1.5 1.5"/></svg>
            <span>Month · Ring</span>
          </button>
          <button type="button" class="style-tile" data-val="editorial-split">
            <svg viewBox="0 0 40 30" fill="none" stroke="currentColor" stroke-width="1.4"><line x1="3" y1="10" x2="13" y2="10"/><line x1="3" y1="20" x2="13" y2="20"/><line x1="27" y1="10" x2="37" y2="10"/><line x1="27" y1="20" x2="37" y2="20"/><text x="20" y="19.5" text-anchor="middle" font-size="13" fill="currentColor" stroke="none" font-family="Georgia">12</text></svg>
            <span>Editorial Split</span>
          </button>
          <button type="button" class="style-tile" data-val="flip-card">
            <svg viewBox="0 0 40 30" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="9" y="4" width="22" height="23" rx="3"/><rect x="9" y="4" width="22" height="7" rx="2" fill="currentColor" fill-opacity=".35"/><text x="20" y="22.5" text-anchor="middle" font-size="11" fill="currentColor" stroke="none" font-family="Georgia">12</text></svg>
            <span>Tear-Off Card</span>
          </button>
          <button type="button" class="style-tile" data-val="arch-plaque">
            <svg viewBox="0 0 40 30" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M11 26 V13 a9 9 0 0 1 18 0 v13 Z" fill="currentColor" fill-opacity=".1"/><text x="20" y="21.5" text-anchor="middle" font-size="10" fill="currentColor" stroke="none" font-family="Georgia">12</text></svg>
            <span>Arch Plaque</span>
          </button>
          <button type="button" class="style-tile" data-val="ribbon-banner">
            <svg viewBox="0 0 40 30" fill="none" stroke="currentColor" stroke-width="1.3"><polygon points="6,4 34,4 31,7.5 34,11 6,11 9,7.5" fill="currentColor" fill-opacity=".3"/><circle cx="20" cy="20" r="7"/></svg>
            <span>Ribbon Crest</span>
          </button>
        </div>

        <div class="group-title">Card &amp; Layout Shape (6 Styles)</div>
        <div class="tile-grid cols-3" data-tile-key="cardStyle" data-auto-view="inside">
          <button type="button" class="style-tile" data-val="editorial">
            <svg viewBox="0 0 44 30" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="6" y="3" width="32" height="24" rx="4"/><rect x="9" y="6" width="26" height="18" rx="2" opacity=".5"/></svg>
            <span>Stationery</span>
          </button>
          <button type="button" class="style-tile" data-val="arch">
            <svg viewBox="0 0 44 30" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M10 27V14a12 12 0 0 1 24 0v13Z"/></svg>
            <span>Cathedral Arch</span>
          </button>
          <button type="button" class="style-tile" data-val="ticket">
            <svg viewBox="0 0 44 30" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M11 4 H33 A5 5 0 0 0 38 9 V21 A5 5 0 0 0 33 26 H11 A5 5 0 0 0 6 21 V9 A5 5 0 0 0 11 4 Z"/></svg>
            <span>Notched Vintage</span>
          </button>
          <button type="button" class="style-tile" data-val="ribbon-top">
            <svg viewBox="0 0 44 30" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="6" y="4" width="32" height="22" rx="3"/><rect x="6" y="4" width="32" height="5" fill="currentColor" fill-opacity=".55"/></svg>
            <span>Gilded Crown</span>
          </button>
          <button type="button" class="style-tile" data-val="frosted">
            <svg viewBox="0 0 44 30" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="6" y="3" width="32" height="24" rx="6" fill="currentColor" fill-opacity=".16"/></svg>
            <span>Soft Tinted</span>
          </button>
          <button type="button" class="style-tile" data-val="minimal">
            <svg viewBox="0 0 44 30" fill="none" stroke="currentColor" stroke-width="1.4"><line x1="6" y1="6" x2="38" y2="6"/><line x1="12" y1="15" x2="32" y2="15" opacity=".5"/><line x1="6" y1="24" x2="38" y2="24"/></svg>
            <span>Magazine Open</span>
          </button>
        </div>

        <div class="group-title">Page Ornaments &amp; Frame (6 Themes)</div>
        <div class="tile-grid cols-3" data-tile-key="ornamentStyle" data-auto-view="inside">
          <button type="button" class="style-tile" data-val="botanical"><span>Botanical Vine</span></button>
          <button type="button" class="style-tile" data-val="floral-wreath"><span>Rose Bouquet</span></button>
          <button type="button" class="style-tile" data-val="art-deco"><span>Gatsby Deco</span></button>
          <button type="button" class="style-tile" data-val="arabesque"><span>Arabesque Gold</span></button>
          <button type="button" class="style-tile" data-val="celestial"><span>Starry Moon</span></button>
          <button type="button" class="style-tile" data-val="minimal"><span>Clean Hairline</span></button>
        </div>

        <div class="group-title">Couple Photo Frame (6 Styles)</div>
        <div class="tile-grid cols-3" data-tile-key="photoStyle" data-auto-view="inside">
          <button type="button" class="style-tile" data-val="arch"><span>Cathedral Arch</span></button>
          <button type="button" class="style-tile" data-val="oval"><span>Cameo Oval</span></button>
          <button type="button" class="style-tile" data-val="polaroid"><span>Tilted Polaroid</span></button>
          <button type="button" class="style-tile" data-val="circle"><span>Orbit Circle</span></button>
          <button type="button" class="style-tile" data-val="scalloped"><span>Scallop Stamp</span></button>
          <button type="button" class="style-tile" data-val="museum-mounts"><span>Gold Corners</span></button>
        </div>

        <div class="group-title">60fps Scroll Choreography (5 Modes)</div>
        <div class="tile-grid cols-3" data-tile-key="animationStyle" data-auto-view="inside">
          <button type="button" class="style-tile" data-val="gentle-rise"><span>Gentle Rise</span></button>
          <button type="button" class="style-tile" data-val="editorial-scale"><span>Editorial Zoom</span></button>
          <button type="button" class="style-tile" data-val="curtain-glide"><span>Side Glide</span></button>
          <button type="button" class="style-tile" data-val="cinematic-fade"><span>Slow Dissolve</span></button>
          <button type="button" class="style-tile" data-val="none"><span>Off</span></button>
        </div>

        <label class="check-card">
          <div><span>Floating Gold Shimmer Motes</span><small>Subtle 60fps ambient gold dust floating across the backdrop</small></div>
          <input data-cfg="particles" type="checkbox">
        </label>
        <label class="check-card">
          <div><span>Auto-scroll After Envelope Opens</span><small>Gently glides down the invitation until the guest scrolls or taps</small></div>
          <input data-cfg="autoScroll" type="checkbox">
        </label>
      </div>

      <!-- 5. Photos & Music -->
      <div class="sec-view" id="sec-media" hidden>
        <div class="sec-head">
          <h2>Couple Profile Photo, Background &amp; Music</h2>
          <p>Upload and style the couple's portrait (also used for WhatsApp link previews), backdrop image, and wedding song.</p>
        </div>

        <div class="media-card">
          <label style="font-weight:700;font-size:13.5px;color:var(--accent);">Couple Profile Picture</label>
          <input id="up-photo" type="file" accept="image/*">
          <div class="media-row" id="photoStatus"></div>

          <div class="group-title" style="margin-top:8px;">Frame Shape</div>
          <div class="tile-grid cols-3" data-tile-key="photoStyle" data-auto-view="inside">
            <button type="button" class="style-tile" data-val="arch"><span>Cathedral Arch</span></button>
            <button type="button" class="style-tile" data-val="oval"><span>Cameo Oval</span></button>
            <button type="button" class="style-tile" data-val="polaroid"><span>Tilted Polaroid</span></button>
            <button type="button" class="style-tile" data-val="circle"><span>Orbit Circle</span></button>
            <button type="button" class="style-tile" data-val="scalloped"><span>Scallop Stamp</span></button>
            <button type="button" class="style-tile" data-val="museum-mounts"><span>Gold Corners</span></button>
          </div>

          <div class="two">
            <div class="field" style="margin:0;">
              <label>Photo Size</label>
              <div class="tile-grid cols-3" style="margin:2px 0 0;" data-tile-key="photoSize" data-auto-view="inside">
                <button type="button" class="style-tile" style="padding:7px 4px;" data-val="small"><span>Small</span></button>
                <button type="button" class="style-tile" style="padding:7px 4px;" data-val="medium"><span>Medium</span></button>
                <button type="button" class="style-tile" style="padding:7px 4px;" data-val="large"><span>Large</span></button>
              </div>
            </div>
            <div class="field" style="margin:0;">
              <label>Crop Focus (Faces)</label>
              <div class="tile-grid cols-3" style="margin:2px 0 0;" data-tile-key="photoPosition" data-auto-view="inside">
                <button type="button" class="style-tile" style="padding:7px 4px;" data-val="top"><span>Top</span></button>
                <button type="button" class="style-tile" style="padding:7px 4px;" data-val="center"><span>Center</span></button>
                <button type="button" class="style-tile" style="padding:7px 4px;" data-val="bottom"><span>Bottom</span></button>
              </div>
            </div>
          </div>

          <div class="two" style="margin-top:6px;">
            <div class="field" style="margin:0;">
              <label>Zoom (<span id="zoomVal">1.0x</span>)</label>
              <input data-cfg="photoZoom" type="range" min="1" max="1.5" step="0.05">
            </div>
            <div class="field" style="margin:0;">
              <label>Photo Tone / Filter</label>
              <select data-cfg="photoFilter">
                <option value="none">Original</option>
                <option value="warm">Warm Romantic</option>
                <option value="bw">Classic Black &amp; White</option>
                <option value="vintage">Vintage Film</option>
                <option value="soft">Soft Dreamy</option>
              </select>
            </div>
          </div>

          <div class="field" style="margin:6px 0 0;">
            <label>Optional Portrait Caption (great with Polaroid / Arch)</label>
            <input data-cfg="photoCaption" type="text" placeholder="e.g. Forever begins today">
          </div>

          <label class="check-card" style="margin:6px 0 0;background:var(--surface);">
            <div><span>Show Couple Cameo Above Envelope</span><small>Displays a circular profile medallion on the envelope cover</small></div>
            <input data-cfg="photoOnCover" type="checkbox">
          </label>
        </div>

        <div class="media-card">
          <label style="font-weight:700;font-size:13px;">Full-Screen Background Image (optional)</label>
          <input id="up-bg" type="file" accept="image/*">
          <div class="media-row" id="bgStatus"></div>
          <div class="field" style="margin:4px 0 0;"><label>Background Darken Overlay</label><input data-cfg="overlay" type="range" min="0" max="0.8" step="0.05"></div>
        </div>

        <div class="media-card">
          <label style="font-weight:700;font-size:13px;">Background Song (MP3 / M4A / WAV)</label>
          <input id="up-music" type="file" accept="audio/*">
          <div class="media-row" id="musicStatus"></div>
        </div>

        <label class="check-card">
          <div><span>Auto-play Music on Envelope Open</span><small>Starts gently when a guest breaks the wax seal</small></div>
          <input data-cfg="musicOn" type="checkbox">
        </label>
      </div>

      <!-- 6. RSVP & Labels -->
      <div class="sec-view" id="sec-rsvp" hidden>
        <div class="sec-head">
          <h2>Attendance, Wishes &amp; Custom Labels</h2>
          <p>Toggle interactive features and customize every button or section heading.</p>
        </div>

        <label class="check-card">
          <div><span>"Confirm Your Attendance" Button &amp; Modal</span><small>Placed directly below the themed calendar box</small></div>
          <input data-cfg="enableRsvpForm" type="checkbox">
        </label>
        <label class="check-card">
          <div><span>Private Guest Wishes</span><small>Guests can send wishes shown only on the couple's link and admin dashboard</small></div>
          <input data-cfg="enableWishes" type="checkbox">
        </label>

        <div class="field"><label>Reply-By Note</label><input data-cfg="rsvpBy" type="text"></div>
        <div class="two">
          <div class="field"><label>WhatsApp Contact Line</label><input data-cfg="rsvpName" type="text"></div>
          <div class="field"><label>WhatsApp Phone</label><input data-cfg="rsvpPhone" type="text" placeholder="+20 10 1234 5678"></div>
        </div>

        <div class="group-title">Section Titles &amp; Buttons</div>
        <div class="two">
          <div class="field"><label>Envelope Open Prompt</label><input data-cfg="lOpen" type="text"></div>
          <div class="field"><label>Guest Greeting ("Dear")</label><input data-cfg="lDear" type="text"></div>
        </div>
        <div class="two">
          <div class="field"><label>Calendar Eyebrow</label><input data-cfg="lSaveTheDate" type="text"></div>
          <div class="field"><label>Confirm Attendance Button</label><input data-cfg="lConfirmBtn" type="text"></div>
        </div>
        <div class="two">
          <div class="field"><label>Countdown Title</label><input data-cfg="lCount" type="text"></div>
          <div class="field"><label>After Date Passed</label><input data-cfg="lDone" type="text"></div>
        </div>
        <div class="two">
          <div class="field"><label>Location Eyebrow</label><input data-cfg="lEvents" type="text"></div>
          <div class="field"><label>Program Title</label><input data-cfg="lProg" type="text"></div>
        </div>
        <div class="two">
          <div class="field"><label>Map Button</label><input data-cfg="lMap" type="text"></div>
          <div class="field"><label>Calendar Button</label><input data-cfg="lCal" type="text"></div>
        </div>
        <div class="two">
          <div class="field"><label>Contact Title</label><input data-cfg="lRsvp" type="text"></div>
          <div class="field"><label>WhatsApp Button</label><input data-cfg="lWa" type="text"></div>
        </div>
        <div class="two">
          <div class="field"><label>Wishes Title</label><input data-cfg="lWishes" type="text"></div>
          <div class="field"><label>Wishes Subtitle</label><input data-cfg="lWishesSub" type="text"></div>
        </div>
      </div>
    </div>

    <!-- Right Live Preview Stage -->
    <div class="preview-pane" id="previewPane">
      <div class="preview-bar">
        <div class="seg" id="viewSeg">
          <button type="button" data-pview="cover" class="active">Envelope</button>
          <button type="button" data-pview="inside">Inside</button>
          <button type="button" data-pjump="dateCard">Calendar</button>
          <button type="button" data-pjump="eventsSection">Map</button>
        </div>
        <button type="button" class="btn sm gold" id="replayAnimBtn">
          <svg class="ic" style="width:13px;height:13px;" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
          Replay Envelope
        </button>
        <div class="seg hide-sm" id="sizeSeg">
          <button type="button" data-psize="phone" class="active">Phone</button>
          <button type="button" data-psize="wide">Wide</button>
        </div>
      </div>
      <div class="phone-frame" id="phoneFrame">
        <div class="phone-notch" aria-hidden="true"></div>
        <iframe id="previewFrame" src="/admin/preview" title="Live invitation preview"></iframe>
      </div>
    </div>

    <!-- Data Pane: Guests -->
    <div class="data-pane" id="pane-guests" hidden>
      <div class="panel">
        <div>
          <h2 style="margin:0;font-family:'Cormorant Garamond',serif;font-size:1.75rem;">Personalized Guest Links</h2>
          <p class="hint">Each guest receives a personal link that greets them on the envelope, pre-fills their attendance form, and enforces their seat cap.</p>
        </div>
        <form class="inline-form" id="addGuestForm">
          <div class="field"><label>Guest / Family Name</label><input id="g-name" required placeholder="e.g. Uncle Ahmed &amp; Family"></div>
          <div class="field" style="max-width:140px;"><label>Max Seats</label><input id="g-seats" type="number" min="1" max="20" placeholder="Unlimited"></div>
          <div class="field"><label>Private Note</label><input id="g-note" placeholder="Table 3 / VIP"></div>
          <button class="btn gold" type="submit">+ Add Guest</button>
        </form>
        <div class="row-list" id="guestsList"></div>
      </div>
    </div>

    <!-- Data Pane: RSVPs -->
    <div class="data-pane" id="pane-rsvps" hidden>
      <div class="stats-bar" id="rsvpStatsBar"></div>
      <div class="panel">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <h2 style="margin:0;font-family:'Cormorant Garamond',serif;font-size:1.75rem;">Guest Attendance Responses</h2>
          <button class="btn primary sm" id="exportCsvBtn" type="button">Export CSV</button>
        </div>
        <div class="row-list" id="rsvpsList"></div>
      </div>
    </div>

    <!-- Data Pane: Wishes -->
    <div class="data-pane" id="pane-wishes" hidden>
      <div class="panel">
        <h2 style="margin:0;font-family:'Cormorant Garamond',serif;font-size:1.75rem;">Guest Wishes Wall</h2>
        <div class="row-list" id="wishesList"></div>
      </div>
    </div>
  </div>

  <!-- Mobile Floating Save Bar -->
  <div class="mobile-save-float" id="mobileSaveBar" hidden>
    <span style="font-size:13px;font-weight:600;">Unsaved changes</span>
    <button type="button" class="btn gold sm" id="mobileSaveBtn">Save Now</button>
  </div>

  <!-- Mobile Bottom Navigation (Crisp SVG Icons) -->
  <nav class="mobile-bottom-nav" id="mobileBottomNav">
    <button type="button" data-mnav="edit" class="active">
      <svg class="ic" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>Edit
    </button>
    <button type="button" data-mnav="preview">
      <svg class="ic" viewBox="0 0 24 24"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>Preview
    </button>
    <button type="button" data-mnav="guests">
      <svg class="ic" viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>Guests
    </button>
    <button type="button" data-mnav="rsvps">
      <svg class="ic" viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>Attendance
    </button>
    <button type="button" data-mnav="wishes">
      <svg class="ic" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>Wishes
    </button>
  </nav>
</section>

<!-- Create Wedding Modal -->
<div class="modal-bg" id="createModal" hidden>
  <form class="modal" id="createForm">
    <h2>New Wedding Invitation</h2>
    <div class="two">
      <div class="field" style="margin:0;"><label>Groom Name</label><input id="nw-groom" required placeholder="Omar"></div>
      <div class="field" style="margin:0;"><label>Bride Name</label><input id="nw-bride" required placeholder="Laila"></div>
    </div>
    <div class="two">
      <div class="field" style="margin:0;"><label>Wedding Date</label><input id="nw-date" type="date" value="2027-03-12"></div>
      <div class="field" style="margin:0;"><label>Language</label>
        <select id="nw-lang">
          <option value="en">English (LTR)</option>
          <option value="ar">Arabic (RTL)</option>
        </select>
      </div>
    </div>
    <div class="field" style="margin:0;">
      <label>Starting Luxury Palette</label>
      <select id="nw-palette"></select>
    </div>
    <div class="modal-foot">
      <button type="button" class="btn" id="cancelCreateBtn">Cancel</button>
      <button type="submit" class="btn gold" id="submitCreateBtn">Create Invitation</button>
    </div>
  </form>
</div>

<!-- Confirm Delete Modal -->
<div class="modal-bg" id="confirmModal" hidden>
  <div class="modal">
    <h2 id="confirmTitle">Confirm Action</h2>
    <p id="confirmText" style="margin:0;color:var(--sub);"></p>
    <div class="modal-foot">
      <button type="button" class="btn" id="confirmCancel">Cancel</button>
      <button type="button" class="btn danger" id="confirmOk">Delete</button>
    </div>
  </div>
</div>

<div class="toast" id="toast" role="status" aria-live="polite"></div>

<script>
(function () {
  var PALETTES = [
    // Light & Timeless (6) — Each with its own distinct signature envelope color opening onto crisp ivory/linen stationery
    { n: 'Ivory & Antique Gold', tag: 'Timeless Classic', mood: 'light', envColor: '#bfa174', bg: '#f7f3eb', surface: '#fffdf9', ink: '#2b241d', accent: '#9d7942', card: 'editorial', orn: 'botanical', env: 'floral-liner' },
    { n: 'Dusty Blue & Ivory', tag: 'Romantic Blue', mood: 'light', envColor: '#4e6e8c', bg: '#f0f4f8', surface: '#ffffff', ink: '#1e2d3d', accent: '#4a6b8a', card: 'arch', orn: 'botanical', env: 'arched-flap' },
    { n: 'Eucalyptus Sage & Cream', tag: 'Garden Estate', mood: 'light', envColor: '#567358', bg: '#f1f4ef', surface: '#fcfdf9', ink: '#222e24', accent: '#526e53', card: 'editorial', orn: 'botanical', env: 'botanical-vellum' },
    { n: 'Blush Rose & Pearl', tag: 'Soft Floral', mood: 'light', envColor: '#b8727d', bg: '#faf2f1', surface: '#fffcfc', ink: '#382327', accent: '#a85f6b', card: 'arch', orn: 'floral-wreath', env: 'arched-flap' },
    { n: 'Champagne & Bronze', tag: 'Warm Linen', mood: 'light', envColor: '#8f6c4c', bg: '#f5efe8', surface: '#fffcf8', ink: '#2c221b', accent: '#8c6a4a', card: 'ticket', orn: 'botanical', env: 'pocket-fold' },
    { n: 'Alabaster & Charcoal', tag: 'Modern Black Tie', mood: 'light', envColor: '#25262b', bg: '#f5f5f3', surface: '#ffffff', ink: '#18181b', accent: '#b5965d', card: 'minimal', orn: 'minimal', env: 'pocket-fold' },

    // Rich & Floral (6) — Deep jewel & botanical envelopes with contrasting accents opening onto airy ivory stationery
    { n: 'Burgundy & Ivory', tag: 'Regal Wine', mood: 'floral', envColor: '#731f30', bg: '#faf4f4', surface: '#ffffff', ink: '#33181e', accent: '#c59c63', card: 'ribbon-top', orn: 'floral-wreath', env: 'velvet-ribbon' },
    { n: 'Emerald & Cream', tag: 'Lush Garden', mood: 'floral', envColor: '#1d4d38', bg: '#f2f6f3', surface: '#fcfefc', ink: '#182b22', accent: '#b89454', card: 'editorial', orn: 'arabesque', env: 'gilded-frame' },
    { n: 'Terracotta & Linen', tag: 'Tuscan Sunset', mood: 'floral', envColor: '#ad5838', bg: '#f8f1ea', surface: '#fffcf8', ink: '#362118', accent: '#b55d3c', card: 'arch', orn: 'botanical', env: 'arched-flap' },
    { n: 'French Lavender', tag: 'Provence Floral', mood: 'floral', envColor: '#6d548d', bg: '#f5f2f9', surface: '#fefdff', ink: '#292136', accent: '#755c96', card: 'arch', orn: 'floral-wreath', env: 'floral-liner' },
    { n: 'Royal Sapphire & Pearl', tag: 'Classic Navy', mood: 'floral', envColor: '#1e3a63', bg: '#f1f4f9', surface: '#ffffff', ink: '#18253b', accent: '#c4a265', card: 'ribbon-top', orn: 'art-deco', env: 'gilded-frame' },
    { n: 'Olive Grove & Sand', tag: 'Mediterranean', mood: 'floral', envColor: '#616b3d', bg: '#f4f2ea', surface: '#fdfcf7', ink: '#2a2c21', accent: '#697343', card: 'ticket', orn: 'botanical', env: 'botanical-vellum' },

    // Evening Luxe (6) — Matching deep velvet envelopes with gleaming metallic wax seals opening onto matching dark velvet cards
    { n: 'Midnight Navy & Gold', tag: 'Starry Evening', mood: 'dark', envColor: '#162740', bg: '#111c2d', surface: '#192940', ink: '#f6f1e6', accent: '#d6b676', card: 'frosted', orn: 'celestial', env: 'velvet-ribbon' },
    { n: 'Emerald Noir & Brass', tag: 'Evening Jewel', mood: 'dark', envColor: '#123025', bg: '#0f221b', surface: '#173228', ink: '#f4f0e6', accent: '#d4b26a', card: 'editorial', orn: 'arabesque', env: 'gilded-frame' },
    { n: 'Wine Noir & Rose Gold', tag: 'Candlelit Velvet', mood: 'dark', envColor: '#421623', bg: '#2a1018', surface: '#3b1722', ink: '#f9eee9', accent: '#e0a291', card: 'ticket', orn: 'art-deco', env: 'velvet-ribbon' },
    { n: 'Obsidian & Warm Gold', tag: 'Gala Black Tie', mood: 'dark', envColor: '#171a22', bg: '#0e1015', surface: '#181b24', ink: '#f3f1ec', accent: '#d8b46f', card: 'ribbon-top', orn: 'art-deco', env: 'gilded-frame' },
    { n: 'Royal Plum & Gold', tag: 'Opulent Night', mood: 'dark', envColor: '#33193d', bg: '#201226', surface: '#2e1a36', ink: '#f7f0f9', accent: '#ddb578', card: 'arch', orn: 'celestial', env: 'velvet-ribbon' },
    { n: 'Deep Teal & Brass', tag: 'Peacock Luxe', mood: 'dark', envColor: '#12363e', bg: '#0e252a', surface: '#15363d', ink: '#f1f7f6', accent: '#d6b36c', card: 'frosted', orn: 'arabesque', env: 'gilded-frame' }
  ];

  var $ = function (s) { return document.querySelector(s); };
  var allWeddings = [];
  var current = null;
  var savedSlug = '';
  var isDirty = false;
  var currentGuests = [];
  var currentRsvps = [];
  var currentWishes = [];
  var previewReady = false;
  var activeNav = 'couple';
  var activeMobileNav = 'edit';
  var activeMood = 'all';
  var confirmCallback = null;

  var tt = null;
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('show'); }, 2800);
  }
  function copyText(txt) {
    navigator.clipboard.writeText(txt).then(function () { toast('Copied to clipboard'); }, function () { toast(txt); });
  }
  function api(url, opts) {
    return fetch(url, opts).then(function (r) {
      if (r.status === 401) { location.reload(); throw new Error('Unauthorized'); }
      return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || 'Request failed'); return d; });
    });
  }
  function askConfirm(title, text, fn, okLabel) {
    $('#confirmTitle').textContent = title; $('#confirmText').textContent = text;
    $('#confirmOk').textContent = okLabel || 'Delete';
    confirmCallback = fn; $('#confirmModal').hidden = false;
  }
  $('#confirmCancel').addEventListener('click', function () { $('#confirmModal').hidden = true; confirmCallback = null; });
  $('#confirmOk').addEventListener('click', function () {
    $('#confirmModal').hidden = true;
    if (confirmCallback) { var fn = confirmCallback; confirmCallback = null; fn(); }
  });

  function setDirty(v) {
    isDirty = !!v;
    var pill = $('#savePill');
    pill.hidden = !current;
    pill.classList.toggle('dirty', isDirty);
    $('#savePillTxt').textContent = isDirty ? 'Unsaved' : 'Saved';
    $('#mobileSaveBar').hidden = !current || !isDirty;
  }

  // Render 18 Palettes + Mood Filter
  PALETTES.forEach(function (p, idx) {
    var opt = document.createElement('option');
    opt.value = String(idx); opt.textContent = p.n + ' (' + p.tag + ')';
    $('#nw-palette').appendChild(opt);
  });

  function renderPaletteGrid() {
    var box = $('#paletteGrid'); box.textContent = '';
    PALETTES.forEach(function (p, idx) {
      if (activeMood !== 'all' && p.mood !== activeMood) return;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'pal'; b.dataset.palIdx = String(idx);
      b.innerHTML =
        '<div class="pal-dots">' +
          '<i style="background:' + p.envColor + '" title="Envelope"></i>' +
          '<i style="background:' + p.surface + '" title="Card"></i>' +
          '<i style="background:' + p.accent + '" title="Accent"></i>' +
        '</div>' +
        '<div><strong>' + p.n + '</strong><span>' + p.tag + '</span></div>';
      b.addEventListener('click', function () {
        if (!current) return;
        current.config.envelopeColor = p.envColor;
        current.config.bgColor = p.bg;
        current.config.surfaceColor = p.surface;
        current.config.ink = p.ink;
        current.config.accent = p.accent;
        current.config.cardStyle = p.card;
        current.config.ornamentStyle = p.orn;
        current.config.envelopeStyle = p.env;
        syncEditorForm(); markChanged();
      });
      box.appendChild(b);
    });
    highlightActivePalette();
  }
  document.querySelectorAll('#moodBar button').forEach(function (b) {
    b.addEventListener('click', function () {
      activeMood = b.dataset.mood;
      document.querySelectorAll('#moodBar button').forEach(function (x) { x.classList.toggle('active', x === b); });
      renderPaletteGrid();
    });
  });

  function highlightActivePalette() {
    if (!current) return;
    document.querySelectorAll('.pal').forEach(function (el) {
      var p = PALETTES[Number(el.dataset.palIdx)];
      el.classList.toggle('active',
        p.envColor.toLowerCase() === (current.config.envelopeColor || '').toLowerCase() &&
        p.bg.toLowerCase() === (current.config.bgColor || '').toLowerCase() &&
        p.accent.toLowerCase() === (current.config.accent || '').toLowerCase()
      );
    });
  }

  function updateFontPreviewBox() {
    if (!current) return;
    var cfg = current.config;
    var box = $('#fontPreviewBox');
    box.style.background = cfg.surfaceColor || '#fffdf9';
    box.style.color = cfg.ink || '#2b2520';
    box.style.borderColor = cfg.accent || '#9d7b48';
    var nm = $('#fpNames');
    nm.style.fontFamily = "'" + cfg.nameFont + "', Georgia, serif";
    var g = current.groom || 'Omar', b = current.bride || 'Laila';
    nm.textContent = cfg.brideFirst ? (b + ' & ' + g) : (g + ' & ' + b);
    var sb = $('#fpSub');
    sb.style.fontFamily = "'" + cfg.bodyFont + "', sans-serif";
    sb.textContent = cfg.intro || 'Together with their families';
  }

  // Preview iframe sync
  var frame = $('#previewFrame');
  frame.addEventListener('load', function () { previewReady = true; pushPreview(); });
  function pushPreview() {
    if (!current || !previewReady || !frame.contentWindow) return;
    frame.contentWindow.postMessage({ type: 'PREVIEW_UPDATE', wedding: current }, location.origin);
  }
  function markChanged() {
    setDirty(true);
    highlightActivePalette();
    updateFontPreviewBox();
    pushPreview();
  }

  // Preview Toolbar
  document.querySelectorAll('#viewSeg button').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('#viewSeg button').forEach(function (x) { x.classList.toggle('active', x === b); });
      if (!frame.contentWindow) return;
      if (b.dataset.pjump) frame.contentWindow.postMessage({ type: 'PREVIEW_JUMP', target: b.dataset.pjump }, location.origin);
      else frame.contentWindow.postMessage({ type: 'PREVIEW_VIEW', view: b.dataset.pview }, location.origin);
    });
  });
  $('#replayAnimBtn').addEventListener('click', function () {
    document.querySelectorAll('#viewSeg button').forEach(function (x) { x.classList.toggle('active', x.dataset.pview === 'cover'); });
    if (frame.contentWindow) frame.contentWindow.postMessage({ type: 'REPLAY_ANIMATION' }, location.origin);
  });
  document.querySelectorAll('#sizeSeg button').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('#sizeSeg button').forEach(function (x) { x.classList.toggle('active', x === b); });
      $('#phoneFrame').classList.toggle('wide', b.dataset.psize === 'wide');
    });
  });

  // Navigation (Desktop Rail + Mobile Bottom Nav)
  var EDITOR_SECS = ['couple', 'events', 'design', 'style', 'media', 'rsvp'];
  function isMobile() { return window.innerWidth <= 1040; }
  function applyLayout() {
    var isEditorTab = EDITOR_SECS.indexOf(activeNav) > -1;
    document.querySelectorAll('.rail-btn').forEach(function (b) { b.classList.toggle('active', b.dataset.nav === activeNav); });
    document.querySelectorAll('#mobileSubbar button').forEach(function (b) { b.classList.toggle('active', b.dataset.sec === activeNav); });
    document.querySelectorAll('#mobileBottomNav button').forEach(function (b) { b.classList.toggle('active', b.dataset.mnav === activeMobileNav); });
    EDITOR_SECS.forEach(function (s) { $('#sec-' + s).hidden = s !== activeNav; });

    if (isMobile()) {
      $('#mobileSubbar').hidden = activeMobileNav !== 'edit';
      $('#editorPane').hidden = activeMobileNav !== 'edit';
      $('#previewPane').hidden = activeMobileNav !== 'preview';
      $('#pane-guests').hidden = activeMobileNav !== 'guests';
      $('#pane-rsvps').hidden = activeMobileNav !== 'rsvps';
      $('#pane-wishes').hidden = activeMobileNav !== 'wishes';
      $('#studioGrid').classList.remove('full-pane');
      if (activeMobileNav === 'preview') pushPreview();
    } else {
      $('#mobileSubbar').hidden = true;
      $('#editorPane').hidden = !isEditorTab;
      $('#previewPane').hidden = !isEditorTab;
      $('#pane-guests').hidden = activeNav !== 'guests';
      $('#pane-rsvps').hidden = activeNav !== 'rsvps';
      $('#pane-wishes').hidden = activeNav !== 'wishes';
      $('#studioGrid').classList.toggle('full-pane', !isEditorTab);
    }
  }
  window.addEventListener('resize', function () { if (current) applyLayout(); });

  document.querySelectorAll('.rail-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      activeNav = b.dataset.nav;
      activeMobileNav = ['guests', 'rsvps', 'wishes'].indexOf(activeNav) > -1 ? activeNav : 'edit';
      applyLayout();
    });
  });
  document.querySelectorAll('#mobileSubbar button').forEach(function (b) {
    b.addEventListener('click', function () { activeNav = b.dataset.sec; activeMobileNav = 'edit'; applyLayout(); });
  });
  document.querySelectorAll('#mobileBottomNav button').forEach(function (b) {
    b.addEventListener('click', function () {
      activeMobileNav = b.dataset.mnav;
      if (['guests', 'rsvps', 'wishes'].indexOf(activeMobileNav) > -1) activeNav = activeMobileNav;
      else if (['guests', 'rsvps', 'wishes'].indexOf(activeNav) > -1) activeNav = 'couple';
      applyLayout();
    });
  });

  // Render Weddings Gallery
  function renderWeddingsGrid() {
    var q = ($('#searchWeddings').value || '').trim().toLowerCase();
    var list = allWeddings.filter(function (w) {
      if (!q) return true;
      return (w.groom + ' ' + w.bride + ' ' + w.slug).toLowerCase().indexOf(q) > -1;
    });
    var grid = $('#weddingsGrid'); grid.textContent = '';
    $('#emptyState').hidden = allWeddings.length > 0;

    list.forEach(function (w) {
      var card = document.createElement('div');
      card.className = 'w-card';
      var inviteUrl = location.origin + '/w/' + encodeURIComponent(w.slug);
      var coupleUrl = location.origin + '/r/' + encodeURIComponent(w.coupleToken);
      var mono = ((w.groom || 'A').charAt(0) + ' & ' + (w.bride || 'B').charAt(0)).toUpperCase();

      card.innerHTML =
        '<div class="w-thumb">' +
          '<span class="w-date-pill"></span>' +
          '<div class="mini-env">' +
            '<div class="mini-env-flap"></div>' +
            '<div class="mini-seal"></div>' +
          '</div>' +
          '<h2></h2>' +
          '<div class="w-slug"></div>' +
        '</div>' +
        '<div class="w-body">' +
          '<div class="w-stats">' +
            '<div><b>' + Number(w.stats.guests || 0) + '</b><span>Links</span></div>' +
            '<div><b>' + Number(w.stats.attending || 0) + '</b><span>Yes</span></div>' +
            '<div><b>' + Number(w.stats.seats || 0) + '</b><span>Seats</span></div>' +
            '<div><b>' + Number(w.stats.wishes || 0) + '</b><span>Wishes</span></div>' +
          '</div>' +
          '<div class="w-btns">' +
            '<button class="btn primary sm act-edit" type="button" style="flex:1;">Open Studio</button>' +
            '<button class="btn sm act-copy" type="button">Link</button>' +
            '<button class="btn sm act-couple" type="button">Couple</button>' +
            '<button class="btn sm act-dup" type="button">Clone</button>' +
            '<button class="btn danger sm act-del" type="button">Del</button>' +
          '</div>' +
        '</div>';
      var thumb = card.querySelector('.w-thumb');
      thumb.style.background = w.config.bgColor || '#f7f3eb';
      thumb.style.color = w.config.ink || '#2b241d';
      card.querySelector('.w-date-pill').textContent = w.date || '';
      var miniEnv = card.querySelector('.mini-env');
      miniEnv.style.background = w.config.envelopeColor || w.config.accent || '#a8844c';
      miniEnv.style.borderColor = w.config.accent || '#a8844c';
      var miniSeal = card.querySelector('.mini-seal');
      miniSeal.style.background = w.config.accent || '#a8844c';
      miniSeal.style.color = '#fff';
      miniSeal.style.border = '1px solid rgba(255,255,255,.45)';
      miniSeal.textContent = mono;
      var h2 = card.querySelector('h2');
      h2.style.fontFamily = "'" + (w.config.nameFont || 'Cormorant Garamond') + "', Georgia, serif";
      h2.textContent = w.groom + ' & ' + w.bride;
      card.querySelector('.w-slug').textContent = '/w/' + w.slug;

      card.querySelector('.act-edit').addEventListener('click', function () { openWorkspace(w.id); });
      card.querySelector('.act-copy').addEventListener('click', function () { copyText(inviteUrl); });
      card.querySelector('.act-couple').addEventListener('click', function () { copyText(coupleUrl); });
      card.querySelector('.act-dup').addEventListener('click', function () {
        api('/api/admin/weddings', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ groom: w.groom, bride: w.bride, date: w.date, time: w.time, slug: w.slug + '-copy', config: w.config })
        }).then(function () { toast('Cloned!'); loadWeddings(); }).catch(function (e) { toast(e.message); });
      });
      card.querySelector('.act-del').addEventListener('click', function () {
        askConfirm('Delete Invitation?', 'Permanently delete "' + w.groom + ' & ' + w.bride + '" and all its guests, attendance responses, and wishes?', function () {
          api('/api/admin/weddings/' + w.id, { method: 'DELETE' })
            .then(function () { toast('Deleted'); loadWeddings(); })
            .catch(function (e) { toast(e.message); });
        });
      });
      grid.appendChild(card);
    });
  }
  $('#searchWeddings').addEventListener('input', renderWeddingsGrid);

  function loadWeddings() {
    $('#listView').hidden = false; $('#workspaceView').hidden = true;
    $('#listActions').hidden = false; $('#wsActions').hidden = true;
    $('#backBtn').hidden = true; $('#brandMark').hidden = false;
    $('#savePill').hidden = true; $('#topTitle').textContent = 'Wedding Studio';
    current = null; setDirty(false);

    api('/api/admin/weddings').then(function (data) {
      allWeddings = data.weddings || [];
      renderWeddingsGrid();
    }).catch(function (e) { toast(e.message); });
  }

  // Create Modal
  function openCreateModal() {
    $('#nw-groom').value = ''; $('#nw-bride').value = '';
    $('#createModal').hidden = false; $('#nw-groom').focus();
  }
  $('#newWeddingBtn').addEventListener('click', openCreateModal);
  $('#emptyNewBtn').addEventListener('click', openCreateModal);
  $('#cancelCreateBtn').addEventListener('click', function () { $('#createModal').hidden = true; });
  $('#createForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var p = PALETTES[Number($('#nw-palette').value)] || PALETTES[0];
    var isAr = $('#nw-lang').value === 'ar';
    var btn = $('#submitCreateBtn'); btn.disabled = true;
    api('/api/admin/weddings', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        groom: $('#nw-groom').value.trim(), bride: $('#nw-bride').value.trim(),
        date: $('#nw-date').value || '2027-03-12', time: '18:30',
        config: {
          envelopeColor: p.envColor, bgColor: p.bg, surfaceColor: p.surface, ink: p.ink, accent: p.accent,
          cardStyle: p.card, ornamentStyle: p.orn, envelopeStyle: p.env,
          rtl: isAr, nameFont: isAr ? 'Aref Ruqaa' : 'Alex Brush', bodyFont: isAr ? 'Cairo' : 'Montserrat'
        }
      })
    }).then(function (d) { $('#createModal').hidden = true; toast('Invitation created!'); openWorkspace(d.wedding.id); })
      .catch(function (err) { toast(err.message); })
      .finally(function () { btn.disabled = false; });
  });

  $('#backBtn').addEventListener('click', function () {
    if (isDirty) {
      askConfirm('Unsaved Changes', 'You have unsaved changes. Leave the editor and discard them?', loadWeddings, 'Discard & Leave');
      return;
    }
    loadWeddings();
  });
  $('#logoutBtn').addEventListener('click', function () {
    fetch('/api/admin/logout', { method: 'POST' }).then(function () { location.reload(); });
  });

  // Open Studio Workspace
  function openWorkspace(id) {
    api('/api/admin/weddings/' + id).then(function (data) {
      current = data.wedding;
      savedSlug = current.slug;
      currentGuests = data.guests || [];
      currentRsvps = data.rsvps || [];
      currentWishes = data.wishes || [];

      $('#listView').hidden = true; $('#workspaceView').hidden = false;
      $('#listActions').hidden = true; $('#wsActions').hidden = false;
      $('#backBtn').hidden = false; $('#brandMark').hidden = true;
      updateWsHeader();
      renderPaletteGrid();
      syncEditorForm();
      renderScheduleEditor();
      renderEventsEditor();
      renderMediaStatuses();
      renderGuestsList();
      renderRsvpsList();
      renderWishesList();
      setDirty(false);
      activeNav = 'couple'; activeMobileNav = 'edit';
      applyLayout();
      pushPreview();
      document.querySelectorAll('#viewSeg button').forEach(function (x) { x.classList.toggle('active', x.dataset.pview === 'cover'); });
      if (previewReady && frame.contentWindow) frame.contentWindow.postMessage({ type: 'PREVIEW_VIEW', view: 'cover' }, location.origin);
    }).catch(function (e) { toast(e.message); });
  }

  function updateWsHeader() {
    if (!current) return;
    $('#topTitle').textContent = current.config.brideFirst
      ? (current.bride + ' & ' + current.groom)
      : (current.groom + ' & ' + current.bride);
    $('#openLiveBtn').href = '/w/' + encodeURIComponent(savedSlug || current.slug);
    $('#cntGuests').textContent = String(currentGuests.length);
    $('#cntRsvps').textContent = String(currentRsvps.length);
    $('#cntWishes').textContent = String(currentWishes.length);
  }
  function copyInvite() { if (current) copyText(location.origin + '/w/' + encodeURIComponent(savedSlug || current.slug)); }
  function copyCouple() { if (current) copyText(location.origin + '/r/' + encodeURIComponent(current.coupleToken)); }
  $('#copyInviteBtn').addEventListener('click', copyInvite);
  $('#railCopyInvite').addEventListener('click', copyInvite);
  $('#copyCoupleBtn').addEventListener('click', copyCouple);
  $('#railCopyCouple').addEventListener('click', copyCouple);

  // Sync Inspector Form
  function syncEditorForm() {
    if (!current) return;
    $('#e-groom').value = current.groom || '';
    $('#e-bride').value = current.bride || '';
    $('#e-slug').value = current.slug || '';
    $('#e-date').value = current.date || '';
    $('#e-time').value = current.time || '';
    document.querySelectorAll('[data-cfg]').forEach(function (el) {
      var v = current.config[el.dataset.cfg];
      if (el.type === 'checkbox') el.checked = !!v; else el.value = v == null ? '' : v;
    });
    document.querySelectorAll('[data-tile-key]').forEach(function (group) {
      var key = group.dataset.tileKey;
      var curVal = current.config[key];
      group.querySelectorAll('.style-tile').forEach(function (btn) {
        btn.classList.toggle('active', btn.dataset.val === curVal);
      });
    });
    highlightActivePalette();
    updateFontPreviewBox();
    var zv = $('#zoomVal');
    if (zv) zv.textContent = Number(current.config.photoZoom || 1).toFixed(2).replace(/0$/, '') + 'x';
    var swapBtn = $('#swapNamesBtn');
    if (swapBtn) {
      swapBtn.textContent = current.config.brideFirst
        ? 'Order: Bride & Groom ⇄'
        : 'Order: Groom & Bride ⇄';
    }
  }

  ['groom', 'bride', 'slug', 'date', 'time'].forEach(function (k) {
    $('#e-' + k).addEventListener('input', function (e) {
      if (!current) return;
      current[k] = e.target.value; updateWsHeader(); markChanged();
    });
  });
  $('#swapNamesBtn').addEventListener('click', function () {
    if (!current) return;
    current.config.brideFirst = !current.config.brideFirst;
    syncEditorForm(); updateWsHeader(); markChanged();
  });
  document.querySelectorAll('[data-cfg]').forEach(function (el) {
    el.addEventListener('input', function () {
      if (!current) return;
      var k = el.dataset.cfg;
      current.config[k] = el.type === 'checkbox' ? el.checked : (el.type === 'range' ? Number(el.value) : el.value);
      if (k === 'photoZoom') {
        var zv = $('#zoomVal');
        if (zv) zv.textContent = Number(current.config.photoZoom || 1).toFixed(2).replace(/0$/, '') + 'x';
      }
      if ((k === 'photoOnCover' || k === 'parentsOnCover') && frame.contentWindow) {
        document.querySelectorAll('#viewSeg button').forEach(function (x) { x.classList.toggle('active', x.dataset.pview === 'cover'); });
        frame.contentWindow.postMessage({ type: 'PREVIEW_VIEW', view: 'cover' }, location.origin);
      }
      markChanged();
    });
  });
  document.querySelectorAll('[data-tile-key]').forEach(function (group) {
    var key = group.dataset.tileKey;
    var autoView = group.dataset.autoView;
    var autoJump = group.dataset.autoJump;
    group.querySelectorAll('.style-tile').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!current) return;
        current.config[key] = btn.dataset.val;
        syncEditorForm(); markChanged();
        // Auto-focus the preview iframe to show the exact part you just styled!
        if (frame.contentWindow) {
          if (autoJump) {
            frame.contentWindow.postMessage({ type: 'PREVIEW_JUMP', target: autoJump }, location.origin);
            document.querySelectorAll('#viewSeg button').forEach(function (x) { x.classList.toggle('active', x.dataset.pjump === autoJump); });
          } else if (autoView) {
            frame.contentWindow.postMessage({ type: 'PREVIEW_VIEW', view: autoView }, location.origin);
            document.querySelectorAll('#viewSeg button').forEach(function (x) { x.classList.toggle('active', x.dataset.pview === autoView); });
          }
        }
      });
    });
  });

  // Visual Evening Schedule Builder (syncs cleanly to current.config.schedule)
  var scheduleItems = [];
  function parseScheduleStr(str) {
    return (str || '').split('\\n').map(function (ln) { return ln.trim(); }).filter(Boolean).map(function (ln) {
      var i = ln.indexOf('|');
      return i > -1 ? { time: ln.slice(0, i).trim(), label: ln.slice(i + 1).trim() } : { time: '', label: ln };
    });
  }
  function serializeSchedule() {
    if (!current) return;
    current.config.schedule = scheduleItems
      .filter(function (x) { return x.time.trim() || x.label.trim(); })
      .map(function (x) { return (x.time.trim() ? (x.time.trim() + ' | ') : '') + x.label.trim(); })
      .join('\\n');
  }
  function renderScheduleEditor() {
    var box = $('#scheduleList'); box.textContent = '';
    if (!current) return;
    scheduleItems = parseScheduleStr(current.config.schedule);
    if (!scheduleItems.length) {
      box.innerHTML = '<p class="hint" style="margin:2px 0;">No schedule items yet — click below to add one.</p>';
      return;
    }
    scheduleItems.forEach(function (item, idx) {
      var row = document.createElement('div');
      row.className = 'sched-row';
      row.innerHTML =
        '<input type="text" class="sc-time" placeholder="7:30 PM">' +
        '<input type="text" class="sc-label" placeholder="Event description">' +
        '<div class="sched-acts">' +
          '<button type="button" class="btn sm icon-only sc-up" title="Move up" ' + (idx === 0 ? 'disabled' : '') + '>&uarr;</button>' +
          '<button type="button" class="btn sm icon-only sc-dn" title="Move down" ' + (idx === scheduleItems.length - 1 ? 'disabled' : '') + '>&darr;</button>' +
          '<button type="button" class="btn danger sm icon-only sc-del" title="Remove">&times;</button>' +
        '</div>';
      row.querySelector('.sc-time').value = item.time;
      row.querySelector('.sc-label').value = item.label;
      row.querySelector('.sc-time').addEventListener('input', function (e) { item.time = e.target.value; serializeSchedule(); markChanged(); });
      row.querySelector('.sc-label').addEventListener('input', function (e) { item.label = e.target.value; serializeSchedule(); markChanged(); });
      row.querySelector('.sc-up').addEventListener('click', function () {
        if (idx === 0) return;
        var t = scheduleItems[idx - 1]; scheduleItems[idx - 1] = scheduleItems[idx]; scheduleItems[idx] = t;
        serializeSchedule(); renderScheduleEditor(); markChanged();
      });
      row.querySelector('.sc-dn').addEventListener('click', function () {
        if (idx >= scheduleItems.length - 1) return;
        var t = scheduleItems[idx + 1]; scheduleItems[idx + 1] = scheduleItems[idx]; scheduleItems[idx] = t;
        serializeSchedule(); renderScheduleEditor(); markChanged();
      });
      row.querySelector('.sc-del').addEventListener('click', function () {
        scheduleItems.splice(idx, 1);
        serializeSchedule(); renderScheduleEditor(); markChanged();
      });
      box.appendChild(row);
    });
  }
  $('#addScheduleBtn').addEventListener('click', function () {
    if (!current) return;
    scheduleItems = parseScheduleStr(current.config.schedule);
    scheduleItems.push({ time: '8:00 PM', label: 'New moment' });
    serializeSchedule();
    renderScheduleEditor();
    markChanged();
    var inputs = document.querySelectorAll('#scheduleList .sc-label');
    if (inputs.length) inputs[inputs.length - 1].focus();
  });

  // Multi-Event Builder
  function renderEventsEditor() {
    var box = $('#eventsList'); box.textContent = '';
    if (!current) return;
    var evs = current.config.events || [];
    evs.forEach(function (ev, idx) {
      var div = document.createElement('div'); div.className = 'ev-item';
      div.innerHTML =
        '<div class="ev-head">' +
          '<span>Venue #' + (idx + 1) + '</span>' +
          '<div style="display:flex;gap:4px;">' +
            '<button type="button" class="btn sm ev-up" ' + (idx === 0 ? 'disabled' : '') + '>&uarr;</button>' +
            '<button type="button" class="btn sm ev-dn" ' + (idx === evs.length - 1 ? 'disabled' : '') + '>&darr;</button>' +
            '<button type="button" class="btn danger sm ev-del">Remove</button>' +
          '</div>' +
        '</div>' +
        '<div class="field"><label>Event Title</label><input class="ev-title" type="text" placeholder="Wedding Ceremony"></div>' +
        '<div class="two">' +
          '<div class="field"><label>Date</label><input class="ev-date" type="date"></div>' +
          '<div class="field"><label>Time</label><input class="ev-time" type="time"></div>' +
        '</div>' +
        '<div class="field"><label>Venue Name (shown on Map Window)</label><input class="ev-venue" type="text"></div>' +
        '<div class="field"><label>Address / City</label><input class="ev-addr" type="text"></div>' +
        '<div class="two">' +
          '<div class="field"><label>Google Maps Link (optional)</label><input class="ev-map" type="url" placeholder="https://www.google.com/maps/place/..."></div>' +
          '<div class="field"><label>Dress Code</label><input class="ev-dress" type="text" placeholder="Formal"></div>' +
        '</div>' +
        '<p class="hint" style="margin-top:-4px;">Tip: Enter the real venue name + city, or paste a full Google Maps URL with coordinates to drop the red pin accurately.</p>';

      div.querySelector('.ev-title').value = ev.title || '';
      div.querySelector('.ev-date').value = ev.date || '';
      div.querySelector('.ev-time').value = ev.time || '';
      div.querySelector('.ev-venue').value = ev.venue || '';
      div.querySelector('.ev-addr').value = ev.address || '';
      div.querySelector('.ev-map').value = ev.mapsUrl || '';
      div.querySelector('.ev-dress').value = ev.dressCode || '';

      function bind(cls, field) { div.querySelector(cls).addEventListener('input', function (e) { ev[field] = e.target.value; markChanged(); }); }
      bind('.ev-title', 'title'); bind('.ev-date', 'date'); bind('.ev-time', 'time');
      bind('.ev-venue', 'venue'); bind('.ev-addr', 'address'); bind('.ev-map', 'mapsUrl'); bind('.ev-dress', 'dressCode');

      div.querySelector('.ev-up').addEventListener('click', function () {
        if (idx === 0) return; var t = evs[idx - 1]; evs[idx - 1] = evs[idx]; evs[idx] = t; renderEventsEditor(); markChanged();
      });
      div.querySelector('.ev-dn').addEventListener('click', function () {
        if (idx >= evs.length - 1) return; var t = evs[idx + 1]; evs[idx + 1] = evs[idx]; evs[idx] = t; renderEventsEditor(); markChanged();
      });
      div.querySelector('.ev-del').addEventListener('click', function () { evs.splice(idx, 1); renderEventsEditor(); markChanged(); });
      box.appendChild(div);
    });
  }
  $('#addEventBtn').addEventListener('click', function () {
    if (!current) return;
    current.config.events.push({
      id: 'evt-' + Date.now(), title: 'Reception', date: current.date || '2027-03-12',
      time: '20:00', venue: '', address: '', mapsUrl: '', dressCode: ''
    });
    renderEventsEditor(); markChanged();
  });

  // Media Uploads
  function renderMediaStatuses() {
    if (!current) return;
    function draw(elId, url, isAudio, clearFn) {
      var el = $(elId); el.textContent = '';
      if (!url) { el.innerHTML = '<span class="hint">None uploaded</span>'; return; }
      if (isAudio) { var sp = document.createElement('span'); sp.className = 'badge yes'; sp.textContent = 'Song uploaded'; el.appendChild(sp); }
      else { var img = document.createElement('img'); img.className = 'media-thumb'; img.src = url; el.appendChild(img); }
      var rm = document.createElement('button'); rm.type = 'button'; rm.className = 'btn danger sm'; rm.textContent = 'Remove';
      rm.addEventListener('click', clearFn); el.appendChild(rm);
    }
    draw('#bgStatus', current.config.bgImage, false, function () { current.config.bgImage = ''; renderMediaStatuses(); markChanged(); });
    draw('#photoStatus', current.config.photo, false, function () { current.config.photo = ''; renderMediaStatuses(); markChanged(); });
    draw('#musicStatus', current.config.music, true, function () { current.config.music = ''; renderMediaStatuses(); markChanged(); });
  }
  function compressImageFile(file, maxDim) {
    return new Promise(function (resolve) {
      if (!file.type || !file.type.startsWith('image/') || file.type === 'image/gif') { resolve(file); return; }
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        var scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        var c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(function (blob) {
          resolve(blob ? new File([blob], 'photo.jpg', { type: 'image/jpeg' }) : file);
        }, 'image/jpeg', 0.84);
      };
      img.onerror = function () { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });
  }
  function handleUpload(inputId, cfgKey, kind) {
    $(inputId).addEventListener('change', function (e) {
      var file = e.target.files[0]; if (!file || !current) return;
      toast('Uploading...');
      var prep = kind === 'image' ? compressImageFile(file, cfgKey === 'photo' ? 1200 : 1600) : Promise.resolve(file);
      prep.then(function (readyFile) {
        var fd = new FormData(); fd.append('file', readyFile); fd.append('kind', kind);
        return fetch('/api/admin/upload', { method: 'POST', body: fd });
      }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          e.target.value = '';
          if (!res.ok) { toast(res.d.error || 'Upload failed'); return; }
          current.config[cfgKey] = res.d.url;
          renderMediaStatuses(); markChanged(); toast('Uploaded! Click Save to persist.');
        }).catch(function () { toast('Upload failed'); });
    });
  }
  handleUpload('#up-bg', 'bgImage', 'image');
  handleUpload('#up-photo', 'photo', 'image');
  handleUpload('#up-music', 'music', 'audio');

  // Save Wedding
  function saveWedding() {
    if (!current) return;
    var btn = $('#saveBtn'), mbtn = $('#mobileSaveBtn');
    btn.disabled = true; mbtn.disabled = true; btn.textContent = 'Saving...';
    api('/api/admin/weddings/' + current.id, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slug: current.slug, groom: current.groom, bride: current.bride,
        date: current.date, time: current.time, config: current.config
      })
    }).then(function (d) {
      current = d.wedding; savedSlug = current.slug;
      syncEditorForm(); updateWsHeader(); pushPreview(); setDirty(false);
      toast('Changes saved!');
    }).catch(function (e) { toast(e.message); })
      .finally(function () { btn.disabled = false; mbtn.disabled = false; btn.textContent = 'Save'; });
  }
  $('#saveBtn').addEventListener('click', saveWedding);
  $('#mobileSaveBtn').addEventListener('click', saveWedding);
  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's' && current) { e.preventDefault(); saveWedding(); }
  });

  // Guests, RSVPs & Wishes
  function renderGuestsList() {
    var box = $('#guestsList'); box.textContent = ''; updateWsHeader();
    if (!currentGuests.length) { box.innerHTML = '<p class="hint" style="text-align:center;padding:20px;">No personalized guests added yet.</p>'; return; }
    currentGuests.forEach(function (g) {
      var link = location.origin + '/w/' + encodeURIComponent(current.slug) + '?g=' + encodeURIComponent(g.token);
      var waMsg = 'Dear ' + g.name + ', you are invited to the wedding of ' + current.groom + ' & ' + current.bride + '! Open your invitation here: ' + link;
      var badge = !g.rsvp ? '<span class="badge pending">Pending</span>' : (g.rsvp.attending ? '<span class="badge yes">Attending (' + Number(g.rsvp.guestCount || 0) + ')</span>' : '<span class="badge no">Declined</span>');
      var card = document.createElement('div'); card.className = 'row-card';
      card.innerHTML =
        '<div class="row-card-main"><strong></strong><span class="hint"></span></div>' +
        '<div class="row-card-actions">' + badge +
          '<button class="btn sm g-copy" type="button">Copy Link</button>' +
          '<a class="btn sm" target="_blank" rel="noopener noreferrer">WhatsApp</a>' +
          '<button class="btn danger sm g-del" type="button">Delete</button>' +
        '</div>';
      card.querySelector('strong').textContent = g.name;
      card.querySelector('.hint').textContent = (g.maxSeats ? ('Max ' + g.maxSeats + ' seats') : 'Unlimited seats') + (g.note ? (' · ' + g.note) : '');
      card.querySelector('a').href = 'https://wa.me/?text=' + encodeURIComponent(waMsg);
      card.querySelector('.g-copy').addEventListener('click', function () { copyText(link); });
      card.querySelector('.g-del').addEventListener('click', function () {
        askConfirm('Remove Guest?', 'Remove personalized link for "' + g.name + '"?', function () {
          api('/api/admin/weddings/' + current.id + '/guests/' + g.id, { method: 'DELETE' })
            .then(function () { currentGuests = currentGuests.filter(function (x) { return x.id !== g.id; }); renderGuestsList(); toast('Guest removed'); })
            .catch(function (e) { toast(e.message); });
        });
      });
      box.appendChild(card);
    });
  }
  $('#addGuestForm').addEventListener('submit', function (e) {
    e.preventDefault(); if (!current) return;
    var seatsVal = $('#g-seats').value;
    api('/api/admin/weddings/' + current.id + '/guests', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: $('#g-name').value.trim(), maxSeats: seatsVal ? Number(seatsVal) : null, note: $('#g-note').value.trim() })
    }).then(function (d) {
      currentGuests.unshift(d.guest); $('#g-name').value = ''; $('#g-seats').value = ''; $('#g-note').value = '';
      renderGuestsList(); toast('Guest link created!');
    }).catch(function (e) { toast(e.message); });
  });

  function renderRsvpsList() {
    updateWsHeader();
    var att = currentRsvps.filter(function (r) { return r.attending; });
    var dec = currentRsvps.filter(function (r) { return !r.attending; });
    var seats = att.reduce(function (s, r) { return s + (r.guestCount || 0); }, 0);
    $('#rsvpStatsBar').innerHTML =
      '<div class="stat-card"><span>Confirmed Seats</span><strong>' + seats + '</strong></div>' +
      '<div class="stat-card"><span>Attending</span><strong>' + att.length + '</strong></div>' +
      '<div class="stat-card"><span>Declined</span><strong>' + dec.length + '</strong></div>' +
      '<div class="stat-card"><span>Total Replies</span><strong>' + currentRsvps.length + '</strong></div>';
    var box = $('#rsvpsList'); box.textContent = '';
    if (!currentRsvps.length) { box.innerHTML = '<p class="hint" style="text-align:center;padding:20px;">No attendance responses yet.</p>'; return; }
    currentRsvps.forEach(function (r) {
      var card = document.createElement('div'); card.className = 'row-card';
      card.innerHTML =
        '<div class="row-card-main"><strong></strong><span class="hint r-note"></span></div>' +
        '<div class="row-card-actions">' +
          '<span class="badge ' + (r.attending ? 'yes' : 'no') + '">' + (r.attending ? ('Attending · ' + Number(r.guestCount || 0)) : 'Declined') + '</span>' +
          '<span class="hint r-date"></span>' +
          '<button class="btn danger sm r-del" type="button">Delete</button>' +
        '</div>';
      card.querySelector('strong').textContent = r.guestName;
      card.querySelector('.r-note').textContent = r.note || 'No note';
      card.querySelector('.r-date').textContent = (r.updatedAt || r.createdAt || '').slice(0, 10);
      card.querySelector('.r-del').addEventListener('click', function () {
        askConfirm('Delete Response?', 'Delete attendance response from "' + r.guestName + '"?', function () {
          api('/api/admin/weddings/' + current.id + '/rsvps/' + r.id, { method: 'DELETE' })
            .then(function () { currentRsvps = currentRsvps.filter(function (x) { return x.id !== r.id; }); renderRsvpsList(); toast('Response deleted'); })
            .catch(function (e) { toast(e.message); });
        });
      });
      box.appendChild(card);
    });
  }
  $('#exportCsvBtn').addEventListener('click', function () {
    if (!current) return;
    var header = ['Name', 'Status', 'Seats', 'Note', 'Date'];
    var lines = [header.join(',')].concat(currentRsvps.map(function (r) {
      return [r.guestName, r.attending ? 'Attending' : 'Declined', r.attending ? r.guestCount : 0, r.note, (r.updatedAt || r.createdAt || '').slice(0, 10)].map(function (v) {
        var s = String(v == null ? '' : v);
        if (/^[=+\\-@\\t\\r]/.test(s)) s = "'" + s;
        return '"' + s.replace(/"/g, '""') + '"';
      }).join(',');
    }));
    var blob = new Blob([lines.join('\\n')], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a'); a.href = url; a.download = current.slug + '-attendance.csv'; a.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  });

  function renderWishesList() {
    updateWsHeader();
    var box = $('#wishesList'); box.textContent = '';
    if (!currentWishes.length) { box.innerHTML = '<p class="hint" style="text-align:center;padding:20px;">No wishes posted yet.</p>'; return; }
    currentWishes.forEach(function (w) {
      var card = document.createElement('div'); card.className = 'row-card';
      card.innerHTML =
        '<div class="row-card-main"><strong></strong><div class="w-msg" style="white-space:pre-line;margin-top:4px;"></div></div>' +
        '<div class="row-card-actions"><span class="hint w-date"></span><button class="btn danger sm w-del" type="button">Delete</button></div>';
      card.querySelector('strong').textContent = w.authorName;
      card.querySelector('.w-msg').textContent = w.message;
      card.querySelector('.w-date').textContent = (w.createdAt || '').slice(0, 10);
      card.querySelector('.w-del').addEventListener('click', function () {
        askConfirm('Delete Wish?', 'Remove wish from "' + w.authorName + '"?', function () {
          api('/api/admin/weddings/' + current.id + '/wishes/' + w.id, { method: 'DELETE' })
            .then(function () { currentWishes = currentWishes.filter(function (x) { return x.id !== w.id; }); renderWishesList(); toast('Wish deleted'); })
            .catch(function (e) { toast(e.message); });
        });
      });
      box.appendChild(card);
    });
  }

  loadWeddings();
})();
</script>
</body>
</html>`;
}

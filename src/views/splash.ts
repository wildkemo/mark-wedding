import { escapeHtml } from '../html';

export function renderSplashPage(title = 'Private Invitation'): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${escapeHtml(title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Montserrat:wght@300;400;500&display=swap">
  <style>
    * { box-sizing: border-box; }
    html, body { height: 100%; margin: 0; }
    body {
      display: grid;
      place-items: center;
      padding: 24px;
      background:
        radial-gradient(70% 50% at 50% 0%, rgba(157, 123, 72, 0.14), transparent 70%),
        radial-gradient(60% 45% at 100% 100%, rgba(157, 123, 72, 0.10), transparent 70%),
        #f7f2ea;
      color: #2b2520;
      font-family: 'Montserrat', system-ui, sans-serif;
      text-align: center;
      -webkit-font-smoothing: antialiased;
    }
    .frame {
      position: fixed;
      inset: 14px;
      border: 1px solid rgba(157, 123, 72, 0.35);
      pointer-events: none;
    }
    .frame::after {
      content: "";
      position: absolute;
      inset: 6px;
      border: 1px solid rgba(157, 123, 72, 0.18);
    }
    .card {
      max-width: 440px;
      padding: 48px 34px;
      background: #fffdf9;
      border: 1px solid rgba(157, 123, 72, 0.38);
      border-radius: 12px;
      box-shadow: 0 24px 60px rgba(43, 37, 32, 0.08);
      position: relative;
      animation: rise .7s cubic-bezier(.22, 1, .36, 1) both;
    }
    .card::after {
      content: "";
      position: absolute;
      inset: 8px;
      border: 1px solid rgba(157, 123, 72, 0.18);
      border-radius: 7px;
      pointer-events: none;
    }
    @keyframes rise {
      from { opacity: 0; transform: translate3d(0, 18px, 0); }
      to { opacity: 1; transform: translate3d(0, 0, 0); }
    }
    .seal {
      width: 58px;
      height: 58px;
      margin: 0 auto 20px;
      border-radius: 50%;
      background: radial-gradient(circle at 32% 28%, #d4b47c, #9d7b48 75%);
      display: grid;
      place-items: center;
      color: #fffdf9;
      box-shadow: 0 8px 20px rgba(157, 123, 72, 0.28);
    }
    h1 {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-weight: 600;
      font-size: 2.2rem;
      margin: 0 0 12px;
      line-height: 1.12;
      color: #2b2520;
    }
    p {
      margin: 0;
      color: #6b6157;
      line-height: 1.65;
      font-size: 0.94rem;
    }
  </style>
</head>
<body>
  <div class="frame" aria-hidden="true"></div>
  <main class="card">
    <div class="seal" aria-hidden="true">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
        <rect x="3" y="5" width="18" height="14" rx="2"/>
        <path d="m3 7 9 6 9-6"/>
      </svg>
    </div>
    <h1>${escapeHtml(title)}</h1>
    <p>Please open the personal wedding invitation link that was shared with you.</p>
  </main>
</body>
</html>`;
}

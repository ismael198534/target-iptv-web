# Target IPTV Player Website

Official Target IPTV Player website, app-activation checkout and customer account portal — website release **2.5.24**.

Target IPTV Player is a media player only. The website and app do not include, sell or provide channels, playlists, provider accounts, movies, series or live-stream subscriptions.

## Website features

- Responsive product website and app presentation
- €5 fixed yearly and €15 lifetime app-activation checkout
- Stripe Checkout, verified webhooks and automatic device-bound license claims
- Customer registration, secure login and 14-day signed sessions
- Personal device management: add, edit and remove up to 20 devices
- Playlist management: add, edit and remove up to 20 sources per account
- Xtream Codes server support (URL, username, password and optional EPG)
- M3U / M3U8 playlist URL support with optional EPG
- Server credentials and playlist URLs encrypted with AES-256-GCM in private Vercel Blob storage
- Passwords protected with per-account salted scrypt hashes
- Private, owner-scoped account records and optimistic concurrency checks
- Arabic customer dashboard with responsive desktop, tablet and mobile layouts
- Terms, privacy, contact, success, robots and sitemap pages

## Local setup

    npm ci
    vercel link --project target-iptv-web
    vercel env pull .env.local --environment development
    npm run dev

Open http://localhost:3000.

Run production checks:

    npm run lint
    npm run build
    npm audit --omit=dev

## Environment variables

| Variable | Purpose |
|---|---|
| NEXT_PUBLIC_SITE_URL | Production HTTPS origin |
| NEXT_PUBLIC_APP_DOWNLOAD_URL | Official app download page |
| STRIPE_SECRET_KEY | Stripe secret key, server-side only |
| STRIPE_WEBHOOK_SECRET | Signature secret for /api/webhook |
| TARGET_ONLINE_LICENSE_PRIVATE_KEY_BASE64 | Online Ed25519 PKCS#8 DER signing key, Base64 |
| BLOB_STORE_ID | Private Vercel Blob store ID (provisioned by Vercel Storage connection) |
| VERCEL_OIDC_TOKEN | Vercel-managed OIDC credential for local development; automatically injected on Vercel |
| TARGET_USER_SESSION_SECRET | Secret HMAC key for signing user sessions |
| TARGET_USER_DATA_ENCRYPTION_KEY_BASE64 | 32-byte AES-256-GCM key for saved server credentials |

Never commit .env.local, any signing key, session secret, encryption key or Stripe secret. Vercel production and preview use encrypted environment variables and OIDC access to the private Blob store.

## Account storage

The customer account portal stores one private JSON record per user and a private email index. Account updates use conditional ETag writes to avoid overwriting concurrent changes. A weak ETag is normalized to its strong form before If-Match writes.

Device records store the entered Device Key, display name, platform, model, optional MAC address and notes. Device addition records the key supplied by the user; the website does not claim cryptographic proof of device possession.

Xtream credentials, M3U URLs and EPG URLs are encrypted before storage. The server decrypts them only for the authenticated account's own management session. Passwords are never returned by the playlist-list API.

The account portal currently uses email/password registration without email verification or self-service password reset. Configure an email delivery provider and verification/reset flow before making account recovery a public support promise.

## Private Blob setup

1. Use the private Vercel Blob store target-iptv-manual-licenses.
2. Connect it to the target-iptv-web project for Production, Preview and Development with Vercel OIDC.
3. Add TARGET_USER_SESSION_SECRET and TARGET_USER_DATA_ENCRYPTION_KEY_BASE64 as Sensitive environment variables in those environments.
4. Keep the AES key stable. Rotating it requires re-encrypting all saved server credentials first.

The same private store also holds the separate manual-license queue under its own manual-activation/ prefix. Do not expose private Blob URLs or static read/write tokens to browsers.

## Stripe checkout and license activation

1. The direct app opens checkout with its Device Key and secure installation claim token.
2. Checkout copies the plan and device information to Stripe Session and PaymentIntent metadata.
3. The verified webhook processes the paid session idempotently.
4. The app calls /api/license/claim; the server confirms payment and license state.
5. The app validates the signed device-bound entitlement before saving it securely.

The app activation is separate from IPTV content access. Customers must obtain lawful playlist/server access independently from their provider.

## Deployment

- Next.js 16.5.3
- React 19.2.4
- Node.js 24.x on Vercel
- Tailwind CSS 4
- Stripe 22.x
- Vercel Blob 3.0.1

Deploy from this repository's root to the target-iptv-web Vercel project. Keep the GitHub default branch and production deployment source in sync.

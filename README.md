# hosseincut.me

Static portfolio site for Hossein Torkzadeh (short-form video editor for real estate). Hosted on Cloudflare Pages.

- `index.html`, `before-after.html`, `404.html`: pages (plain HTML/CSS/JS)
- `media/`: 540x960 preview reels + posters. Drop `media/intro.mp4` in to switch on the hero intro video.
- `functions/api/sample.js`: free-sample form backend (Turnstile + delivery). Secrets in Pages settings: `TURNSTILE_SECRET`, `WEB3FORMS_KEY`.
- Form destination: the Web3Forms key (`WEB3FORMS_KEY`) is registered to the address that receives requests (target: HosseinTK@hosseincut.me, Zoho Mail). Changing the destination = new key in Pages settings, no code change. No Cloudflare Email Routing (Zoho MX records go in DNS, DNS-only).
- `_headers`, `_redirects`, `robots.txt`, `sitemap.xml`, favicons, `og-image.jpg`.

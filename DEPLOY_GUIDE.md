# 🐘 Chintu PWA — Deploy Guide (100% FREE)

## What You Get
A full-screen mobile app that kids can install on their Android phone from a link.
No Play Store. No fees. Just share the link!

---

## Step 1: Get Your Anthropic API Key

⚠️ IMPORTANT: Right now the app uses Claude's built-in API (works in claude.ai artifacts).
For the deployed version, you need your own API key.

1. Go to https://console.anthropic.com
2. Create an account (free tier gives you some credits)
3. Go to API Keys → Create Key
4. Copy the key

Then open `src/App.jsx` and find every `fetch("https://api.anthropic.com/v1/messages"` call.
Add this header to each one:

```js
headers: {
  "Content-Type": "application/json",
  "x-api-key": "YOUR_API_KEY_HERE",        // ← add this
  "anthropic-version": "2023-06-01",        // ← add this
  "anthropic-dangerous-direct-browser-access": "true"  // ← add this
},
```

🔒 FOR PRODUCTION: Instead of putting the key in frontend code, create a small 
backend proxy (see "Optional: Secure Backend" section below).

---

## Step 2: Push to GitHub

1. Go to https://github.com → New Repository
2. Name it: `chintu-chatbot`
3. Keep it Public (or Private, both work)
4. On your computer, open terminal in the `chintu-pwa` folder:

```bash
git init
git add .
git commit -m "Chintu - Tenglish chatbot PWA"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/chintu-chatbot.git
git push -u origin main
```

---

## Step 3: Deploy to Vercel (FREE)

1. Go to https://vercel.com → Sign up with GitHub (free)
2. Click "Add New" → "Project"
3. Import your `chintu-chatbot` repo
4. Framework Preset: **Vite** (auto-detected)
5. Click **Deploy**
6. Wait 1-2 minutes → You get a URL like: `chintu-chatbot.vercel.app`

That's it! The app is live! 🎉

---

## Step 4: Install on Android Phone

1. Open Chrome on your Android phone
2. Go to your Vercel URL: `https://chintu-chatbot.vercel.app`
3. Chrome will show a banner: "Add Chintu to Home screen" → Tap it!
   - If no banner: Tap ⋮ (3 dots menu) → "Add to Home screen" → "Add"
4. Chintu app icon appears on your home screen!
5. Open it — full-screen app, no browser bar, looks like a real app! 🐘

---

## Share With Others

Just send anyone this link:
```
https://chintu-chatbot.vercel.app
```
They open it on their phone → Add to Home Screen → Done!

You can also create a QR code at https://qr.io for free.

---

## Optional: Custom Domain (FREE)

If you want `chintu.yourdomain.com`:
1. Buy a domain (~₹99/year on GoDaddy/Namecheap)
2. In Vercel → Settings → Domains → Add your domain
3. Update DNS records as shown

Or use a free subdomain:
- Vercel gives you `your-project.vercel.app` for free

---

## Optional: Secure Backend (Recommended for Production)

Instead of exposing your API key in frontend code, create a tiny backend:

### Option A: Vercel Serverless Function (FREE, easiest)

Create file `api/chat.js` in your project root:

```js
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify(req.body),
  });
  
  const data = await response.json();
  res.status(200).json(data);
}
```

Then in Vercel dashboard → Settings → Environment Variables:
- Add `ANTHROPIC_API_KEY` = your key

And update `App.jsx` to call `/api/chat` instead of the Anthropic URL directly.

### Option B: Cloudflare Workers (FREE tier: 100K requests/day)

Same concept — a tiny proxy that adds your API key server-side.

---

## Updating the App

Any time you push to GitHub, Vercel auto-deploys within 1-2 minutes.
The PWA auto-updates on users' phones next time they open it!

```bash
# Make changes to src/App.jsx
git add .
git commit -m "Updated Chintu responses"
git push
# → Vercel deploys automatically!
```

---

## Project Structure

```
chintu-pwa/
├── index.html          # Entry HTML with PWA meta tags
├── package.json        # Dependencies
├── vite.config.js      # Vite + PWA plugin config
├── public/
│   ├── favicon.svg     # Browser tab icon
│   ├── icon-192.png    # Android app icon
│   ├── icon-512.png    # Android splash / large icon
│   └── apple-touch-icon.png  # iOS icon
└── src/
    ├── main.jsx        # React entry point
    └── App.jsx         # Chintu chatbot (your main code)
```

---

## Troubleshooting

**"Add to Home Screen" not showing?**
- Must be served over HTTPS (Vercel does this automatically)
- Must have valid manifest.json (PWA plugin generates this)
- Try: Chrome menu → ⋮ → "Install app" or "Add to Home screen"

**App not updating?**
- Close and reopen the app
- Or: Chrome → Settings → Site Settings → your URL → Clear data

**API not working?**
- Check API key is correct
- Check you have credits in console.anthropic.com
- Check browser console for errors (Chrome → DevTools → Console)
```

---

## Cost Summary

| Item | Cost |
|------|------|
| Vercel hosting | FREE (hobby plan) |
| GitHub repo | FREE |
| Domain | FREE (*.vercel.app) |
| Anthropic API | FREE tier available, then pay-per-use |
| **Total** | **₹0** |

🐘 Happy deploying! Chintu is ready to make Telugu kids smile! 🎉

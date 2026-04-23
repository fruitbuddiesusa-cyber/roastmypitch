# 🚀 RoastMyPitch.ai — Complete Setup Guide

Everything you need to go from zero to live. Follow these steps in order.

---

## Step 1: Run Setup Script

```bash
cd roastmypitch
chmod +x setup.sh
./setup.sh
```

This will:
- ✅ Check Node.js, npm, git are installed
- ✅ Install all dependencies
- ✅ Create `.env.local` with auto-generated secret
- ✅ Initialize database files
- ✅ Build the project
- ✅ Set up git

---

## Step 2: Add AI API Key (REQUIRED for real roasts)

Without this, the app gives random scores. With this, it gives real AI-powered analysis.

### Option A: OpenAI (Recommended — $5 credit lasts 1000+ roasts)

1. Go to [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Create account (free)
3. Add $5 credit (billing page)
4. Click "Create new secret key"
5. Copy the key

Edit `.env.local`:
```
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxx
OPENAI_MODEL=gpt-4o-mini
```

**Why gpt-4o-mini?** It's cheap ($0.15/1M tokens), fast, and good enough for text analysis. A typical roast uses ~2000 tokens = $0.0003 per roast. $5 = ~16,000 roasts.

### Option B: Google Gemini (Free tier — 15 requests/min)

1. Go to [aistudio.google.com/apikey](https://aistudio.google.com/apikey)
2. Create API key
3. Copy it

Edit `.env.local`:
```
OPENAI_API_KEY=your-gemini-api-key
OPENAI_API_BASE=https://generativelanguage.googleapis.com/v1beta/openai
OPENAI_MODEL=gemini-2.0-flash
```

**Why Gemini?** Free tier is generous. 15 requests/min, 1M tokens/min. Good for hackathon.

### Option C: No AI Key (Mock mode)

If you skip this step, the app still works but gives random scores. Fine for demo/testing.

---

## Step 3: Add Razorpay (India payments)

1. Go to [razorpay.com](https://razorpay.com)
2. Sign up with PAN card + bank account (takes 10 min)
3. Go to Settings → API Keys → Generate Key
4. Copy Key ID and Key Secret

Edit `.env.local`:
```
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx
```

**Test mode:** Use `rzp_test_` keys for testing. Switch to `rzp_live_` for real payments.

---

## Step 4: Add LemonSqueezy (Global payments)

1. Go to [lemonsqueezy.com](https://lemonsqueezy.com)
2. Sign up (free, no company needed, just email)
3. Go to Products → New Product:
   - Name: "Single Roast", Price: $4.99, Type: Digital
   - Name: "5-Roast Pack", Price: $14.99, Type: Digital
   - Name: "Unlimited Monthly", Price: $29.99, Type: Digital, Subscription: Monthly
4. For each product, copy the **Variant ID** (from the product page URL)
5. Go to Settings → API → Create API Key
6. Copy Store ID (from Settings → Stores)

Edit `.env.local`:
```
LEMONSQUEEZY_API_KEY=xxxxxxxxxxxxxxxxxxxxxxxx
LEMONSQUEEZY_STORE_ID=xxxxx
LEMONSQUEEZY_VARIANT_SINGLE=xxxxx
LEMONSQUEEZY_VARIANT_PACK5=xxxxx
LEMONSQUEEZY_VARIANT_MONTHLY=xxxxx
```

7. Set webhook:
   - Go to Settings → Webhooks → Add Endpoint
   - URL: `https://your-domain.vercel.app/api/payment/lemonsqueezy/webhook`
   - Events: `order_paid`
   - Copy the Signing Secret

Edit `.env.local`:
```
LEMONSQUEEZY_WEBHOOK_SECRET=xxxxx
```

---

## Step 5: Set Admin Token

This protects your admin panel.

Edit `.env.local`:
```
ADMIN_TOKEN=any-random-string-you-want-make-it-long
```

Example: `ADMIN_TOKEN=roast-admin-2024-xyz-123`

---

## Step 6: Test Locally

```bash
npm run dev
```

Open in browser:
- **Landing page:** http://localhost:3000
- **Login:** http://localhost:3000/login
- **Dashboard:** http://localhost:3000/dashboard
- **Admin panel:** http://localhost:3000/admin

### Test checklist:
1. ✅ Landing page loads
2. ✅ Sign up works (get 2 free credits)
3. ✅ Submit a roast (check AI response quality)
4. ✅ Buy credits tab shows both INR and USD pricing
5. ✅ Admin panel shows stats (enter your ADMIN_TOKEN)
6. ✅ Referral code shows on dashboard

---

## Step 7: Deploy to Vercel

### Option A: GitHub → Vercel (Recommended)

1. Push to GitHub:
```bash
cd roastmypitch
git init
git add .
git commit -m "initial"
gh repo create roastmypitch --public --push
```

2. Go to [vercel.com](https://vercel.com)
3. Click "Add New Project"
4. Import your GitHub repo
5. Add environment variables:
   - Copy ALL values from your `.env.local`
   - Update `NEXTAUTH_URL` to your Vercel domain
   - Update `NEXT_PUBLIC_APP_URL` to your Vercel domain
6. Click Deploy

### Option B: CLI Deploy

```bash
npx vercel
# Follow prompts
# Then add env vars:
npx vercel env add OPENAI_API_KEY
npx vercel env add RAZORPAY_KEY_ID
npx vercel env add RAZORPAY_KEY_SECRET
# ... etc for all vars
```

---

## Step 8: Connect Domain

1. In Vercel dashboard → your project → Settings → Domains
2. Add your domain
3. Update DNS (Vercel shows you exactly what to add):
   - Type: A Record, Name: @, Value: 76.76.21.21
   - Type: CNAME, Name: www, Value: cname.vercel-dns.com
4. Wait 5-10 minutes for DNS propagation
5. SSL is automatic

Update `.env.local` (or Vercel env vars):
```
NEXTAUTH_URL=https://your-domain.com
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

---

## Step 9: Setup n8n Automation

### Option A: n8n Cloud (Free tier)

1. Go to [n8n.io](https://n8n.io)
2. Sign up for free tier (500 executions/month)
3. Import each workflow from `n8n/` folder:
   - `workflow-1-twitter-autopost.json` — Auto-tweet every 4 hours
   - `workflow-2-email-sequence.json` — 5-email drip on signup
   - `workflow-3-daily-stats.json` — Daily stats report
   - `workflow-4-share-unlock.json` — Share → +1 credit
   - `workflow-5-whatsapp-broadcast.json` — Weekly WhatsApp blast
4. Connect your credentials (Twitter, email SMTP, etc.)
5. Activate workflows

### Option B: Self-hosted n8n (Free, unlimited)

```bash
npx n8n
# Opens at http://localhost:5678
# Import workflows and connect credentials
```

---

## Step 10: Launch Day Checklist

- [ ] Site is live on your domain
- [ ] AI is working (test a roast)
- [ ] Razorpay is in LIVE mode (not test)
- [ ] LemonSqueezy webhook is receiving events
- [ ] Admin panel shows real data
- [ ] n8n workflows are active
- [ ] Post on Twitter (build-in-public thread)
- [ ] Post on Reddit (r/SideProject, r/IndianStartups)
- [ ] Submit to ProductHunt
- [ ] Share in WhatsApp groups
- [ ] Post on LinkedIn

---

## 🔧 Troubleshooting

### "AI not working / random scores"
→ Check `OPENAI_API_KEY` is set in `.env.local`
→ Check the API key is valid (test on platform.openai.com)
→ App falls back to mock mode if API fails — check terminal for errors

### "Payment not working"
→ Check Razorpay keys are correct
→ Make sure you're using `rzp_test_` for testing
→ Check browser console for errors

### "Admin panel not loading"
→ Check `ADMIN_TOKEN` is set in `.env.local`
→ Enter the EXACT same token at `/admin`

### "Build fails"
→ Run `npm install` first
→ Check Node.js version: `node -v` (need 18+)
→ Check for TypeScript errors: `npx tsc --noEmit`

### "Vercel deploy fails"
→ Make sure ALL env vars are added in Vercel dashboard
→ Check build logs in Vercel dashboard
→ Common: missing `NEXTAUTH_SECRET`

---

## 💰 Cost Breakdown

| Item | Cost | Notes |
|------|------|-------|
| Vercel hosting | Free | Free tier handles 100GB bandwidth |
| OpenAI API | ~$0.0003/roast | $5 lasts ~16,000 roasts |
| Razorpay | 2% per transaction | Only on paid transactions |
| LemonSqueezy | 5% + $0.50 per sale | Only on paid transactions |
| Domain | ~$10/year | Already have |
| n8n Cloud | Free | 500 executions/month |
| **Total startup cost** | **~$5** | Just the OpenAI credit |

---

## 📁 What's in Each File

```
roastmypitch/
├── setup.sh                    ← Run this first
├── .env.example                ← Template for .env.local
├── .env.local                  ← Your actual keys (DO NOT COMMIT)
├── app/
│   ├── page.tsx                ← Landing page
│   ├── login/page.tsx          ← Login/signup
│   ├── dashboard/page.tsx      ← User dashboard
│   ├── results/page.tsx        ← Roast results
│   ├── admin/page.tsx          ← Admin panel
│   └── api/
│       ├── roast/route.ts      ← AI analysis engine
│       ├── auth/               ← Login/signup API
│       ├── payment/            ← Razorpay + LemonSqueezy
│       ├── user/               ← Credits + roasts history
│       ├── admin/              ← Admin stats + user mgmt
│       └── stats/              ← Public stats
├── lib/
│   ├── ai.ts                   ← AI engine (OpenAI/Gemini)
│   ├── auth.ts                 ← NextAuth config
│   ├── db.ts                   ← Database (JSON files)
│   ├── razorpay.ts             ← Razorpay integration
│   ├── lemonsqueezy.ts         ← LemonSqueezy integration
│   └── types.ts                ← TypeScript types
├── components/
│   ├── Navbar.tsx              ← Shared navigation
│   └── SessionProvider.tsx     ← Auth wrapper
├── middleware.ts                ← Rate limiting + security
├── n8n/                        ← Marketing automation workflows
└── COMPETITIVE_ANALYSIS.md     ← Internal strategy doc
```

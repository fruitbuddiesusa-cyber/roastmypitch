# RoastMyPitch.ai 🔥💀

**Brutally honest AI feedback for your pitch, landing page, resume, or anything.**

Built for [Hackathon Name] — $10,000 Prize Pool

## What It Does

1. User pastes any text (pitch deck, landing page, LinkedIn, resume, cold email)
2. AI analyzes it across 6-8 dimensions with a weighted rubric
3. Returns a score out of 100 + categorized breakdown
4. Gives 4-6 brutal-but-constructive roasts with fix suggestions
5. Generates a shareable "Roast Card" for social media

## Why It Wins

- **Built-in virality**: Every result is shareable ("I got a 34/100 💀")
- **Multiple revenue streams**: Free tier → single roast → pack → subscription
- **Technical depth**: Category-specific rubrics, contextual analysis, weighted scoring
- **Growth loop**: Share score → unlock credits → more users → more shares

## Tech Stack

| Layer | Tech | Why |
|-------|------|-----|
| Frontend | Next.js 14 + Tailwind | Fast, SEO-friendly, Vercel-native |
| Styling | Custom CSS + Tailwind | Dark hacker aesthetic, no component library |
| Animation | CSS + Framer Motion | Smooth score reveals, glitch effects |
| API | Next.js API Routes | Serverless, scales automatically |
| Payments | Razorpay | UPI support, instant activation in India |
| Hosting | Vercel (free tier) | Zero config, global CDN |
| Automation | n8n | Marketing workflows, referral tracking |

## Deploy to Vercel

### Option 1: One-Click Deploy
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/roastmypitch)

### Option 2: CLI Deploy
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd roastmypitch
vercel

# Set environment variables (when you add real AI)
vercel env add OPENAI_API_KEY
```

### Option 3: GitHub Integration
1. Push to GitHub
2. Connect repo on vercel.com
3. Auto-deploys on every push

## Environment Variables

```env
# When you add real AI (not needed for hackathon demo)
OPENAI_API_KEY=sk-...

# Razorpay (user provides)
RAZORPAY_KEY_ID=rzp_...
RAZORPAY_KEY_SECRET=...

# Optional
NEXT_PUBLIC_GA_ID=G-...
```

## Revenue Model

| Tier | Price | What They Get |
|------|-------|---------------|
| Free | ₹0 | 1 roast, score only, top 3 issues |
| Single | ₹149 | Full report + fixes + shareable card |
| 5-Pack | ₹499 | 5 roasts, any category, comparison |
| Monthly | ₹999 | Unlimited roasts, priority processing |

**Target: 1,000 paid users × ₹149 avg = ₹1,49,000 (~$1,800)**

## 7-Day Growth Plan

### Day 1-2: Launch
- Deploy to Vercel
- Post on Twitter/X (build-in-public thread)
- Post on Reddit (r/SideProject, r/IndianStartups)
- ProductHunt launch

### Day 3-4: Seed
- LinkedIn posts with roast screenshots
- WhatsApp group sharing
- IndieHackers post
- DM micro-influencers with free credits

### Day 5-6: Viral Engine
- "Powered by RoastMyPitch" on free results
- Referral: share → unlock 1 credit
- Leaderboard: top scores this week
- Partnership with 3-5 startup communities

### Day 7: Final Push
- "Last chance" pricing (₹149 → ₹499 tomorrow)
- Live demo on Twitter Space
- Email blast via n8n to all free users

## Project Structure

```
roastmypitch/
├── app/
│   ├── api/
│   │   └── roast/
│   │       └── route.ts      # AI analysis engine
│   ├── results/
│   │   └── page.tsx          # Roast results page
│   ├── globals.css            # Custom styles + animations
│   ├── layout.tsx             # Root layout + SEO
│   └── page.tsx               # Landing page + submission form
├── public/                    # Static assets
├── tailwind.config.ts         # Tailwind theme
├── package.json
└── README.md
```

## Next Steps (Post-Hackathon)

1. **Real AI Integration**: Replace mock scoring with OpenAI/Gemini API
2. **Razorpay Live**: Switch from test to production keys
3. **User Accounts**: Add auth for roast history + credits
4. **Roast Gallery**: Public wall of roasts (with permission)
5. **API Access**: Sell API access to accelerators/incubators
6. **Team Plans**: For VC firms to bulk-roast portfolio companies

## License

MIT — Built with 🔥 at a hackathon

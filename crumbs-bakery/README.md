# 🥐 Crumbs — Online Bakery App

A full-stack artisan bakery app (Zepto/Blinkit/Zomato style) built with **Next.js 14 + TypeScript + PostgreSQL + Prisma**.

---

## 📁 Folder Structure

```
crumbs-bakery/
├── prisma/
│   ├── schema.prisma          ← Database models
│   └── seed.ts                ← Seeds 16 products + admin user
├── src/
│   ├── app/
│   │   ├── page.tsx           ← 🏠 Main storefront (hero, catalog, cart)
│   │   ├── login/page.tsx     ← 🔐 Login & Register
│   │   ├── checkout/page.tsx  ← 💳 Checkout flow
│   │   ├── admin/page.tsx     ← ⚙️  Admin panel (CRUD + orders)
│   │   ├── globals.css        ← Design system (CSS variables)
│   │   ├── layout.tsx         ← Root layout + fonts
│   │   └── api/
│   │       ├── auth/          ← login, register, logout, me
│   │       ├── products/      ← GET, POST, PUT/:id, DELETE/:id
│   │       ├── categories/    ← GET all
│   │       └── orders/        ← GET (admin), POST, PATCH/:id
│   ├── lib/
│   │   ├── prisma.ts          ← Prisma client singleton
│   │   └── auth.ts            ← JWT utils (sign/verify/getSession)
│   └── types/index.ts         ← Shared TypeScript types
├── .env.example               ← Copy this to .env
├── vercel.json                ← Vercel deployment config
├── railway.json               ← Railway deployment config
├── render.yaml                ← Render deployment config
├── next.config.js
├── tsconfig.json
└── tsconfig.seed.json         ← Separate TS config for seed script
```

---

## 🔑 Default Login

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@crumbs.com | admin123 |
| Customer | register any | — |

---

## 💻 RUN LOCALLY (Step by Step)

### 1. Install Node.js (if not installed)
Download from https://nodejs.org → install the LTS version

### 2. Install PostgreSQL (if not installed)

**macOS:**
```bash
brew install postgresql@16
brew services start postgresql@16
```

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

**Windows:**
Download installer from https://www.postgresql.org/download/windows/
- During install: remember your password for user `postgres`
- Default port: 5432

### 3. Create the database

**macOS/Linux:**
```bash
createdb crumbs_db
```

**Windows (in PowerShell or pgAdmin SQL editor):**
```sql
CREATE DATABASE crumbs_db;
```

### 4. Clone or download this project

```bash
# If you have git:
git clone https://github.com/YOUR_USERNAME/crumbs-bakery.git
cd crumbs-bakery

# OR unzip the downloaded folder and cd into it:
cd crumbs-bakery
```

### 5. Install dependencies

```bash
npm install
```

### 6. Configure environment variables

```bash
cp .env.example .env
```

Now open `.env` in any text editor and set:

```env
# Replace with your actual PostgreSQL credentials
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/crumbs_db"

# Any random secret string
JWT_SECRET="my-super-secret-key-123"
```

> **Common values:**
> - macOS (Homebrew): `postgresql://postgres@localhost:5432/crumbs_db` (no password)
> - Ubuntu: `postgresql://postgres:postgres@localhost:5432/crumbs_db`
> - Windows: `postgresql://postgres:YOUR_INSTALL_PASSWORD@localhost:5432/crumbs_db`

### 7. Set up database (create tables + seed data)

```bash
npm run setup
```

This single command does 3 things:
1. Generates Prisma client
2. Creates all database tables
3. Seeds 5 categories, 16 bakery products, and 1 admin user

### 8. Start the app!

```bash
npm run dev
```

Open **http://localhost:3000** in your browser 🎉

---

## 🚀 DEPLOY TO GITHUB

### First time setup:

```bash
# Inside the crumbs-bakery folder:
git init
git add .
git commit -m "Initial commit - Crumbs Bakery App"
```

Go to https://github.com → New Repository → name it `crumbs-bakery` → Create

```bash
git remote add origin https://github.com/YOUR_USERNAME/crumbs-bakery.git
git branch -M main
git push -u origin main
```

### Future updates:
```bash
git add .
git commit -m "your change description"
git push
```

---

## ☁️ DEPLOY TO VERCEL (Recommended — Free)

Vercel is the easiest hosting for Next.js. You need a **free PostgreSQL database** — use **Neon** (free).

### Step 1: Create free PostgreSQL on Neon

1. Go to https://neon.tech → Sign up free
2. Create a new project → name it `crumbs-bakery`
3. Copy the **Connection String** (looks like):
   ```
   postgresql://user:pass@ep-xxx-xxx.us-east-1.aws.neon.tech/neondb?sslmode=require
   ```

### Step 2: Seed the Neon database once (from your computer)

```bash
# Replace with your actual Neon URL:
DATABASE_URL="postgresql://user:pass@ep-xxx.aws.neon.tech/neondb?sslmode=require" npm run setup
```

### Step 3: Deploy on Vercel

1. Push your code to GitHub (steps above)
2. Go to https://vercel.com → Sign up with GitHub
3. Click **Add New Project** → Import your `crumbs-bakery` repo
4. In **Environment Variables** section, add:
   - `DATABASE_URL` = your Neon connection string
   - `JWT_SECRET` = any random string like `crumbs-prod-secret-2024`
5. Click **Deploy**
6. Done! You get a live URL like `crumbs-bakery.vercel.app`

> Every time you `git push`, Vercel auto-redeploys ✨

---

## 🚂 DEPLOY TO RAILWAY (All-in-one, easiest PostgreSQL)

Railway gives you hosting + PostgreSQL database in one place.

1. Push code to GitHub
2. Go to https://railway.app → Login with GitHub
3. Click **New Project** → **Deploy from GitHub repo** → select `crumbs-bakery`
4. After deploy, click **+ New** → **Database** → **Add PostgreSQL**
5. Click on your app service → **Variables** → add:
   - `JWT_SECRET` = any random string
   - `DATABASE_URL` is auto-set by Railway ✅
6. Go to **Settings** → **Deploy** → set **Start Command**: `npm start`
7. In the app's **Variables**, also add: `NODE_ENV=production`
8. Open a Railway **Shell** (or Deployments tab) and run once:
   ```bash
   npm run setup
   ```
9. Done! Railway gives you a live URL.

---

## 🎨 DEPLOY TO RENDER (Free tier)

1. Push code to GitHub
2. Go to https://render.com → Sign up
3. **New** → **PostgreSQL** → create free database → copy **Internal Database URL**
4. **New** → **Web Service** → connect GitHub repo
5. Set:
   - **Build Command**: `npm install && npx prisma generate && npx prisma db push && npx ts-node --project tsconfig.seed.json prisma/seed.ts && npm run build`
   - **Start Command**: `npm start`
6. Add environment variables:
   - `DATABASE_URL` = your Render PostgreSQL Internal URL
   - `JWT_SECRET` = any random string
7. Click **Create Web Service**

> Note: Free tier on Render sleeps after 15 min of inactivity (first request is slow).

---

## 🗄️ Platform Comparison

| Platform | Free DB Included | Ease | Cold Start | Best For |
|----------|-----------------|------|------------|----------|
| **Vercel + Neon** | ✅ Neon (free) | ⭐⭐⭐⭐⭐ | None | Production apps |
| **Railway** | ✅ PostgreSQL | ⭐⭐⭐⭐⭐ | None | All-in-one |
| **Render** | ✅ PostgreSQL | ⭐⭐⭐⭐ | Yes (free) | Budget projects |
| **Supabase + Vercel** | ✅ PostgreSQL | ⭐⭐⭐⭐ | None | Feature-rich DB |

---

## 🛠️ All Commands Reference

```bash
npm run dev          # Start development server → localhost:3000
npm run build        # Build for production
npm start            # Start production server
npm run setup        # First-time DB setup (generate + push + seed)
npm run db:push      # Push schema changes to database
npm run db:seed      # Re-seed all products and admin user
npm run db:studio    # Open visual database browser (Prisma Studio)
npm run db:generate  # Regenerate Prisma client after schema changes
```

---

## 🐛 Troubleshooting

**Error: "Can't reach database server"**
→ PostgreSQL isn't running. Run:
- Mac: `brew services start postgresql@16`
- Linux: `sudo systemctl start postgresql`
- Check your DATABASE_URL user/password/port

**Error: "relation does not exist"**
→ Tables not created yet. Run: `npm run db:push`

**Error: "Module not found '@prisma/client'"**
→ Run: `npm run db:generate`

**Admin panel says "unauthorized"**
→ Make sure you're logged in as `admin@crumbs.com` with password `admin123`

**Seed fails with "already exists"**
→ Safe to ignore — seed uses upsert. Or reset: `npx prisma db push --force-reset && npm run db:seed`

**Vercel build fails**
→ Make sure `DATABASE_URL` env variable is set in Vercel dashboard

---

## ✨ Features

- 🏠 **Storefront** — Hero banner, category filters, search, product cards with badges
- 🛒 **Cart** — Slide-out drawer, qty controls, persists on refresh
- 💳 **Checkout** — Delivery form, order confirmation with ID
- ⚙️ **Admin Panel** — Stats dashboard, product CRUD with image preview, order status management
- 🔐 **Auth** — JWT in httpOnly cookies, role-based (admin vs customer)
- 🎨 **Design** — Zepto/Blinkit inspired orange theme, Syne + DM Sans fonts


# Deployment Guide for Vercel

## Prerequisites

1. A [Vercel](https://vercel.com) account
2. A PostgreSQL database (Vercel Postgres, Railway, Supabase, or Neon)
3. Your code pushed to GitHub/GitLab/Bitbucket

## Step 1: Set Up PostgreSQL Database

### Option A: Vercel Postgres (Recommended)

1. In your Vercel Dashboard, go to your project
2. Click on **Storage** tab → **Create Database** → **Postgres**
3. Follow the prompts to create your database
4. Copy the connection string

### Option B: Other PostgreSQL Providers

- **Railway**: [railway.app](https://railway.app) - Easy setup, free tier available
- **Supabase**: [supabase.com](https://supabase.com) - Free tier with generous limits
- **Neon**: [neon.tech](https://neon.tech) - Serverless PostgreSQL

## Step 2: Prepare Your Project

### IMPORTANT: Check Your Configuration

Before deploying, ensure:

1. ✅ `prisma/schema.prisma` uses `provider = "postgresql"` (already configured)
2. ✅ `vercel.json` has the correct build command (already configured)
3. ✅ `package.json` has `postinstall: "prisma generate"` (already configured)
4. ✅ `.env` is in `.gitignore` (already configured)

## Step 3: Deploy to Vercel

### Method 1: GitHub Integration (Recommended)

1. Push your code to GitHub
2. Go to [Vercel Dashboard](https://vercel.com/dashboard)
3. Click **Add New Project**
4. Import your GitHub repository
5. Configure the following:
   - **Framework Preset**: Next.js (auto-detected)
   - **Build Command**: `prisma generate && next build` (auto-detected from vercel.json)
   - **Output Directory**: `.next` (auto-detected)

6. Click **Deploy** (it will fail initially, that's expected - we need to add environment variables)

### Method 2: Vercel CLI

```bash
# Install Vercel CLI globally
npm i -g vercel

# Login to Vercel
vercel login

# Deploy (follow prompts)
vercel
```

## Step 4: Configure Environment Variables

In your Vercel project dashboard, go to **Settings** → **Environment Variables** and add:

| Variable | Value | Environments |
|----------|-------|--------------|
| `DATABASE_URL` | Your PostgreSQL connection string | Production, Preview, Development |
| `NEXTAUTH_SECRET` | Random secret key (use `openssl rand -base64 32`) | Production, Preview, Development |
| `NEXTAUTH_URL` | Your Vercel domain (e.g., `https://your-app.vercel.app`) | Production |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Your Cloudinary cloud name (optional) | Production, Preview, Development |
| `CLOUDINARY_API_KEY` | Your Cloudinary API key (optional) | Production, Preview, Development |
| `CLOUDINARY_API_SECRET` | Your Cloudinary API secret (optional) | Production, Preview, Development |

### Generating NEXTAUTH_SECRET

```bash
# On Linux/Mac:
openssl rand -base64 32

# On Windows PowerShell:
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 } | ForEach-Object { [byte]$_ }))
```

## Step 5: Run Database Migrations

After adding environment variables, you need to set up your database schema:

### Option A: Using Vercel CLI (Recommended)

```bash
# Pull environment variables locally
vercel env pull .env.production.local

# Run migrations
npx prisma migrate deploy

# Seed the database (optional)
npx prisma db seed
```

### Option B: Using Vercel Shell (Alternative)

1. Go to your Vercel project dashboard
2. Go to **Settings** → **Git** → **Command** 
3. Or use the Vercel Shell feature if available

## Step 6: Redeploy

After setting up the database:

1. Go to your Vercel dashboard
2. Find your project
3. Go to **Deployments** tab
4. Find the latest deployment and click **Redeploy**

## Troubleshooting

### Error: "Can't reach database server"

- Check that your `DATABASE_URL` is correct
- Ensure your database allows connections from Vercel's IP addresses
- For Vercel Postgres, use the provided pooled connection string for serverless functions
- If using Railway/Neon, ensure "Allow connections from anywhere" is enabled

### Error: "Table does not exist" or "Relation does not exist"

- You haven't run migrations yet. Follow Step 5 above.
- Run `npx prisma migrate deploy` to apply migrations

### Error: "Prisma Client could not locate the Query Engine"

- Make sure `postinstall` script in package.json includes `prisma generate`
- The `vercel.json` buildCommand should include `prisma generate && next build`

### Images not loading

- Check your Cloudinary configuration
- Ensure `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` is set correctly
- Note: Images will work without Cloudinary, but uploads won't be stored

### Authentication issues

- Make sure `NEXTAUTH_SECRET` is set (required for production)
- Ensure `NEXTAUTH_URL` matches your actual domain exactly
- Check that `NEXTAUTH_URL` doesn't have a trailing slash

### Build fails with "Type error"

- Check that all TypeScript types are correct
- Run `npm run build` locally to catch errors early
- Set `ignoreBuildErrors: true` in `next.config.ts` as a temporary workaround (not recommended for production)

## Important Notes

1. **SQLite will NOT work on Vercel**: This project requires PostgreSQL which is configured in `prisma/schema.prisma`
2. **Database migrations**: You MUST run `prisma migrate deploy` after the first deployment
3. **Environment variables**: Make sure all required variables are set in Vercel Dashboard
4. **Build process**: The `postinstall` script in package.json ensures Prisma client is generated during build
5. **File uploads**: Without Cloudinary, file uploads won't persist (images are stored temporarily)

## Quick Checklist Before Deploying

- [ ] Code is pushed to GitHub
- [ ] PostgreSQL database is created
- [ ] `DATABASE_URL` is set in Vercel environment variables
- [ ] `NEXTAUTH_SECRET` is generated and set
- [ ] `NEXTAUTH_URL` matches your Vercel domain
- [ ] (Optional) Cloudinary credentials are set for image uploads

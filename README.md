# Office Management System

A comprehensive office management system built with Next.js, Prisma, and PostgreSQL.

## Features

- **Employee Management**: Manage employee profiles, departments, and roles
- **Attendance Tracking**: Track check-in/check-out times and attendance status
- **Leave Management**: Request and approve leave applications
- **Task Management**: Assign and track tasks across teams
- **Meeting Scheduler**: Schedule and manage meetings with attendees
- **Dashboard**: Visualize key metrics and statistics

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **Database**: PostgreSQL (via Prisma ORM)
- **Authentication**: NextAuth.js + Firebase Email/Password Auth
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI
- **Charts**: Recharts
- **Icons**: Lucide React

## Prerequisites

Before running this project, you need:

1. **Node.js 18+** and npm
2. **PostgreSQL database** (local or cloud)
3. (Optional) **Cloudinary account** for image uploads

## Local Development Setup

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd office-management
npm install
```

### 2. Set Up PostgreSQL

**Option A: Local PostgreSQL**
- Install PostgreSQL from https://www.postgresql.org/download/
- Create a database: `createdb office_management`

**Option B: Using Docker**
```bash
docker run -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres
```

**Option C: Cloud PostgreSQL (for development)**
- Railway, Supabase, or Neon all offer free tiers

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/office_management"

# NextAuth.js
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET="your-secret-key-minimum-32-characters-long"

# Firebase Auth (required for signup + Firebase login)
FIREBASE_WEB_API_KEY="your-firebase-web-api-key"

# Cloudinary (Optional)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

Generate a secure secret:
```bash
# On Linux/Mac:
openssl rand -base64 32

# On Windows PowerShell:
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 } | ForEach-Object { [byte]$_ }))
```

### 4. Set Up Database

```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate deploy

# (Optional) Seed the database with sample data
npx prisma db seed
```

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Default Login Credentials

After seeding:

**Admin Account:**
- Email: `admin@company.com`
- Password: `admin123`

**Employee Account:**
- Email: `john.smith@company.com`
- Password: `password123`

## Deployment to Vercel

### Step 1: Push to GitHub

Ensure your code is pushed to a GitHub repository.

### Step 2: Create Vercel Project

1. Go to [vercel.com/dashboard](https://vercel.com/dashboard)
2. Click **Add New Project**
3. Import your GitHub repository
4. Vercel will auto-detect Next.js settings

### Step 3: Add Environment Variables

In your Vercel project dashboard, go to **Settings** → **Environment Variables** and add:

| Variable | Value | Environments |
|----------|-------|--------------|
| `DATABASE_URL` | Your PostgreSQL connection string | Production, Preview, Development |
| `NEXTAUTH_SECRET` | Random secret (32+ chars) | Production, Preview, Development |
| `NEXTAUTH_URL` | `https://your-app.vercel.app` | Production |
| `FIREBASE_WEB_API_KEY` | Firebase Project Web API key | Production, Preview, Development |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | (Optional) Cloud name | Production, Preview, Development |
| `CLOUDINARY_API_KEY` | (Optional) API key | Production, Preview, Development |
| `CLOUDINARY_API_SECRET` | (Optional) API secret | Production, Preview, Development |

### Step 4: Set Up PostgreSQL Database

**Recommended: Vercel Postgres**
1. In Vercel Dashboard, go to your project → **Storage** → **Create Database** → **Postgres**
2. Copy the connection string and add it as `DATABASE_URL`

**Alternative Providers:**
- [Railway](https://railway.app) - Easy PostgreSQL hosting
- [Supabase](https://supabase.com) - Generous free tier
- [Neon](https://neon.tech) - Serverless PostgreSQL

### Step 5: Run Database Migrations

After the first deployment (which will fail until migrations are run):

```bash
# Install Vercel CLI if not already installed
npm i -g vercel

# Login to Vercel
vercel login

# Pull environment variables
vercel env pull .env.production.local

# Run migrations
npx prisma migrate deploy

# (Optional) Seed the database
npx prisma db seed
```

### Step 6: Redeploy

1. Go to Vercel Dashboard → your project → Deployments
2. Find the latest deployment
3. Click **Redeploy**

Your app should now be fully functional!

## Project Structure

```
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   ├── attendance/        # Attendance page
│   ├── departments/       # Departments page
│   ├── employees/         # Employees page
│   ├── leaves/            # Leave management page
│   ├── login/             # Login page
│   ├── meetings/          # Meetings page
│   ├── tasks/             # Tasks page
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Dashboard page
├── components/            # React components
│   └── ui/               # UI components (buttons, inputs, etc.)
├── lib/                   # Utility libraries
│   ├── auth.ts           # NextAuth configuration
│   ├── prisma.ts         # Prisma client
│   └── utils.ts          # Utility functions
├── prisma/               # Database schema and migrations
│   ├── migrations/       # Database migrations
│   ├── schema.prisma     # Prisma schema
│   └── seed.ts           # Database seed script
├── providers/            # React context providers
│   ├── AuthProvider.tsx
│   └── QueryProvider.tsx
├── types/                # TypeScript type definitions
│   ├── index.ts
│   └── next-auth.d.ts
├── public/               # Static assets
├── .env                  # Environment variables (not in git)
├── .env.example          # Example environment variables
├── next.config.ts        # Next.js configuration
├── package.json          # Dependencies
├── tailwind.config.ts    # Tailwind CSS configuration
└── tsconfig.json         # TypeScript configuration
```

## Database Schema

The application uses the following models:

- **User**: Authentication and user accounts
- **Employee**: Employee profiles linked to users
- **Department**: Company departments
- **Attendance**: Daily attendance records
- **Leave**: Leave requests and approvals
- **Task**: Task assignments and tracking
- **Meeting**: Meeting schedules with attendees
- **Setting**: Application settings

## Troubleshooting

### Build Errors

**"Can't reach database server"**
- Ensure your `DATABASE_URL` is correct
- Check that the database server is running (for local development)

**"Table does not exist"**
- Run migrations: `npx prisma migrate deploy`

**"Prisma Client could not locate the Query Engine"**
- Regenerate client: `npx prisma generate`

### Runtime Errors

**"Unauthorized" on API calls**
- Check that `NEXTAUTH_SECRET` is set
- Ensure `NEXTAUTH_URL` matches your domain exactly

**Images not loading**
- Verify Cloudinary configuration
- Without Cloudinary, uploads are stored temporarily only

## Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run db:migrate   # Create new migration
npm run db:push      # Push schema changes (dev only)
npm run db:studio    # Open Prisma Studio
npm run db:seed      # Seed database
```

## License

MIT

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Accounts

Users sign up at `/signup` (no email verification) and log in at `/login`. `/dashboard` and the
`/api/resume/*` routes require a session, which lasts 7 days.

**Local development:** nothing to configure. Accounts are stored in `.data/users.json` (git-ignored).

**Vercel or any serverless host:** add these environment variables before deploying.

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | A Postgres connection string (for example from Neon or Supabase). The users table is created automatically. |
| `AUTH_SECRET` | A random string of at least 32 characters: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |

Saved resumes, job matches and history are kept per account in the browser's local storage, so they
do not follow a user to another browser or device. There is no password reset yet.

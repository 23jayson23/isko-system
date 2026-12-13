# TESDA Scholarship System (ISKO)

Next.js version of the original static site. Needs Node.js 24 or newer.

## First run

```bash
npm install
npm run seed        # creates the "admin" account and prints its password once
npm run dev         # http://localhost:3000
```

`npm run seed:demo` also adds sample applicants, a `student` account, an announcement and a forum post.
Use it for trying things out, not on the real database.

To choose the admin password yourself, set `ADMIN_PASSWORD` before seeding.

## Production

```bash
npm run build
npm start
```

Serve it over HTTPS: the login cookie is marked secure in production. To test a production build
over plain HTTP on your own network, set `COOKIE_SECURE=false`.

## Data

Locally, the database and uploaded documents are in `.data/isko.db` (change the folder with `DATA_DIR`).
It holds applicants' personal information, so back it up and keep it out of git. To start over, stop the
server and delete it.

## Deploying to Vercel

Vercel cannot keep files, so the data lives in a [Turso](https://turso.tech) database there.

1. Create a Turso database. Copy its URL and create an auth token.
2. In Vercel, set **Root Directory** to `isko-next` and add `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`.
3. Create the admin account once, from this folder (PowerShell):

   ```powershell
   $env:TURSO_DATABASE_URL = "libsql://..."
   $env:TURSO_AUTH_TOKEN = "..."
   npm run seed
   ```

4. Deploy.

Uploads are limited to 4 MB because Vercel rejects requests over 4.5 MB.

## Where things are

| Path | Contents |
| --- | --- |
| `src/app/(site)` | Public pages and the application form |
| `src/app/(auth)` | Log in and register |
| `src/app/dashboard` | Student area |
| `src/app/admin` | Admin area |
| `src/actions` | Everything that changes data; each action checks the user's role |
| `src/lib/constants.ts` | Programs, courses, statuses and required documents |
| `src/lib/schema.sql` | Database tables |

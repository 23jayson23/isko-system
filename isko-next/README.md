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

The database and uploaded documents are in `.data/` (change with `DATA_DIR`). It holds applicants'
personal information, so back it up and keep it out of git. To start over, stop the server and delete it.

It needs a normal server with a persistent disk. Serverless hosts such as Vercel will not keep the data.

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

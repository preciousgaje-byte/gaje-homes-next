# Gaje Homes (Next.js)

Converted from a Vite + React app. Next.js App Router, Tailwind CSS v4.

```bash
pnpm install   # or npm install
pnpm dev       # http://localhost:3000
pnpm build && pnpm start
```

- `app/page.tsx` renders `components/App.tsx` (a client component; page switching is in-component state, same as the original).
- `app/globals.css` holds the Tailwind v4 theme and global styles.
- `app/layout.tsx` holds metadata (title, description, noindex).

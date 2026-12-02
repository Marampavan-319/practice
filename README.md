# Supabase Shopping Cart Demo

A small learning project showing how a browser application sends requests to Supabase and how Supabase stores data in its PostgreSQL database.

## Architecture

```text
Browser (HTML/CSS/JavaScript)
        |
        | Supabase JavaScript client
        v
Supabase API
        |
        v
PostgreSQL database -> public.cart_items table
```

Supabase MCP is a separate connection used by an AI assistant (for example, Antigravity) to inspect or manage the Supabase project through authorized tools. The website does not need MCP to run.

## Requirements

- Node.js and npm
- A Supabase project
- The Supabase Project URL and publishable key (or legacy anon key)

You do NOT need to install PostgreSQL locally. Supabase hosts the PostgreSQL database for this project.

## 1. Create the database table

1. Open your Supabase project dashboard.
2. Open SQL Editor and create a new query.
3. Copy and run the contents of `supabase/schema.sql`.
4. Open Table Editor and confirm that `public.cart_items` exists.

The SQL also creates temporary demo Row Level Security policies. They intentionally allow anonymous read, insert, and delete operations so the demo can work without login.

**Security warning:** This is only for a throwaway learning project with sample data. Anyone who can access the project with its public key can read, add, and delete demo cart rows. Do not use these policies for real users or production data. A production cart should require authentication and policies that restrict each user to their own rows.

## 2. Configure the frontend

Copy `.env.example` to a new file named `.env`.

Fill in your own values:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Find these values in Supabase Dashboard > Project Settings > API Keys.

Use only the publishable key (or legacy anon key) in browser code. Never use the service_role key or a secret key in this project.

The real `.env` file is ignored by Git and must not be committed.

## 3. Install and run

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually http://localhost:5173.

## 4. Practice the data flow

- Click **Add to cart**. JavaScript calls `supabase.from('cart_items').insert(...)`.
- Supabase checks the table permissions and Row Level Security policy.
- PostgreSQL inserts a row into `public.cart_items`.
- The app calls `select(...)` and displays the returned rows.
- Click **Remove**. The app calls `delete().eq('id', itemId)`.
- Refresh the page. The rows still exist because they were stored in PostgreSQL, not only in browser memory.

## 5. Verify with Supabase MCP

Ask Antigravity to use the connected Supabase MCP to inspect the `public.cart_items` table and read its rows. Start with read-only inspection. MCP is for the AI assistant; the browser app uses the Supabase JavaScript client directly.

## Files

- `index.html` — page structure
- `src/main.js` — Supabase connection and INSERT / SELECT / DELETE operations
- `src/style.css` — page styling
- `supabase/schema.sql` — PostgreSQL table and demo policies
- `.env.example` — safe configuration template

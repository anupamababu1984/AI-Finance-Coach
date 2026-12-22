# Finance Coach

A React app for entering a financial profile and goals, generating a plan through an n8n workflow, and
reviewing plans with their quality scores. Data and sign-in are handled by Supabase.

## Run it

Needs Node.js 22.22 or newer.

```sh
npm install
cp .env.example .env   # then fill in the three values
npm run dev            # http://localhost:5173
```

On Windows Command Prompt, use `copy .env.example .env`. Restart `npm run dev` after changing `.env`.

| Variable | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | The anon / publishable key. It is visible in the browser, so never use a secret key here. |
| `VITE_N8N_WEBHOOK_URL` | The n8n webhook that generates a plan |

`npm test` runs the unit tests. `npm run build` writes a production build to `dist/`; the host must serve
`index.html` for unknown paths so that links such as `/history` work.

### n8n

- The Webhook node must accept `POST` and allow this site's origin (Options > Allowed Origins).
- A test URL (`/webhook-test/...`) only answers after you click "Execute workflow". Use the production URL
  (`/webhook/...`) with an active workflow for normal use.

## Manual test steps

1. Open `/history` while signed out: you land on the login page.
2. Sign up, confirm your email if Supabase asks for it, and sign in.
3. On Profile, add expenses, an investment and a debt, then save and reload: the form is filled in again. In
   Supabase, only the newest `financial_profiles` row has `is_current = true`.
4. Add a goal, edit it, and remove it.
5. With the n8n workflow not listening, click "Generate my plan": an error explains test mode.
6. Start the workflow and generate again: a waiting message appears, then the plan opens.
7. Check the plan's version, date, text and four scores.
8. Add a comment and choose "This worked" or "This did not work": it becomes read-only and
   "Generate an updated plan" appears. Reload: it stays read-only.
9. On History, open an older plan and check its text, scores and feedback.
10. Sign out, then open `/plan`: you are back on the login page.

## Code layout

- `src/lib/supabase.js`: Supabase client
- `src/lib/api.js`: webhook call and plan polling
- `src/lib/db.js`: all table reads and writes
- `src/lib/profileShape.js`: converts the profile's JSON columns to and from form rows
- `src/context/AuthContext.jsx`: signed-in session
- `src/pages/`, `src/components/`: screens and their parts

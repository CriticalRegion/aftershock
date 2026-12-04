# Aftershock

After an earthquake, voice agents account for every resident and help get each displaced family to a safe bed, in their own language, in a voice they trust.

Winner of the voice and video agents track at Build Circuit 2026, London.

> **Prototype, not for real emergencies.** There is no sign-in, no telephony and no verified live data. Do not rely on it for anyone's safety, and do not put real people's data in it.

## What it does

- **Roll call:** a browser voice agent asks residents whether they are safe, who is with them and what they need, and fills a live register and map.
- **Placement:** an allocation engine proposes rooms that meet each household's needs; a coordinator approves, and it re-plans when a room is withdrawn.
- **Briefings:** approved households get instructions as text, audio and a lip-synced video.
- **Reunion:** a relative can search for someone; a coordinator confirms before anything is shared.

## Try it offline

No accounts or keys needed. You need Node.js 22.18 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:5173. The demo runs on made-up data in `contracts/fixtures`. Map tiles need an internet connection. Voice calls, reunion and video need the live setup below.

## Run it live

Running live needs your own Supabase, ElevenLabs and VEED accounts, which may cost money. **Read [SECURITY.md](SECURITY.md) first.**

1. Create a Supabase project, then:
   ```bash
   npx supabase link --project-ref <ref>
   npx supabase db push
   psql "<connection string>" -f supabase/seed.sql
   ```
2. Set the server secrets with `npx supabase secrets set` (names are in `.env.example`).
3. Deploy the functions: `npx supabase functions deploy --no-verify-jwt`
4. Create the voice agent: see [agent/README.md](agent/README.md).
5. Copy `.env.example` to `.env.local`, fill it in and run `npm run dev`.

## Layout

| Path | Contents |
|---|---|
| `src/` | React app (Vite, Tailwind, shadcn/ui, Leaflet) |
| `supabase/` | Database migrations, seed data and Edge Functions |
| `agent/` | ElevenLabs agent prompt, tools and setup script |
| `contracts/` | Shared types and demo data |
| `tests/` | Allocation and name-matching tests |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/ROADMAP.md](docs/ROADMAP.md).

## License

Source-available under [PolyForm Noncommercial 1.0.0](LICENSE.md). Free to use, change and share for noncommercial purposes, including by governments, charities, schools, and public safety and health organisations. Commercial use, including selling it, needs separate permission from the authors. Third-party material is listed in [NOTICE.md](NOTICE.md).

## Authors

Sanjiv Karthikeyan, Naman and Abhiram Thota.

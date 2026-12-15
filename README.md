# Aftershock

After an earthquake, voice agents account for every resident and help get each displaced family to a safe bed, in their own language, in a voice they trust.

Winner of the voice and video agents track at Build Circuit 2026, London.

> **Prototype, not for real emergencies.** There is no sign-in, no telephony and no verified live data. Do not rely on it for anyone's safety, and do not put real people's data in it.

![The coordinator dashboard during a simulated M6.8 earthquake: residents coloured by status, with a trapped report waiting for a rescue team](docs/dashboard.png)

## What it does

- **Roll call:** a browser voice agent asks residents whether they are safe, who is with them and what they need, and fills a live register and map.
- **Placement:** an allocation engine proposes rooms that meet each household's needs; a coordinator approves, and it re-plans when a room is withdrawn.
- **Briefings:** approved households get instructions as text, audio and a lip-synced video.
- **Reunion:** a relative can search for someone; a coordinator confirms before anything is shared.

## Try it offline

No accounts or keys needed. You need Node.js 22.18 or newer.

```bash
npm ci
npm run dev
```

Open http://localhost:5173. The demo runs on made-up data in `contracts/fixtures`. Map tiles need an internet connection. Voice calls, reunion and video need the live setup below.

## Run it live with your own accounts

Nothing is connected to anyone else's services. You bring your own keys, and your accounts pay for any usage.

**You need**

| Account | What to have ready |
|---|---|
| [Supabase](https://supabase.com) | A **new, empty** project: its project ref, database password and publishable (anon) key |
| [ElevenLabs](https://elevenlabs.io) | An API key |
| [VEED](https://veed.io) (optional) | An API key and a URL of the warden's photo, for video briefings. Without them briefings are audio only |

**Read [SECURITY.md](SECURITY.md), then run:**

```bash
npm ci
npm run setup
npm run dev
```

`npm run setup` asks for your keys, signs you in to Supabase, creates the database with demo data, stores the server secrets, deploys the functions, creates the voice agent, generates the sound effects and writes `.env.local`. Your secret keys are sent only to Supabase and ElevenLabs and are not written to the repo. To preview the steps without changing anything, run `npm run setup -- --dry-run`.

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

Sanjiv Karthikeyan, Abhiram Thota and Naman Tiwari.

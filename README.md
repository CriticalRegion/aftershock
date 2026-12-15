<div align="center">

# Aftershock

**After an earthquake, voice agents check that every resident is safe<br>and help get each displaced family to a bed, in their own language.**

[![CI](https://github.com/CriticalRegion/aftershock/actions/workflows/ci.yml/badge.svg)](https://github.com/CriticalRegion/aftershock/actions/workflows/ci.yml)
[![License: PolyForm Noncommercial](https://img.shields.io/badge/license-PolyForm%20Noncommercial-0F766E)](LICENSE.md)
[![Node 22.18+](https://img.shields.io/badge/node-22.18%2B-0F766E)](#quick-start)
[![25 languages](https://img.shields.io/badge/languages-25-0F766E)](#for-residents)

🏆 Winner, voice and video agents track, Build Circuit 2026, London

[Quick start](#quick-start) · [How it works](#how-it-works) · [Run it live](#run-it-live) · [Contributing](.github/CONTRIBUTING.md)

<img src="docs/images/map.png" alt="Map of an estate after a simulated M6.8 earthquake, with damaged buildings in red and residents coloured by status" width="900">

</div>

> [!WARNING]
> **This is a prototype, not for real emergencies.** There is no sign-in, no telephony and no verified live data. Do not rely on it for anyone's safety, and do not put real people's data in it.

## Quick start

No accounts or keys needed. You need Node.js 22.18 or newer.

```bash
git clone https://github.com/CriticalRegion/aftershock.git
cd aftershock
npm ci
npm run dev
```

Open http://localhost:5173 and press **Quake: M6.8**.

## How it works

```mermaid
flowchart LR
    A["🌍 Earthquake"] --> B["📞 Roll call<br>Is everyone safe?"]
    B --> C["🗺️ Live register<br>Who is safe, hurt, trapped"]
    C --> D["🛏️ Placement<br>Rooms that fit each family"]
    D --> E{"👤 Coordinator<br>approves"}
    E --> F["🎬 Briefing<br>Where to go, in their language"]
    C --> G["🤝 Reunion<br>Relatives find each other"]
```

### For coordinators

One screen shows who is unaccounted for, who is trapped and which families need a room. Nothing is dispatched or shared until a person approves it.

<img src="docs/images/dashboard.png" alt="Coordinator dashboard showing 340 residents by status, a live call panel and the queue of things needing a decision">

### For residents

A check-in page that works on any phone, in 25 languages, for people who can't take the call.

<table>
  <tr>
    <td width="33%"><img src="docs/images/resident-en.png" alt="Resident check-in page in English"></td>
    <td width="33%"><img src="docs/images/resident-bn.png" alt="Resident check-in page in Bengali"></td>
    <td width="33%"><img src="docs/images/resident-ar.png" alt="Resident check-in page in Arabic"></td>
  </tr>
  <tr>
    <td align="center">English</td>
    <td align="center">বাংলা</td>
    <td align="center">العربية</td>
  </tr>
</table>

## Run it live

The offline demo covers the roll call and placements. Voice calls, reunion and video need your own accounts, and your accounts pay for any usage.

| Service | What you need | Used for |
|---|---|---|
| [Supabase](https://supabase.com) | A **new, empty** project: project ref, database password, publishable key | Database and server functions |
| [ElevenLabs](https://elevenlabs.io) | An API key | Voice agents and audio |
| [VEED](https://veed.io) *(optional)* | An API key and a photo URL of the warden | Lip-synced video briefings |

Read [SECURITY.md](SECURITY.md) first, then:

```bash
npm ci
npm run setup                # asks for your keys and sets everything up
npm run dev
```

To preview what setup will do without changing anything, run `npm run setup -- --dry-run`. Secret keys are sent only to Supabase and ElevenLabs and are never written to the repo.

## Built with

React · TypeScript · Vite · Tailwind · Leaflet · Supabase · ElevenLabs · VEED

| Path | Contents |
|---|---|
| `src/` | Web app: coordinator console and resident pages |
| `supabase/` | Migrations, seed data and Edge Functions |
| `agent/` | Voice agent prompt, tools and setup script |
| `contracts/` | Shared types and demo data |
| `tests/` | Allocation and name-matching tests |

## Contributing

Help is very welcome. Start with the [roadmap](docs/ROADMAP.md) and the [contributing guide](.github/CONTRIBUTING.md).

## Team

Built by **Sanjiv Karthikeyan**, **Abhiram Thota** and **Naman Tiwari**.

## License

Source-available under [PolyForm Noncommercial 1.0.0](LICENSE.md): free for noncommercial use, including by governments, charities, schools and public safety organisations. Commercial use needs permission from the authors. Third-party material is listed in [NOTICE.md](NOTICE.md).

# Contributing

1. Open an issue first for anything large.
2. Fork, branch from `main`, keep each pull request to one change.
3. Run `npm run check`, `npm test` and `npm run smoke`.
4. Never commit keys, real personal data or voice recordings.

`contracts/types.ts` is shared by the UI, agent tools and server functions: change it carefully. If you change the demo data, run `node scripts/gen-fixtures.mjs`, and check the diff, because it rewrites `supabase/seed.sql` and the fixtures.

By contributing you agree that your contribution is licensed under [PolyForm Noncommercial 1.0.0](../LICENSE.md), and that you have the right to submit it.

Please follow the [Code of Conduct](CODE_OF_CONDUCT.md).

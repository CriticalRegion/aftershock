# Security

Aftershock is a hackathon prototype. Known gaps:

- **No sign-in.** Edge Functions do not check who is calling. They refuse every request unless the secret `ALLOW_UNAUTHENTICATED_DEMO` is `true`. `npm run setup` asks before setting it. Use it only on a throwaway project with demo data, with spending limits on your ElevenLabs and VEED accounts, and remove it afterwards.
- **Open reads.** Anyone with the public key can read every table, including residents and family messages.
- **Open inserts.** Anyone with the public key can insert status rows marked `sim`.
- **Public files.** Generated briefings are stored in a public bucket.
- **Public voice agent.** Anyone with the agent id can start calls unless you restrict it in ElevenLabs.

Do not use it with real personal data.

## Reporting a vulnerability

Use **Security → Report a vulnerability** on the GitHub repository. Please do not open a public issue.

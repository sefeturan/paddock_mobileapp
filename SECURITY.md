# Security policy

## Secrets: the one rule

**No secret ever goes into the mobile app or into this repository.**

Everything inside the app bundle can be extracted by anyone who downloads the app. Everything in this
repository is public. So the only values the app may contain are ones that are safe to publish.

| Value | Where it may live | Ships in the app? |
| --- | --- | --- |
| Supabase project URL | `.env.local` → `EXPO_PUBLIC_SUPABASE_URL` | Yes (public by design) |
| Supabase **publishable** key | `.env.local` → `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes (protected by Row Level Security) |
| Supabase **secret / service_role** key | Supabase dashboard and Supabase Vault only | **Never** |
| Supabase database password | Your password manager only | **Never** |
| Apple signing keys (`.p8`, `.p12`), provisioning profiles | Apple Developer account / EAS credentials | **Never** |
| Expo access tokens | EAS / GitHub encrypted secrets only | **Never** |

## How this is enforced

1. `.gitignore` ignores every `.env*` file except `.env.example`, plus signing files (`*.p8`, `*.p12`,
   `*.mobileprovision`, `*.jks`, `*.keystore`).
2. `npm run check:secrets` (`scripts/check-secrets.mjs`) fails if a tracked file contains a Supabase secret key,
   a service-role JWT, a private key block or a token assignment, or if a secret file is tracked. CI runs it on
   every pull request.
3. GitHub secret scanning and push protection are enabled on the repository and block known key formats at push
   time.
4. Server-side work that needs elevated rights (scheduled sync, scoring) runs in Supabase Edge Functions, which
   read their keys from Supabase's own secret storage, never from this repository.

## If a secret leaks

1. **Rotate it immediately** in the service's dashboard. Deleting the commit is not enough: assume it was copied.
2. Remove it from the code and push the fix.
3. Review the service's logs for use of the leaked value.

## Reporting a vulnerability

Please report security issues privately to the maintainer through GitHub's private vulnerability reporting
(Security → Report a vulnerability) rather than in a public issue.

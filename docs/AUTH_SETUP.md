# Local auth setup

Files:
- `data/users.json` - users
- `data/auth-config.json` - global access code and role map

Default accounts:
- `leader_merc` / `ChangeMeMercLeader!`
- `leader_bandit` / `ChangeMeBanditLeader!`
- `trader_alpha` / `ChangeMeTrader!`
- `fighter_alpha` / `ChangeMeFighter!`

Default global access code:
- `SECTOR-2016`

Immediate actions:
1. Change all default passwords in `data/users.json`.
2. Change `globalAccessCode` in `data/auth-config.json` if needed.
3. Do not share the same account with multiple people.

Current model:
- login = username
- password = `password`
- access code = `globalAccessCode`
- role = `role`

Leader admin features:
- `/admin` now includes leader-side account management for users with `manage_roles` or `manage_site`.
- Mercenary leaders can create accounts, change roles, disable users, rotate passwords, and remove accounts.
- Protected routes now refresh the active user from storage on each request, so disabled accounts and role changes take effect immediately.
- If `mustChangePassword` is `true`, the user is redirected to `/change-password` before any closed module becomes available.
- Leaders with `manage_site` also get shell-text settings, global access-code rotation, and an action log inside `/admin`.

Storage modes:
- `SITE_STORAGE_MODE=local` - local JSON mode
- `SITE_STORAGE_MODE=supabase` - persistent Supabase REST documents mode

For production persistence see:
- `docs/PERSISTENT_STORAGE_SETUP.md`

The auth layer is now prepared for a persistent storage backend. The remaining step is to connect env variables and the external table.

# Alpha Sector / Revamp Roadmap

## Core already built

Working now:
- local login with username, password, and access code
- roles: member, trader, leader_merc, leader_bandit
- closed pages for materials, activity table, and contacts
- separate public market showcase
- closed admin panel for catalog editing
- JSON catalog layer prepared for a future database

## Phase 1. Core stabilization

Goals:
- remove manual HTML editing where data-driven control already exists
- keep hidden materials only in the protected contour
- prepare the site for multi-sector expansion

## Phase 2. Access system

Goals:
- expand the local user and permission model without Discord login
- prepare stronger account security and cleaner role separation

## Phase 3. Extended admin panel

Goals:
- let leaders and traders manage lots, pricing, visibility, sections, and future content blocks directly from the site

## Phase 4. Bandit sector

Goals:
- add a separate visual and structural branch for Bratva
- create an isolated bandit catalog and bandit-only closed materials

## Phase 5. Agent system

Goals:
- add a controlled agent branch with trust levels, internal notes, and limited access layers

## Phase 6. Persistent storage

Important:
- Vercel file writes may be temporary in production
- a full admin system should move to a real database or external storage

Candidates:
- Supabase
- PostgreSQL
- Vercel Blob for some assets and data

## Current role matrix

Member:
- view online activity
- view materials
- view contacts

Trader:
- all member rights
- manage market prices and lots

Merc leader:
- full mercenary-side control
- access to extended admin contour
- future role and sector management

Bandit leader:
- full bandit-side control
- bandit pricing management
- access to future bandit admin branch

## Best next steps

1. Move users and permissions from JSON to persistent storage.
2. Add a user-management module for leaders.
3. Split the platform into mercenary, bandit, and agent sections.
4. Add a change log for edits.
5. Add multilingual support: Ukrainian + English.
6. Add a site-settings module inside the admin area.
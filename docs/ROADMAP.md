# Alpha Sector Rework Roadmap

## Goal

Full rebuild of the faction platform with:

- new UI/UX
- authentication and registration
- database-backed content
- admin panel
- role-based access
- editable price lists
- separate faction sections
- multilingual support

## Phase 1 — Foundation

### 1. Project bootstrap

- choose stack for frontend and backend
- set up project structure
- configure environment variables
- prepare database connection
- prepare base layout and routing

### 2. Security core

- username + password login
- registration flow
- special access code support
- password hashing
- session management
- protected routes
- access middleware

### 3. Core roles

- Admin
- Leader Mercs
- Leader Bandits
- Trader
- Trusted Stalker
- Agent
- Viewer

## Phase 2 — Admin and data management

### 4. Admin panel

- dashboard for leaders
- dashboard for admins
- role management
- access management
- logs of changes

### 5. Lot management

- create item
- edit item
- archive item
- delete item
- set category
- set availability
- set price
- set description
- set image

### 6. Price systems

- merc price list
- bandit price list
- per-role editing permissions

## Phase 3 — Faction systems

### 7. Merc section

- closed documentation
- contracts
- internal notices
- trusted network
- agents

### 8. Bandit section

- separate visual style
- separate price list
- separate management panel
- trusted stalker integration

## Phase 4 — Operational systems

### 9. Applications

- join applications
- trusted status requests
- agent requests
- internal role requests

### 10. Internal tools

- action calendar
- announcement system
- internal messages
- searchable archive
- blacklist

### 11. Monitoring

- audit logs
- price change history
- user activity
- application history

## Phase 5 — UX and polish

### 12. Interface update

- full color system refresh
- motion and transitions
- faction UI modes
- mobile adaptation
- hidden easter eggs
- role-based hidden content

### 13. Localization

- Ukrainian
- Russian
- English

## MVP

1. auth
2. roles
3. database
4. admin panel
5. item editor
6. merc price list
7. bandit price list
8. activity logs
9. multilingual base

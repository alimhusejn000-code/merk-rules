# Database Schema Draft

## Core tables

### users
- id
- username
- password_hash
- special_code_hash
- display_name
- language
- is_active
- created_at
- updated_at

### roles
- id
- key
- name
- description

### permissions
- id
- key
- name
- description

### role_permissions
- id
- role_id
- permission_id

### user_roles
- id
- user_id
- role_id

### factions
- id
- key
- name
- description
- theme_key
- is_active

### categories
- id
- faction_id
- key
- title
- sort_order

### lots
- id
- faction_id
- category_id
- title
- slug
- description
- image_path
- price
- currency
- availability_status
- stock_note
- is_active
- created_by
- updated_by
- created_at
- updated_at

### lot_translations
- id
- lot_id
- language_code
- title
- description

### price_logs
- id
- lot_id
- old_price
- new_price
- changed_by
- changed_at

### audit_logs
- id
- user_id
- action_type
- entity_type
- entity_id
- payload_json
- created_at

### applications
- id
- user_id
- faction_id
- type
- status
- payload_json
- reviewed_by
- reviewed_at
- created_at

### trusted_stalkers
- id
- user_id
- faction_id
- trust_level
- note
- assigned_by
- created_at

### agents
- id
- user_id
- faction_id
- code_name
- status
- assigned_by
- created_at

### announcements
- id
- faction_id
- title
- body
- visibility_level
- created_by
- created_at

### contracts
- id
- faction_id
- title
- description
- status
- assigned_to
- created_by
- created_at
- updated_at

### blacklists
- id
- user_id
- faction_id
- reason
- created_by
- created_at

### messages
- id
- sender_id
- receiver_id
- subject
- body
- is_read
- created_at

### calendars
- id
- faction_id
- title
- description
- start_at
- end_at
- created_by

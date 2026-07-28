# Changelog

## 2026-07-28 - Phase 1: Foundation + Frontend + Infrastructure

### Planning & Research
- Background: Hong Kong to Japan move, furniture/appliance shopping list
- Web search for Japanese living essentials (一人暮らし必備清單)
- Design spec: docs/specs/2026-07-28-furniture-checklist-design.md
- Tech stack: React + Vite / Supabase / Vercel
- Categories: 大型家具家電 / 生活必須 / 之後再買
- Status: 未買 / 已買
- No auth (URL secrecy), dark theme, mobile-first

### Repo & Infrastructure
- GitHub repo created: jimmkuo/moving_jp
- Initial commit: design spec, README, CHANGELOG, .gitignore
- Supabase project: cmpfbfqblrukbwkrkuba
- Database migration: items table (UUID, name, category, status, url, price, length_cm, width_cm, height_cm, comment, timestamps)
- RLS policies: public select/insert/update/delete (URL secrecy)
- GRANT: SELECT, INSERT, UPDATE, DELETE ON items TO anon
- Vercel project: jimmy-kuos-projects/moving_jp
- Vercel env vars: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
- Vercel auto-deploy on push enabled

### Frontend
- React + Vite scaffolded (vite.config.js, index.html, package.json)
- Dark theme CSS (--bg: #0f0f0f, accent: #60a5fa)
- Components:
  - FilterBar: category tabs (全部/大型家具家電/生活必須/之後再買) + status filter (全部/未買/已買)
  - ItemCard: collapse/expand, checkbox toggle, name/badge/price, detail view (URL, dimensions, comment, edit/delete)
  - ItemForm: modal with all fields (name, category, price, URL, L/W/H, comment), add/edit modes
  - App: CRUD via supabase-js, optimistic updates, loading/empty states
- Mobile responsive (FAB button, stacked cards, slide-up modal)

### Data
- Seed script created and executed
- 43 items inserted across 3 categories:
  - 大型家具家電 (14): microwave, fridge, washer, bed, mattress, desk, chair, TV, sofa, dining table, wardrobe, curtains, lighting, AC
  - 生活必須 (17): rice cooker, kettle, oven, vacuum, hair dryer, iron, dishes, pots, knife, trash bins, bath rack, towels, pillows, desk lamp, router, extension cord, computer desk
  - 之後再買 (12): coffee machine, air purifier, humidifier, dehumidifier, futon dryer, toilet seat, scale, mirror, decor, plants, emergency kit, bicycle

### AGENTS.md
- housekeep rule added: commit locally, ask permission before push/deploy
- Installed tools documented: GitHub CLI, Vercel CLI, Node.js
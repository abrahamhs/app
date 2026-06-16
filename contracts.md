# MicrolinkVPN - Backend Contracts

## Auth (JWT)
- POST `/api/auth/register` {email, password, name} -> {token, user}
- POST `/api/auth/login` {email, password} -> {token, user}
- GET `/api/auth/me` (Bearer) -> {user}

## Plans (public, seeded at startup)
- GET `/api/plans` -> [{id, slug, name, price, period, description, features, category, badge}]
  - categories: "prepaid", "recharge", "membership"

## Subscriptions / VPN credentials (auth required)
- POST `/api/subscriptions/purchase` {plan_id} -> creates subscription, generates VPN serial (user/password), returns subscription
- GET `/api/subscriptions` -> user's subscriptions [{id, plan_name, vpn_username, vpn_password, status, started_at, expires_at, data_used_mb, days_left}]
- GET `/api/subscriptions/active` -> current active subscription only

## Profile
- PUT `/api/auth/profile` {name} -> updated user
- POST `/api/auth/change-password` {old, new} -> {ok}

## Mocked in frontend (replaced)
- mock.js prepaidPlans/rechargePlans/membership -> now fetched from `/api/plans`
- "Lo Quiero" button -> calls `/api/subscriptions/purchase` (requires login)

## Frontend changes
- New: `AuthContext`, `LoginModal`, `RegisterModal`, `Dashboard` page route `/dashboard`
- Navbar: show "Iniciar Sesión" or user dropdown depending on auth
- Pricing: load plans from API, "Lo Quiero" -> if not logged in -> open login modal; else -> purchase + toast
- Token stored in localStorage `mlvpn_token`

## DB collections
- users: {_id (uuid), email, password_hash, name, created_at}
- plans: {_id, slug, name, price, period, description, features[], category, badge, duration_days, data_limit_mb}
- subscriptions: {_id, user_id, plan_id, plan_snapshot, vpn_username, vpn_password, status, started_at, expires_at, data_used_mb}

All ids are UUID strings. Datetimes stored as ISO strings.

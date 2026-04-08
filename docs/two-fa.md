# Two-Factor Authentication (2FA)

## Overview

The app uses **TOTP (Time-based One-Time Password)** for 2FA. Users scan a QR code with an authenticator app (Google Authenticator, Authy, etc.), which generates a new 6-digit code every 30 seconds. The server and the authenticator app share a secret key — they both use it along with the current time to independently compute the same code. If the codes match, the user is verified.

---

## How It Works (User Flow)

### Enabling 2FA

1. User goes to **Settings** and clicks **Enable 2FA**
2. Frontend calls `POST /auth/2fa/generate` (authenticated)
3. Backend generates a random secret using `otplib.generateSecret()`, saves it to the user's `twoFaSecret` column, builds an `otpauth://` URI, and converts it to a QR code data URL using the `qrcode` library
4. Frontend displays the QR code (and the raw secret as fallback)
5. User scans the QR code with their authenticator app
6. User enters the 6-digit code from the app into the frontend
7. Frontend calls `POST /auth/2fa/enable` with `{ code }`
8. Backend fetches the stored secret, verifies the code against it using `otplib.verify()` — if valid, sets `isTwoFaEnabled = true`

### Logging In with 2FA

1. User submits email + password via `POST /auth/login`
2. Backend validates credentials. If the user has `isTwoFaEnabled = true`, it does **not** return a full JWT. Instead it returns:
   ```json
   { "requiresTwoFa": true, "tempToken": "<short-lived JWT, 5min expiry>" }
   ```
   The `tempToken` payload includes `{ id, email, isTwoFaTemp: true }` — it's a marker that this token can only be used for 2FA verification, not for accessing protected routes.
3. Frontend shows the `TwoFaVerifyDialog` and prompts for the 6-digit code
4. Frontend calls `POST /auth/2fa/verify-login` with `{ tempToken, code }`
5. Backend verifies the `tempToken` JWT, checks `isTwoFaTemp` flag, then verifies the TOTP code against the stored secret
6. If valid, backend signs a **full** JWT (no `isTwoFaTemp` flag), sets it as an `access_token` httpOnly cookie, and returns `{ token }`
7. Frontend stores the token and redirects to `/dashboard`

### Disabling 2FA

1. User clicks **Disable 2FA** in Settings
2. User must enter a valid 6-digit code (proves they still have access to their authenticator)
3. Frontend calls `POST /auth/2fa/disable` with `{ code }`
4. Backend verifies the code, then sets `isTwoFaEnabled = false` and clears `twoFaSecret`

---

## Code Architecture

### Backend

The 2FA logic lives in its own service, separate from core auth:

```
apps/server/src/auth/
├── auth.service.ts        # Core auth: login, register, getMe, verifyToken
├── two-fa.service.ts      # 2FA: generateSecret, enable, disable, verifyLogin
├── auth.controller.ts     # Routes — delegates to AuthService or TwoFaService
├── auth.module.ts         # Registers both services
└── dto/
    └── two-fa.dto.ts      # TwoFaCodeDto ({ code }), TwoFaLoginDto ({ tempToken, code })
```

**`TwoFaService`** (`two-fa.service.ts`)

Contains all 2FA business logic:

- `generateSecret(userId)` — creates a TOTP secret, saves it, returns QR code
- `enable(userId, code)` — verifies code then flips `isTwoFaEnabled` to true
- `disable(userId, code)` — verifies code then clears 2FA data
- `verifyLogin(tempToken, code)` — validates the temp JWT + TOTP code, returns a full JWT

All three verification methods share a private `verifyCode(userId, code)` helper that:
1. Fetches the user's `twoFaSecret` from the database
2. Verifies the TOTP code using `otplib`
3. Throws `UnauthorizedException` if invalid

**`AuthService`** (`auth.service.ts`)

Handles core authentication only. The `login()` method checks `isTwoFaEnabled` — if true, it returns a temp token instead of a full JWT. This is the only 2FA-related logic that stays in AuthService because it's part of the login flow decision.

**`AuthController`** (`auth.controller.ts`)

- Routes 2FA endpoints (`/auth/2fa/*`) to `TwoFaService`
- Uses a private `setTokenCookie(res, token)` helper for setting the httpOnly cookie (used by both `login` and `verifyTwoFaLogin`)

**`UsersService`** (`users.service.ts`)

Provides two 2FA-related database methods:
- `findWithTwoFaSecret(id)` — fetches user with the `twoFaSecret` column (normally excluded from selects)
- `updateTwoFa(id, data)` — single method to update `twoFaSecret` and/or `isTwoFaEnabled`

### Frontend

```
apps/web/src/
├── features/dashboard/
│   ├── hooks/use-two-fa.ts                          # Hook wrapping 2FA API mutations
│   └── components/organisms/two-fa-setup.tsx         # Settings UI for enable/disable
├── features/login/components/two-fa-verify-dialog.tsx # Login 2FA prompt
└── app/settings/page.tsx                              # Settings page
```

**`useTwoFaActions`** (`use-two-fa.ts`)

A hook that wraps the three 2FA API calls using `$api.useMutation`:
- `generate()` — calls `/auth/2fa/generate`
- `enable(code)` — calls `/auth/2fa/enable`
- `disable(code)` — calls `/auth/2fa/disable`
- `isPending` — true if any mutation is in flight

**`TwoFaSetup`** (`two-fa-setup.tsx`)

The settings component. Uses `useTwoFaActions` and manages a simple state machine:
- `"idle"` — shows Enable/Disable button
- `"setup"` — shows QR code + code input (after generating secret)
- `"disable"` — shows code input for disabling

**`TwoFaVerifyDialog`** (`two-fa-verify-dialog.tsx`)

Shown during login when the server returns `requiresTwoFa: true`. Uses `$api.useMutation("post", "/auth/2fa/verify-login")` to send the temp token + code. On success, stores the JWT and redirects to dashboard.

---

## Database Schema

The `users` table has two 2FA-related columns:

| Column | Type | Notes |
|--------|------|-------|
| `isTwoFaEnabled` | `boolean` | Default `false`. Checked during login to decide the auth flow |
| `twoFaSecret` | `varchar(255)` | Nullable, excluded from default selects. The shared TOTP secret |

---

## Libraries Used

| Library | Purpose |
|---------|---------|
| `otplib` | Generates TOTP secrets and verifies codes (RFC 6238) |
| `qrcode` | Converts `otpauth://` URIs to QR code data URLs |
| `@nestjs/jwt` | Signs/verifies JWTs (both temp and full tokens) |
| `openapi-react-query` (frontend) | Type-safe API mutations via `$api.useMutation` |

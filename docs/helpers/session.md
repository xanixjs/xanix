# `session()`

`session()` provides encrypted, `httpOnly` cookie authentication and session state hydration with zero external database lock-in—using **AES-GCM-256** + **HKDF-SHA-256** via the Web Crypto API.

```ts
import { session } from "xanix";
```

---

## Defining a Session

```ts
// app/session.ts
import { session } from "xanix";

export type AuthUser = {
  id: number;
  name: string;
  role: "admin" | "user";
};

export const Auth = session<AuthUser>("auth", {
  secret: process.env.SESSION_SECRET ?? "replace-in-production",
  expires: 60 * 60 * 24 * 7, // seconds (default: 1 year)

  async validate(credentials: { email: string; password: string }) {
    const user = await verifyUser(credentials.email, credentials.password);
    if (!user) throw new Error("Invalid email or password");
    return user.id;
  },

  async getUser(id) {
    return await db.users.findUniqueOrThrow({ where: { id } });
  },

  async onLogin({ user_id, data }) {
    console.log("Logged in:", user_id, data.role);
  },

  async onLogout({ user_id }) {
    console.log("Logged out:", user_id);
  },
});
```

### `SessionOptions`

| Field | Required | Description |
| --- | --- | --- |
| `secret` | Yes | Encryption secret (load from `process.env`; required by HKDF key derivation). |
| `expires` | No | Token lifetime in **seconds** (defaults to `31536000`, i.e., 1 year). |
| `validate(info)` | Yes | Validates credentials during `login(info)` and returns numeric `UserId`. |
| `getUser(id)` | Yes | Loads user object on every authenticated request & during `login()`. Returned object **must contain `id`**. |
| `onLogin` | No | Async hook receiving `{ user_id, info, token, data }`. |
| `onLogout` | No | Async hook receiving `{ user_id }`. |

---

## Returned API (`data`, `login`, `logout`)

```tsx
import { Auth } from "./session";

export default function ProfilePanel() {
  const user = Auth.data();

  if (!user) {
    return (
      <button onClick={() => Auth.login({ email: "a@b.com", password: "123" })}>
        Sign In
      </button>
    );
  }

  return (
    <div>
      <p>Hello, {user.name} ({user.role})</p>
      <button onClick={() => Auth.logout()}>Sign Out</button>
    </div>
  );
}
```

### How It Works Under the Hood

1. **Request Middleware (`applySession`)**:
   - Decrypts every registered session cookie, verifies expiration, and deletes tampered/expired cookies automatically.
   - Calls `getUser(info.id)` and stores the user in `ctx.states.set(\`_session_${id}\`, user)`.
2. **`Auth.data()`**:
   - Reads `ctx.states.get(\`_session_${id}\`)` on both SSR and hydrated client (`window.__XANIX_DATA__.states`), returning `Data | null`.
3. **`Auth.login(info)`**:
   - **On SSR**: Calls `validate(info)` → `getUser(user_id)` → encrypts `{ id, expires }` → invokes `onLogin` → sets `httpOnly`, `sameSite: "lax"`, `path: "/"` cookie.
   - **On Client**: Sends `POST /__xanix__/session/login` with header `X-Session-Id` (same-origin verified) and calls `refresh()` on success.
4. **`Auth.logout()`**:
   - **On SSR**: Decrypts existing cookie, invokes `onLogout`, and deletes the cookie.
   - **On Client**: Sends `DELETE /__xanix__/session/logout` with `X-Session-Id` and calls `refresh()`.

---

## Security & Multi-App Usage

- **Encryption (`src/core/libs/encript.ts`)**: Versioned (`v1`) base64url payload with 16-byte random salt, 12-byte random IV, 128-bit GCM auth tag, HKDF SHA-256 (`"xanix-encryption-v1"`), max 1 MB payload.
- **Multiple Sessions**: Create separate named sessions (`session("user_auth", ...)` and `session("admin_auth", ...)`) with independent secrets and cookies.
- **Inside `resolveApp(ctx)`**: Because `applySession()` runs before `router.all("*")`, `Auth.data()` works directly inside `serve({ resolveApp })`!

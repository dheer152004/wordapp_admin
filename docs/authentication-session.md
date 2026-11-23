# Admin authentication and session flow

The admin panel uses the access token only in `Authorization: Bearer` headers. The backend currently accepts refresh tokens in JSON request bodies, so the latest refresh token is stored in browser `localStorage` under `refreshToken`; this is less secure than an `HttpOnly`, `Secure`, `SameSite` cookie. If cookie support is added to the backend, move refresh-token storage to that cookie and enable credentialed requests.

Never put tokens in URLs or logs. The UI does not display raw authentication responses or token values.

## Login

**Endpoint:** `POST /api/auth/login-admin`
**Headers:** `Content-Type: application/json`, `Accept: application/json`

Request body:

```json
{
  "username": "admin",
  "password": "password",
  "deviceId": "admin-browser-device",
  "deviceName": "Admin Browser"
}
```

Success (`200 OK`):

```json
{
  "token": "<access-token>",
  "refreshToken": "<refresh-token>",
  "id": 123,
  "username": "admin",
  "roles": ["ADMIN"]
}
```

`400 Bad Request` indicates invalid or incomplete request data. `401 Unauthorized` indicates invalid credentials or an account that cannot authenticate. The backend's error payload is backend-defined; the UI presents a generic sign-in error. A successful response is accepted only when it contains both tokens and the `ADMIN` role.

Example:

```sh
curl -X POST "https://<api-host>/api/auth/login-admin" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"username":"admin","password":"password","deviceId":"admin-browser-device","deviceName":"Admin Browser"}'
```

## Refresh tokens

**Endpoint:** `POST /api/auth/refresh`
**Headers:** `Content-Type: application/json`, `Accept: application/json`

Request body:

```json
{
  "refreshToken": "<latest-refresh-token>"
}
```

Success (`200 OK`):

```json
{
  "token": "<new-access-token>",
  "refreshToken": "<new-refresh-token>"
}
```

`400 Bad Request` indicates invalid or incomplete request data. `401 Unauthorized` indicates an expired, invalid, or already-rotated refresh token. Refresh failures clear the local session; the frontend does not retry the old refresh token.

Example:

```sh
curl -X POST "https://<api-host>/api/auth/refresh" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"refreshToken":"<latest-refresh-token>"}'
```

## Verify the current admin

**Endpoint:** `GET /api/auth/me`
**Headers:** `Accept: application/json`, `Authorization: Bearer <access-token>`
**Request body:** none

Success (`200 OK`) returns the current user profile, including a `roles` array containing `ADMIN`. `400 Bad Request` indicates an invalid request; `401 Unauthorized` indicates a missing, invalid, or expired access token.

Example:

```sh
curl "https://<api-host>/api/auth/me" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <access-token>"
```

## Logout

Normal logout uses `POST /api/auth/logout`; logout from all sessions uses `POST /api/auth/logout-all`. Both require `Accept: application/json` and `Authorization: Bearer <access-token>`, and have no required request body.

Success is the backend's successful response (typically `200 OK` or `204 No Content`). `400 Bad Request` indicates an invalid request and `401 Unauthorized` indicates an invalid access token. The frontend clears local credentials even if the server cannot confirm revocation.

Example:

```sh
curl -X POST "https://<api-host>/api/auth/logout" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <access-token>"
```

## Frontend request flow

1. Login calls `POST /api/auth/login-admin`, verifies `ADMIN`, then stores the access token, latest refresh token, and admin profile.
2. On application load, the panel rotates the stored refresh token, calls `/api/auth/me` with the new access token, and checks that the returned user is an admin before rendering protected routes.
3. Protected API requests send only the access token in the Bearer header. On `401`, the API client shares one refresh request between concurrent callers, stores both rotated tokens, and retries each original request once.
4. If refresh, retry, or session verification fails, the local profile and tokens are cleared and the browser navigates to `/login`.
5. Logout calls the backend with the current access token, then clears the local session.

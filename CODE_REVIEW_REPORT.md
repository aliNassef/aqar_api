# Code Review Report — `aqar_api` (Third Pass)

**Reviewed:** 2026-12-26 (third pass; supersedes earlier reports)
**Snapshot:** current working tree after fixes landed during review (module wiring, `POST /properties`, `prisma/seed.ts`, Swagger, property-media).

## Verification summary

| Check | Result |
|---|---|
| `npm run build` | **Passes** (exit 0) |
| `npm run lint` | **Passes** with 3 warnings, 0 errors |
| `npx tsc --noEmit -p tsconfig.json` | **Fails** (exit 2) — 2 errors in `prisma/seed.ts` |
| `npm test` | **Fails** — no test files found (exit 1) |
| `npm run test:e2e` | **Fails** — app now boots, stale test expects `200` on `GET /`, gets `404` |

## Status of earlier findings

### Resolved since previous review

- **C1 (was Critical) — Boot DI failure FIXED.** `AuthModule` now exports `JwtModule` (`src/auth/auth.module.ts`), and `PropertiesModule`, `ResidentAreasModule`, and `PropertyMediaModule` each import `AuthModule`. E2E reaches routing (404) instead of Nest DI failure, confirming the app initializes.
- **H3 (was High) — `POST /api/v1/properties` ADDED.** `PropertiesController` now exposes admin create using `CreatePropertyDto`/`PropertiesService.create` (`src/properties/properties.controller.ts:54-65`). Minor: returns default `201 Created` with the success envelope (fine), and image reorder/update/list endpoints are still absent.

### Still open

#### High

1. **H2 — No working tests (top priority now).**
   - `npm test` still exits 1 with "No test files found" (no `*.spec.ts` anywhere).
   - `test/app.e2e-spec.ts` is still the stale starter test: expects `GET /` → `200 "Hello World!"`; the app has no root route, so it now fails with **expected 200, got 404**. It also does not apply the global `ValidationPipe` from `main.ts`, nor test any actual API route.
   - Add focused unit tests (mock `PrismaService`/`ConfigService`) for auth/guard, properties (create/update/delete/find), resident areas, favorites/sessions, and property-media; rewrite e2e tests for real endpoints and cookie/validation pipeline.

2. **H4 — Unsafe migration still present.**
   - `prisma/migrations/20261215001000_property_image_storage_and_ordering/migration.sql:7` adds `"public_id" TEXT NOT NULL` with no default/backfill. Fails on databases where `properties_images` has existing rows.
   - Fix with nullable column → backfill → `SET NOT NULL` + unique index.

3. **H5 — Duplicated nested migration directories still present.**
   - Four migration folders still contain nested copies of themselves with identical `migration.sql` (`baseline`, `add_timestamps...`, `resident_area...`, `property_image...`). Delete nested directories.

4. **New: `prisma/seed.ts` fails TypeScript check (`npx tsc --noEmit` exit 2).**
   - Errors at `prisma/seed.ts:76-77`: `Type 'string' is not assignable to type 'ListingType'` and `PropertyType` because `demos` entries widen `listingType`/`unitType` to `string`.
   - `npm run build` doesn't include `prisma/`, `npm run lint` only scans `src/ test/`, and `tsx` transpiles without typechecking, so this slips through CI-less scripts.
   - Fix: type the demo array with Prisma generated enums / `satisfies Prisma.PropertyCreateInput[]` (or `as const` for the enum fields); add a `typecheck` script (`tsc --noEmit`) and include `prisma` in lint or build checks.
   - Also note `db:seed` writes demo rows to whatever `DATABASE_URL` points to, with no environment guard; document that it is for local/dev only.

#### High/Medium — new property-media module (`src/property-media/`, unchanged since previous pass)

1. **PM1 — `attach` trusts client-supplied Cloudinary URL/metadata (`property-media.service.ts:43-83`).**
   - Only checks `publicId` prefix `aqar/properties/<id>/`, https URL on `res.cloudinary.com`, and path prefix `/<cloud>/image/upload/`. It never verifies the asset exists, was uploaded via the issued signature, or that the URL points to the supplied `publicId`; width/height/format/bytes are taken from the request.
   - Fix: require URL path to contain the exact publicId; optionally verify via Cloudinary Admin API and derive metadata server-side.

2. **PM2 — Unhandled Prisma conflicts → 500s.**
   - Duplicate `publicId` (unique constraint) or concurrent/duplicate primary image (partial unique index `properties_images_one_primary_per_property_key`) throws P2002 without mapping → `409 Conflict` expected.

3. **PM3 — Cloudinary config validated late / global mutation.**
   - `CLOUDINARY_*` read via `getOrThrow` only when requests hit the service (`property-media.service.ts:25-27,48,92-94`), so missing config causes runtime 500s instead of boot failure; `env.validation.ts` still ignores these vars.
   - `cloudinary.config({...})` is called per delete request on the global SDK object; configure once at startup/module init.

4. **PM4 — Remote asset cleanup gaps.**
   - `PropertiesService.delete` cascades DB image rows but never destroys Cloudinary assets → orphaned remote files.
   - `delete()` destroys remote asset before DB row and ignores `cloudinary.uploader.destroy` result (`'not found'` doesn't throw); if DB delete fails, DB points at missing asset.

5. **PM5 — Validation/API gaps.**
   - `AttachPropertyImageDto.publicId` only `@IsString()` (no max length/UUID segment rule); no list/reorder/set-primary/update endpoint after attach.

#### Medium — carried forward (verified unchanged)

- **M1. Malformed cookie → 500:** `SessionsService.resolve` still validates with `/^[0-9a-f-]{36}$/i` (`src/sessions/sessions.service.ts:18`), accepting invalid UUIDs; Prisma query on `@db.Uuid` then throws. Use strict UUID regex and handle invalid-uuid errors.
- **M2. Unhandled FK / hidden favorites:** `PropertiesService.create/update` connect `residentAreaId` without existence check (nonexistent → 500); `FavoritesService.add` accepts any existing property regardless of status (`src/favorites/favorites.service.ts:61-69`).
- **M3. No login rate limiting:** `POST /api/v1/admin/auth/login` still unthrottled.
- **M4. Cookie/server expiry drift:** sliding `expiresAt` in DB on every request, but `Set-Cookie` only on new sessions (`visitor-session.guard.ts:16-18`); extra UPDATE per request.
- **M5. Expired sessions never purged:** unbounded `visitor_sessions` growth.
- **M6. Platform hygiene:** no global exception filter (success envelope vs Nest default error shape, `ResponseStatus.ERROR` unused); no CORS setup; no `app.enableShutdownHooks()`; Swagger disabled in production (`main.ts:15`) — verify intended.
- **M7. Admin cannot read hidden properties:** public GETs filter `status: 'available'`; no admin GET/list.
- **M8. Duplicated mapping / races:** property mapping repeated four times in `PropertiesService` and again in `FavoritesService` (also `residentAreaId` missing in `FavoriteResponseDto`); update/delete check-then-act without mapping P2025 → 404.
- **M9. Lint warnings:** unused `Put` import (`src/properties/properties.controller.ts:11`); `no-base-to-string` at `src/config/env.validation.ts:23,28`.

#### Low

- **Swagger coverage incomplete:** `@nestjs/swagger` docs at `/docs` (non-prod) and tags/bearer auth on main controllers, but most DTOs (AdminLoginDto, property/resident-area/favorite DTOs) lack `@ApiProperty` so request schemas are empty; `FavoritesController` has no `@ApiTags`.
- **Dead config:** `.env.example` still lists unused `EMAIL_*` vars; `CLOUDINARY_*` now used but not validated.
- **Partial env validation:** `NODE_ENV`, `JWT_EXPIRES_IN`, `SESSION_COOKIE_NAME` not validated.
- **Duplicate guard providers (cleanup):** feature modules import `AuthModule` and also list `AdminJwtGuard` in their own `providers`; works, but redundant once `AuthModule` exports the guard. Prefer one approach.
- **Docs:** `README.md` remains the default NestJS starter (no setup/API/env/migration/test docs).
- **Minor:** `ParseBigIntPipe` message always says "Property ID"; response enum fields typed as `string`; Create DTO description not nullable while Update allows `null`; hand-written partial unique index not represented in `prisma/schema.prisma`.

## What is done well

- Strict global `ValidationPipe` (`transform`, `whitelist`, `forbidNonWhitelisted`), bounded validation, decimal/range constraints on properties.
- BigInt/Decimal serialization to strings; consistent `ParseBigIntPipe` for route IDs.
- Admin auth uses bcrypt hash from config, startup validation of hash format and JWT secret length, and guard checks `sub`/`role`.
- Visitor cookies `HttpOnly`, `SameSite=Lax`, `Secure` in production; server-generated UUID sessions.
- Schema relations/actions/indexes are sensible; resident-area unique conflicts mapped to `409`.
- Property-media wraps primary-image swap in a transaction and scopes publicIds per property; Cloudinary URL host/protocol checked.
- ESM `.js` imports consistent, strict TS base config, Nest build passes; new seed script is idempotent for demo rows and disconnects cleanly.

## Recommended priority order

1. **H2** — replace stale e2e test; add unit/e2e coverage (now that app boots, this is the main blocker).
2. **H4/H5** — fix image `public_id` migration and delete duplicate nested migration folders.
3. **Seed typecheck** — fix `prisma/seed.ts` enum typing and add `typecheck` script covering `prisma/` + `src/`.
4. **PM1–PM5** — harden property-media attach/delete, map P2002/P2025, validate Cloudinary env at boot, clean up Cloudinary assets on property delete.
5. **M1–M9** — session cookie validation, FK checks/favorites status filter, login throttling, cookie refresh/purge, error envelope/CORS/shutdown, admin read access, deduplicated mapping, lint warnings.
6. **Low items** — finish Swagger DTOs, README/env cleanup, guard provider cleanup.

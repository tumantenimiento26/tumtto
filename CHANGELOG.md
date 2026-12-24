# Changelog

## [1.2.1] - 2026-12-23

### Fixed
- Kiosk: a check-in whose answer got lost is no longer rejected on retry; check-ins kept at another work site show and upload; the kiosk stops waiting after 15 s.
- «Entradas y salidas»: retrying a manual check-in no longer says the person is already in; changing the work site clears the chosen person; «Falta» is offered only to those who can edit HR.
- «Recursos humanos»: lists show every record past 1,000; saving the position no longer reverts someone else's change to working days; the hire date is required; the account with the same name is suggested; on your own request «Aprobar al guardar» is off.
- Clear Spanish messages when terms, termination reasons or a policy range can't be loaded or are incomplete.

## [1.2.0] - 2026-12-21

### Added
- Time clock and HR for in-house staff (internal technicians and console staff); independent PROs and every client flow are unchanged.
- Kiosk at `/checador` for the checador account: check-in by employee number or name, locked buttons outside the work site's radius, optional face match (1:1 by number, 1:N «Checar con mi rostro») with signed consent, offline queue that uploads on reconnect.
- «Entradas y salidas» console: check-ins with coordinates, manual check-ins with reason, hours, adjustments, faces, work sites with pin and radius, kiosk accounts and checador settings; branded Excel exports.
- «Recursos humanos» console: employee records, vacation balances (LFT 2023), requests and approvals, terminations and rehires, policies (seniority table, holidays, request types, catalogs), record documents in the private `hr-files` bucket, balance adjustments, Excel imports with template and per-row errors.
- Two new console sections in Equipo › Roles: «Entradas y salidas» and «Recursos humanos» (off for every role except super admin).

### Fixed
- Nobody alters their own attendance: the manual check-in sheet hides your own record, «Desligar» is off on your own account and your account is not offered for linking.
- The requests list shows the request you just saved (a late «Por aprobar» response no longer empties it).

### Other
- Supabase types regenerated from the backend.
## [1.1.1] - 2026-12-01

### Fixed
- Staff roles follow the permission matrix: «Ver» roles open Clientes, Servicios, Técnicos and Finanzas read-only, without edit actions.
- Onboarding (KYC edit) can open Técnicos to review KYC.
- Finanzas (edit) reaches Configuración for deposit accounts; only Configuración or Finanzas (edit) change the catalog.
- Assign, reassign and reject a request need Servicios (edit) or Soporte, same as the RPCs.
- Emergency surcharge in a service's payment breakdown is computed from the visit, not from a column that is always 0.
- «Pagado a técnicos» in Finanzas counts the payouts made from Liquidaciones.
- `data-scroll-behavior` on `<html>` (Next.js smooth-scroll warning).

## [1.1.0] - 2026-11-21

### Added
- Request account deletion from the web (`/eliminar-cuenta`).
- Per-route page titles.
- App Links default to the Android package `mx.tumtto.app`.

### Fixed
- Shared components: keyboard focus, visible focus ring and WCAG AA color tokens.
- Console list pages are reachable by keyboard and fit at 1440 px.
- Console detail pages, card padding and narrow-screen breaks; last contrast and target-size findings.
- Console numbers that disagreed now come from one source; consistent mock ratings, mobile KPI size and singular commission.
- Dashboard GMV chart shows the same period change as its KPI.
- Heatmap values, period selector, headings and general polish.
- Regiones map fills its row and Liquidaciones names get room.
- Header title truncates again on phones.
- Login formats the build date on the client.
- 404 renders without a hydration error; public copy and mobile-first auth pages.
- Maps show a neutral fallback when they cannot load; Mapbox CSS loads only with maps.
- Landing payment copy matches the Términos and shows the real catalog categories.
- One brand spelling and only existing token classes.

### Changed
- Charts use theme-aware colors and a common bar baseline; dead chart code removed.
- Terms and privacy notice disclose push notifications (Firebase/APNs).
- Design prototype: subscription plans proposal (landing and admin console), bolder plans, current brand icon, payment copy aligned with the Términos and fixed mobile nav.

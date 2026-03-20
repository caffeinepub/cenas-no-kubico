# Cenas no Kubico

## Current State
New project, no existing application code.

## Requested Changes (Diff)

### Add
- Delivery management system focused on Huambo, Angola (expandable to other provinces)
- Role-based system: Admin, Driver (Motorista), Client (Cliente)
- Authentication with email/password
- Interactive map using OpenStreetMap/Leaflet showing drivers and locations
- Delivery order management: create, track, assign to driver, update status
- Payments in Kwanzas (offline/in-person, just display amounts)
- User registration with photo upload and BI (national ID) number for all users
- Driver registration additionally requires: valid driver's license number + front/back images of license
- Neighborhood/locality management for Huambo (with pre-loaded bairros)
- Admin dashboard: manage users (approve/block drivers), manage deliveries, view stats
- Driver dashboard: view assigned deliveries, update delivery status
- Client dashboard: create delivery requests, track own deliveries

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Backend (Motoko):
   - User profiles with roles (Admin, Driver, Client)
   - Profile data: name, email, phone, photo blob ref, BI number
   - Driver extra: license number, license front/back blob refs, approved status
   - Deliveries: id, client, driver, origin bairro, destination bairro, status, price (Kz), timestamps
   - Bairros/localities list (Huambo pre-loaded)
   - CRUD for deliveries, users, bairros
   - Authorization with RBAC
   - Blob storage for profile photos and license images
2. Frontend:
   - Login/Register pages (email+password)
   - Registration form with photo upload, BI number field
   - Driver registration: extra fields for license number + upload front/back
   - Admin panel: user management, delivery management, stats
   - Driver panel: delivery list, update status
   - Client panel: create delivery, track status
   - Interactive map with OpenStreetMap/Leaflet showing drivers on map

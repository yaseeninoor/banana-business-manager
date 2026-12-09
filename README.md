# Banana Business Manager CRM

Bilingual Tamil + English fruit and banana business management starter.

## Business configuration
- Country/currency: India / INR (₹)
- Branches: one shop
- Daily volume target: 100–500 invoices
- Customer types: Retail and Wholesale
- Credit sales: enabled for both customer types
- Initial categories/products: Banana, Apple, Orange, Mango, Grapes

## Project structure
The complete starter source archive is provided separately as `banana-business-manager-source.zip`.
It contains:
- `frontend/`: React + TypeScript + Vite PWA
- `backend/`: Cloudflare Worker API starter
- `database/migrations/0001_initial.sql`: Cloudflare D1 schema and seed products
- `.github/workflows/build.yml`: GitHub Actions build workflow

## Important status
This repository setup note does not mean the app is production-ready. The starter frontend currently includes demo/browser storage behavior. Before using real customer or payment data, complete and test the D1-backed API integration, authentication, authorization, backups, and production build.

## Local development
1. Extract the source archive.
2. Open `frontend/` and run `npm install`, then `npm run dev`.
3. Open `backend/` and install its dependencies.
4. Configure a Cloudflare D1 database and update the database ID in `backend/wrangler.toml`.
5. Apply the migration using Wrangler D1 migration commands.
6. Configure Cloudflare secrets and deploy the Worker only after reviewing the API and security settings.

## Deployment checklist
- [ ] Upload extracted project files to this repository root (not the ZIP file alone).
- [ ] Set GitHub Actions secrets required by the deployment workflow, if deployment is automated.
- [ ] Create Cloudflare D1 database and apply migrations.
- [ ] Configure Worker bindings and secrets.
- [ ] Deploy Worker and connect the frontend API base URL.
- [ ] Test retail/wholesale invoices, partial payments, stock deduction, wastage, returns, and profit calculations.
- [ ] Enable authentication and verify access controls before production use.

Do not commit API tokens, passwords, payment credentials, or customer personal data.

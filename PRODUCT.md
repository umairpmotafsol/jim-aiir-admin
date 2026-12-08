# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js 16 (App Router) + React 19 + Tailwind CSS 4, the same versions as the storefront (`../jim-aiir`). Talks to `../jim-aiir-backend` (NestJS, `/api/v1/admin/*`) from the browser with the API's HttpOnly session cookies.

## Users

One owner/operator who runs the AIIR marketplace day to day. They hold the single `admin` role and see everything. They don't need multi-user collaboration features (assignment, per-role permissions, audit by person).

## Product Purpose

The AIIR admin panel is the back office for AIIR, the commission-free AI marketplace run by The Artificial Intelligence Institute of Ireland. The operator uses it to:

- Approve vendors and their products.
- Handle orders and payments across vendors.
- Moderate reviews, blog comments, product inquiries and contact messages.
- Maintain the catalogue (products, categories), blog posts, coupons and store settings.

Success means the operator can clear every queue quickly and safely, and can always see what needs attention.

## Positioning

The marketplace charges sellers 0% commission. The admin panel is therefore a curation and operations tool rather than a revenue-share console. Trust comes from approving the right vendors and products and from keeping orders moving.

## Operating Context

- **Device:** desktop first, for dense tables and editors. Phones must stay usable for quick checks: approving a store, looking up an order, answering a message.
- **Daily priorities, all equally important:**
  - managing the catalogue and content;
  - moderating reviews and comments;
  - handling orders;
  - approving vendors and products.
- **Order splitting:** orders are split per vendor (`vendorOrders`). AIIR's own products have `vendor: null`.
- **Emails:** these are sent by the backend. Approving or rejecting a vendor or product emails the vendor, and answering an inquiry emails the customer.

## Capabilities and Constraints

- **Admin API surface:** stats, users, vendors (with status), products (with status), categories, orders (status and payment), coupons, reviews, comments, posts, inquiries, messages, newsletter and settings. Image uploads go to `POST /media/images`.
- **Status vocabulary:**
  - products: `published`, `draft`, `pending`, `rejected`;
  - vendors: `pending`, `active`, `suspended`, `rejected`;
  - orders: `pending`, `processing`, `completed`, `cancelled`;
  - payment: `unpaid`, `paid`, `refunded`;
  - moderation: `pending`, `approved`, `rejected`.
- **Irreversible order states:** a cancelled order cannot be reopened, because cancelling restocks its items.
- **Currency:** prices are in the store currency from settings (USD by default), formatted with the en-IE locale.
- **Unsupported for now:** card payments, vendor payouts, multiple admin roles.

## Brand Commitments

- **Name and owner:** AIIR, run by The Artificial Intelligence Institute of Ireland.
- **Visual language:** shared with the storefront: olive/sage brand scale, warm olive-grey neutrals, orange accent for offers, Inter and Plus Jakarta Sans, and a light/dark theme set via `data-theme` on `<html>`.

## Evidence on Hand

- **Real data** is served by the backend: seeded catalogue (19 products, 11 categories, 5 stores, 4 posts) and demo accounts.
- **Product images** are storefront-relative paths (`/images/...`). New uploads are absolute API URLs.
- **No analytics history** exists yet beyond what orders provide.

## Product Principles

1. **Queues first.** Anything waiting on the operator is visible from the dashboard and one click away.
2. **Safe by default.** Destructive or irreversible actions say what will happen and ask for confirmation.
3. **Fast for one person.** Prefer inline actions and keyboard-friendly forms over multi-step wizards.
4. **Same truth as the storefront.** Use the storefront's vocabulary and brand, so what the admin sees matches what shoppers see.

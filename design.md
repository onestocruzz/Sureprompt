# SurePrompt — Mobile App Design Plan

## Overview

SurePrompt is a mobile app with real Paystack payment integration. It provides a clean, iOS-native-feeling interface for users to make payments, view transaction history, and manage their payment experience.

---

## Brand Colors

| Token | Light | Dark | Purpose |
|-------|-------|------|---------|
| `primary` | `#00C3F7` | `#00C3F7` | Paystack-inspired teal/cyan accent |
| `background` | `#FFFFFF` | `#0D0D0D` | Screen background |
| `surface` | `#F4F6F9` | `#1A1A2E` | Cards, input backgrounds |
| `foreground` | `#11181C` | `#ECEDEE` | Primary text |
| `muted` | `#687076` | `#9BA1A6` | Secondary text, placeholders |
| `border` | `#E5E7EB` | `#2A2A3E` | Dividers, input borders |
| `success` | `#00C48C` | `#00E5A0` | Payment success states |
| `error` | `#EF4444` | `#F87171` | Payment failure states |
| `warning` | `#F59E0B` | `#FBBF24` | Pending/processing states |

---

## Screen List

1. **Home Screen** — Dashboard with quick payment actions and recent transactions
2. **Make Payment Screen** — Enter amount, email, and initiate Paystack payment
3. **Payment WebView Screen** — Embedded Paystack checkout (WebView-based)
4. **Transaction History Screen** — List of all past payments with status badges
5. **Transaction Detail Screen** — Full details of a single transaction
6. **Settings Screen** — App preferences, Paystack public key configuration

---

## Primary Content & Functionality

### Home Screen
- Welcome header with user greeting
- Quick "Pay Now" action button (large, prominent)
- Summary card: total paid, successful transactions count
- Recent transactions list (last 5)
- Bottom tab navigation: Home | Pay | History | Settings

### Make Payment Screen
- Amount input field (currency formatted, NGN by default)
- Email input field (for Paystack receipt)
- Optional: Reference/description field
- "Pay with Paystack" button (green, Paystack-branded)
- Supported currencies selector (NGN, GHS, ZAR, USD)

### Payment WebView Screen
- Full-screen Paystack checkout WebView
- Loading indicator while checkout loads
- Back/cancel button in header
- Handles success, failure, and cancellation callbacks

### Transaction History Screen
- FlatList of transactions sorted by date (newest first)
- Each item: amount, reference, status badge (success/failed/pending), date
- Pull-to-refresh
- Empty state illustration when no transactions

### Transaction Detail Screen
- Full transaction breakdown: amount, reference, email, date, status
- "Share Receipt" action
- Status icon (checkmark for success, X for failure)

### Settings Screen
- Paystack Public Key input (stored securely)
- Currency preference
- App version info
- Clear transaction history option

---

## Key User Flows

### Payment Flow
1. User taps "Pay Now" on Home → navigates to Make Payment screen
2. User enters amount and email → taps "Pay with Paystack"
3. Paystack WebView opens with checkout page
4. User completes payment on Paystack checkout
5. App receives callback → navigates to success/failure screen
6. Transaction saved to local storage → visible in History

### History Flow
1. User taps "History" tab → sees list of all transactions
2. Taps a transaction → Transaction Detail screen
3. Can share receipt or go back

---

## Layout Principles

- Portrait-only, one-handed usage
- Large tap targets (minimum 44pt)
- Bottom tab bar for primary navigation
- Cards with subtle shadows for elevated content
- Paystack green (`#00C48C`) for CTAs to align with brand recognition
- iOS Human Interface Guidelines compliant

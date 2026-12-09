# Pay Cyprian — Vercel + Safaricom Daraja Production

This project is a starter implementation for a Kenyan M-Pesa Buy Goods STK Push website.

## Important production requirements

- You must have Safaricom-approved **production** Daraja credentials and the matching Lipa na M-Pesa Online passkey.
- Confirm with Safaricom which value they require as `BusinessShortCode` for your Buy Goods online checkout setup. The Till number is sent as `PartyB`.
- The production `CustomerBuyGoodsOnline` flow and your shortcode/passkey/Till relationship must be enabled for your Daraja app by Safaricom. Do not assume that an ordinary Till number alone is enough.
- Vercel hosts the website and serverless API. A PostgreSQL database is used for durable payment status and callback records.
- This starter does not perform independent transaction reconciliation with Safaricom's transaction-status API. Before accepting significant payments in production, add reconciliation and operational monitoring. Do not fulfil goods/services based only on the browser status.

## 1. Create the database

Create a PostgreSQL database through Vercel Marketplace (for example, Neon). Copy its pooled connection string. Add it to Vercel as `DATABASE_URL`. The app creates its `payments` table automatically on first API request.

## 2. Upload to GitHub

Upload all files and folders in this project to a new GitHub repository. Keep `.env.example`, but never create or upload a real `.env` file.

## 3. Deploy on Vercel

1. Sign in to https://vercel.com using GitHub.
2. Choose **Add New → Project** and import your `pay-cyprian` repository.
3. Use the default settings. Framework preset: Other; build command and output directory can remain empty.
4. Deploy.

## 4. Add Vercel Environment Variables

In Vercel: Project → Settings → Environment Variables. Add these for **Production**:

- `DARAJA_ENV` = `production`
- `DARAJA_CONSUMER_KEY` = your production Consumer Key
- `DARAJA_CONSUMER_SECRET` = your production Consumer Secret
- `MPESA_BUSINESS_SHORTCODE` = shortcode/store number Safaricom instructed you to use for Lipa na M-Pesa Online
- `MPESA_TILL_NUMBER` = your actual Buy Goods Till number
- `MPESA_PASSKEY` = production Lipa na M-Pesa Online passkey
- `MPESA_TRANSACTION_TYPE` = `CustomerBuyGoodsOnline`
- `ACCOUNT_REFERENCE` = `PAYCYPRIAN`
- `TRANSACTION_DESCRIPTION` = `Payment to Pay Cyprian`
- `CALLBACK_SECRET` = a long random secret string (keep private)
- `CALLBACK_URL` = `https://YOUR-DEPLOYED-DOMAIN.vercel.app/api/callback?token=YOUR_RANDOM_CALLBACK_SECRET` (use the exact same secret value)
- `DATABASE_URL` = your PostgreSQL connection string

Replace the callback domain with the actual Vercel domain. Do not include quotes or spaces around values. Save, then redeploy so the functions receive the variables.

## 5. Configure Safaricom

In the Safaricom Daraja production app/portal, configure the Lipa na M-Pesa Online callback URL to the exact deployed URL:

`https://YOUR-DEPLOYED-DOMAIN.vercel.app/api/callback?token=YOUR_RANDOM_CALLBACK_SECRET`

Safaricom must approve/enable the relevant Buy Goods online STK Push setup. Confirm the shortcode, Till number, transaction type, and passkey with Safaricom before a live test.

## 6. Test carefully

Make a low-value test payment using a phone you control. Verify all of the following:
- The STK prompt appears on the correct phone.
- The amount and merchant details are correct before entering the PIN.
- The payment appears in the merchant's M-Pesa records.
- The website displays success only after a valid Safaricom callback.
- The receipt code shown matches the Safaricom confirmation.

If the STK Push is rejected, check Vercel → Project → Logs and confirm the shortcode/Till/passkey/transaction type configuration with Safaricom. Never paste credentials into logs, source code, screenshots, or chat.

## Security and limitations

- Credentials are read only by server-side API functions. Never put them in `public/app.js`, HTML, or GitHub.
- The callback endpoint is public because Safaricom must call it. This sample validates the callback structure and matches its CheckoutRequestID to a pending payment, but it does not implement cryptographic callback signature verification (Safaricom's standard callback mechanism should be verified with the provider's current documentation and your integration agreement).
- The status endpoint currently uses the CheckoutRequestID as its lookup token. For a public-facing production system, add a separate random customer-facing status token and rate limiting before launch.
- Add monitoring, backups, refund/reconciliation procedures, and database access controls before relying on this for business operations.
- This project is a learning starter, not a guarantee of production approval or successful payment. Safaricom controls production access and the exact Buy Goods configuration.

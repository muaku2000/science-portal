# Deploying to AWS Amplify + Cloudflare Domain + Stripe

This starter app is built with **Next.js (App Router)** and is ready to deploy on **AWS Amplify** without needing EC2 or Route 53.

## 1. Push to GitHub
```bash
git add .
git commit -m "Initial scientific reports and orders portal"
git push -u origin main
```

## 2. Deploy on AWS Amplify
1. Open the **AWS Console** → **AWS Amplify** → **Create new app**.
2. Connect your GitHub repository and select the `main` branch.
3. Amplify automatically detects `amplify.yml` and Next.js SSR.
4. Under **App settings → Environment variables**, add:
   - `NEXT_PUBLIC_SITE_URL` = `https://yourdomain.com`
   - `ADMIN_EMAIL` = your email
   - `ADMIN_PASSWORD` = a strong password
   - `SESSION_SECRET` = a random 32+ character string
   - `STRIPE_SECRET_KEY` = your Stripe secret key (`sk_test_...` or `sk_live_...`)
   - `STRIPE_WEBHOOK_SECRET` = your Stripe webhook signing secret (`whsec_...`)
5. Deploy the app.

## 3. Connect Your Cloudflare Domain (No Route 53 Needed)
1. In **AWS Amplify → Hosting → Custom domains**, click **Add domain** and enter `yourdomain.com`.
2. Copy the validation `CNAME` record(s) and routing `CNAME` record AWS provides.
3. In **Cloudflare Dashboard → DNS → Records**:
   - Add the validation `CNAME` with **Proxy status = DNS only (Grey cloud)**.
   - Add the routing `CNAME` (`@` or `www`) with **DNS only (Grey cloud)** until Amplify shows **Available**.
   - *(Optional)* Once active, you may enable Proxied (Orange cloud) on the routing record and set **Cloudflare → SSL/TLS → Overview** to **Full (strict)**. Keep validation CNAMEs Grey.

## 4. Connect Stripe Webhooks
1. In the **Stripe Dashboard → Developers → Webhooks**, add an endpoint:
   - **URL:** `https://yourdomain.com/api/webhooks/stripe`
   - **Event:** `checkout.session.completed`
2. Copy the **Signing secret** (`whsec_...`) into AWS Amplify as `STRIPE_WEBHOOK_SECRET` and redeploy.

## 5. Production Database Note
For zero-setup local testing, `src/lib/store.ts` stores orders and reports in local JSON files (`data/orders.json`, `data/reports.json`).
Because serverless functions on AWS Amplify have ephemeral disks, before taking live customer payments in production you should swap the read/write functions in `src/lib/store.ts` to **Amazon DynamoDB** or **Supabase Postgres** (and store large PDF files in **Amazon S3**).

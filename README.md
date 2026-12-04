# Casmura Contract

Official architectural drapery, motorized shading, and hospitality contract portal for **Casmura Contract** (Subsidiary of Avarna Holdings).

## Local Development

**Prerequisites:** Node.js 20+

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables in `.env.local`:
   ```env
   VITE_API_BASE_URL=https://your-aws-api-endpoint.example.com/api
   VITE_SITE_URL=https://www.casmuracontract.com
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## AWS Amplify Deployment

1. Connect the repository in **AWS Amplify Hosting**.
2. Amplify automatically uses `/amplify.yml` to run `npm ci`, `npm run build`, and publish `dist/`.
3. Add environment variables in **Amplify Console → App Settings → Environment variables**:
   - `VITE_API_BASE_URL` — AWS API endpoint serving `/content` and `/forms`
   - `VITE_SITE_URL` — Primary canonical domain (used to generate `sitemap.xml`, `robots.txt`, canonical links, and Schema.org metadata during build)
4. Optional Rewrite rule in **Amplify Hosting → Rewrites and redirects** for newly published dynamic slugs created after build:
   - Source: `/products/<*>` → Target: `/products/index.html` (`200 Rewrite`)
   - Source: `/case-studies/<*>` → Target: `/case-studies/index.html` (`200 Rewrite`)

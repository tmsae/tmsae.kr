# tmsae.kr

The site serves the localized landing pages and `app-ads.txt` on www.tmsae.kr. The apex redirects to www and preserves paths and queries.

Use Node.js 24. Run the production checks locally before pushing.

```sh
npm ci
npm run build && npm test
```

The build stages only the public pages, site scripts, styles, approved asset types and app-ads.txt into dist/public. It includes the existing Travelpayouts snippet in the deployed pages. Keep the root language router in index.html in sync with the English page.

Pushes to `master` run the checks above in GitHub Actions and deploy to the production Cloudflare Worker only if they pass. Deployment credentials are stored in GitHub Actions secrets.

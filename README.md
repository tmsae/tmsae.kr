# tmsae.kr

The site serves `index.html` and `app-ads.txt` on `www.tmsae.kr`. The apex redirects to www and preserves the request path and query.

Use Node.js 24. Run the production checks locally before pushing.

```sh
npm ci
npm run build && npm test
```

The build embeds only the two public files. To publish another file, update the allowlist in `build.mjs`, its content type in `worker.mjs` and the tests.

Pushes to `master` run the checks above in GitHub Actions and deploy to the production Cloudflare Worker only if they pass. Deployment credentials are stored in GitHub Actions secrets.

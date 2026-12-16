# Life Root chat worker

Cloudflare Worker that answers `POST /chat` with Workers AI. The site widget stays off until `chatEndpoint` in `site.config.js` is set to this worker's URL.

## Deploy

From this folder, with a Cloudflare API token in the environment (do not commit the token):

```bash
export CLOUDFLARE_API_TOKEN="your token"
export CLOUDFLARE_ACCOUNT_ID="your account id"
npx wrangler deploy
```

Wrangler prints the worker URL, usually `https://myliferoot-chat.<account>.workers.dev`. Put that URL in `site.config.js` as `chatEndpoint`. An empty string leaves the chat button off the site.

The token needs these account permissions:

- Account / Workers Scripts: Edit
- Account / Workers AI: Read
- Account / Account Settings: Read

Workers AI Read is enough to call the bound model. If the first deploy says the AI binding cannot be created, add Account / Workers AI: Edit as well.

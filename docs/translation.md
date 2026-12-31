# Automatic translation

English is the source. When it changes, Italian and German follow. Both paths use Sanity's AI (Agent Actions) and share `lib/translate/`.

| What changed | What runs | Result |
|---|---|---|
| A CMS document is published | The Sanity Function `functions/translate-content` | Italian and German are published, with no review |
| `lib/i18n/messages/en.json` on `main` | `.github/workflows/translate-messages.yml` | A pull request to review and merge |

## What gets translated

- Only text whose English changed. Everything else in a translation stays as it is, including hand corrections.
- When a text does change, the AI gets its previous English and current translation, and is told to keep the wording that still applies. A hand correction inside that text can still be lost.
- Code, links, dates and option values are copied from English.
- A new CMS text field has to be added to `TRANSLATED_FIELDS` in `lib/translate/document.ts`. A test fails until it is, or is listed as shared.

A translation is rejected, retried once, then left as it was if it loses a `{placeholder}`, runs past an SEO limit, or gives the hero headline different words from its buttons. The run then fails, so it shows in the logs.

## When a run fails

- **CMS:** `npx sanity functions logs translate-content`. The next publish translates only what changes then, so fix the missed text in Studio, or change the English and publish again.
- **UI strings:** run the workflow again from the Actions tab. It compares the files with their git history, so it catches up on anything it missed.

Deleting or unpublishing an English document leaves its translations in Studio.

## Setup

- **CMS:** `npm run deploy:functions` deploys the function. Run it again after changing `functions/`, `lib/translate/` or `sanity.blueprint.ts`: merging doesn't deploy it.
- **UI strings:** the repository needs a `SANITY_TRANSLATION` secret, holding a Sanity API token with the Editor role (a deploy-only token gets 401s), and "Allow GitHub Actions to create and approve pull requests" turned on under Settings > Actions > General. The workflow has two jobs, so the npm packages it runs never get write access to the repository.

## Cost

One AI credit per language per change, and one more for a retry. Sanity's Free plan includes 1,000 a month and stops there instead of charging.

# Revolution
A private 180-day journal with a public codebase. The app requires an administrator-provisioned Supabase account. No guest mode, public registration or account administration is available in the UI.

## Deployment
Use a dedicated HTTPS origin with Node serverless functions supporting the Vercel request and response API. GitHub Pages cannot run the server handler. Keep these settings in the hosting provider's encrypted environment, outside source control.

- SUPABASE_URL — project HTTPS origin without a trailing slash
- SUPABASE_PUBLISHABLE_KEY — publishable key only. Never use an administrator or service key.
- APP_ORIGIN — exact HTTPS app origin without a trailing slash

Use schema.sql once for a new project. Disable new signups, anonymous sign-ins and manual linking in Supabase Auth. Keep email confirmation enabled. Provision confirmed accounts in Supabase only. Administrators may set revolution_role to primary in trusted app metadata. The label gives no access to other journals. Never use editable user metadata for authorization.

The browser sends credentials to the same-origin handler for Supabase authentication. Access tokens stay in memory. Sign in again after expiry. Journal encryption uses AES-GCM and a distinct passphrase. Backups require this passphrase. CSV and print exports are unencrypted. The standalone legacy client is retired. To migrate a previous local journal, export an encrypted backup in the original client, then restore it into an empty authenticated journal.

## Verification
Run node test.cjs and node auth.test.cjs on Node 22. Auth tests use synthetic responses. Before production, verify real sign-in, wrong-account denial, registration blocking and backup recovery in an isolated test environment. Do not commit personal data, exports, secrets or deployment configuration values.

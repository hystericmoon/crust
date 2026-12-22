# Sign in to Crust with Google

For the web editor only. The desktop app has no login. Free; Google should not need a payment card. If a page asks for one, stop
and tell Claude. The email code keeps working, so you can't lock yourself out.

**Never paste the Client secret into the chat.** It works like a password. It only goes from Google to Cloudflare.

## 1. Find your team name (Cloudflare)

Open **dash.cloudflare.com → Zero Trust → Settings → Team name and domain**. Write down the team name. Below it is called `TEAM`.

## 2. Make the sign-in key (Google)

1. Open **console.cloud.google.com** and sign in with the Google account you want to use. Create a project called `Crust`.
2. Go to **APIs & Services → Credentials → Configure consent screen → Get started**.
   - App name: `Crust`. Support email and contact: your own.
   - Audience: **External**.
3. Choose **Create OAuth client**, type **Web application**, name `Crust admin`.
   - Authorized JavaScript origins: `https://TEAM.cloudflareaccess.com`
   - Authorized redirect URIs: `https://TEAM.cloudflareaccess.com/cdn-cgi/access/callback`
4. Create it. Keep the page with the **Client ID** and **Client secret** open.
5. Under **Audience**, if the status is "Testing", add your own email as a test user. Google refuses everyone else in that state.

## 3. Add it to Cloudflare

1. Open **Zero Trust → Integrations → Identity providers → Add new identity provider → Google**.
2. Paste the Client ID (called App ID there) and the Client secret. Save, then press **Test**.
3. Open **Access → Applications → Crust admin** and check that both Google and One-time PIN are allowed as login methods.

## 4. Check

Open the editor in a private window. You should see Google and the email code. The Google account must use the email address that is
allowed in the Crust admin policy; any other address is refused.

Source for the steps: Cloudflare's "Google" identity provider guide, checked 2026-12-22. Button names can change.

# Sign in to cRust with Google

For the web editor only. The desktop app has no login. Free; Google should not need a payment card. If a page asks for one, stop
and tell Claude. The email code keeps working, so you can't lock yourself out.

**Never paste the Client secret into the chat.** It works like a password. It only goes from Google to Cloudflare.

## 1. Find your team name (Cloudflare)

Open **dash.cloudflare.com → Zero Trust → Settings → Team name and domain**. Write down the team name. Below it is called `TEAM`.
For cRust it is `snowy-lake-e37d` (checked 2026-12-23).

## 2. Make the sign-in key (Google)

1. Open **console.cloud.google.com** and sign in with the Google account you want to use. Create a project called `cRust`.
2. Go to **APIs & Services → Credentials → Configure consent screen → Get started**.
   - App name: `cRust`. Support email and contact: your own.
   - Audience: **External**.
3. Choose **Create OAuth client**, type **Web application**, name `Crust admin`.
   - Authorized JavaScript origins: `https://TEAM.cloudflareaccess.com`
   - Authorized redirect URIs: `https://TEAM.cloudflareaccess.com/cdn-cgi/access/callback`
4. Create it. Keep the page with the **Client ID** and **Client secret** open: Google may show the secret only once. Leave it out of
   screenshots.
5. Under **Audience**, if the status is "Testing", add your own email as a test user. Google refuses everyone else in that state.

## 3. Add it to Cloudflare

1. Open **Zero Trust → Integrations → Identity providers → Add new identity provider → Google**.
2. Paste the Client ID (some screens call it App ID) and the Client secret. If the browser filled the boxes with your
   email and a saved password, empty them first. Leave PKCE off. Save, then press **Test**.
3. Open **Access → Applications → Crust admin** and check that both Google and One-time PIN are allowed as login methods.

## 4. Check

Open the editor in a private window. You should see Google and the email code. The Google account must use the email address that is
allowed in the Crust admin policy; any other address is refused.

## If something goes wrong

| You see | Usually means |
|---|---|
| `redirect_uri_mismatch` | The redirect address in step 2.3 has a typo or an extra slash at the end |
| "Access blocked" from Google | Your email isn't a test user yet (step 2.5) |
| Cloudflare says you don't have access | You picked a Google account with a different email |
| "Your sign-in has run out" in cRust | Open cRust in a new tab, sign in, go back and press Try again. Nothing is lost |
| No Google button | Google isn't switched on for Crust admin (step 3.3) |

**Clients:** while Google says "Testing", they would need to be test users too. They can use the email code instead.

When the Google button works, tell Claude "Google sign-in is done".

Source for the steps: Cloudflare's "Google" identity provider guide, checked 2026-12-22. Button names can change.

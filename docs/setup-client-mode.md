# Invite clients to Crust

For the web editor only. A client changes words, photos and tables on their page and sends them to you; you put them live.
Free: Cloudflare lets up to 50 people sign in. If a page asks for a card, stop and tell Claude.

## Once: two settings (about five minutes)

The same steps are on screen in the editor: **Your site → People**.

1. Open **dash.cloudflare.com → Workers & Pages → crust-admin → Settings → Variables and Secrets**, for **Production**.
2. Add `OWNER_EMAIL`, type Text: the email address you sign in with yourself. Two addresses can be separated by a comma.
3. Add `PEOPLE_KEY`, type **Secret**: press **Make a password** in People and copy it. Keep a copy in your password manager.
   It locks your clients' names, addresses and notes. If it is lost or changed, the list can't be opened and you invite people again.
   **Never paste it into the chat.**
4. Tell Claude "done". Claude updates the editor (settings start working on its next update) and checks that you still get in.

Do this **before** letting a client's address in at Cloudflare. Until `OWNER_EMAIL` is there, everyone who can sign in counts as you.

## For each client

1. **Your site → People → Invite a person:** name, email address, and the pages they may change.
2. Open **Zero Trust → Access → Applications → Crust admin → Policies**, and add their address next to yours.
3. Send them the link yourself (**Copy an invitation**). Crust sends no emails. They sign in with a code by email, or with Google
   once that is set up.

## Good to know

- **Removing someone** in People stops their access right away. Take their address out of Cloudflare too.
- **What they can't do:** buttons, links, layout, colours, header, footer, other pages. The server refuses those, not only the screen.
- **Photos they add** go straight into the site's photo library, and the site's files are public. Words they send stay sealed until
  you add them.

# Samarth & Apurva — Wedding Invitation

A responsive floral wedding invitation with an animated opening, couple illustrations, scratch-to-reveal date, countdown, and calendar download.

**Ring Ceremony & Sangeet Sandhya:** Monday, 8 February 2027, 5:00 PM — Paradise Banquet Lawn, Borivali (West), Mumbai.  
**Wedding & Reception:** Wednesday, 10 February 2027, from 8:30 AM — Korakendra Ground No. 2, Borivali (West), Mumbai.

Couple illustration: Indian Wedding Couple PNGs by Vecteezy (https://www.vecteezy.com/free-png/indian-wedding-couple).

## Preview

Open `dist/index.html` in a browser. No build or dependencies are needed. Images and video are included; Google Fonts loads online with local font fallbacks.

## Personalization

Names, dates and venue are configured in `dist/invitation.js`. Text and fallback names are in `dist/index.html`; appearance is in `dist/style.css`. Save files as UTF-8.

## Ubuntu server deployment

The installer expects an existing, running Nginx installation. It creates a separate virtual host for **samarthwedsapurva.publicvm.com** on port 80 and leaves other sites untouched. DNS must point to `136.244.85.226`. If UFW is active, it permits HTTP. A different domain can be supplied through `INVITATION_DOMAIN`.

From the authenticated server terminal:

```bash
git clone https://github.com/Aamir1055/WeddingInvitation.git /root/WeddingInvitation
cd /root/WeddingInvitation
bash deploy/install.sh
```

Once the script reports success, visit `http://samarthwedsapurva.publicvm.com`. Then enable HTTPS:

```bash
bash deploy/https.sh
```

This requires Certbot and prompts for an email address and certificate service terms acceptance. It uses webroot validation rather than the Nginx plugin: only `wedding-invitation.conf` is changed. It does not edit the shared nginx.conf, other virtual hosts, or firewall rules. A graceful Nginx reload applies the tested wedding configuration without restarting the service. The secure URL is `https://samarthwedsapurva.publicvm.com`. A provider-level firewall must permit ports 80 and 443. Subsequent invitation deployments preserve the domain's HTTPS configuration.

For subsequent updates:

```bash
cd /root/WeddingInvitation
git pull --ff-only
bash deploy/install.sh
```

The installer creates versioned releases in `/var/www/wedding-invitation/releases`, switches a `current` symlink, tests that its config is actually loaded, then reloads Nginx. It retries the local domain readiness check up to 15 times and verifies the release identity before declaring success. It keeps previous releases and restores the previous config and symlink if validation, reload, or readiness fails. It never deletes other websites or changes their configuration.

## Assets

The opening video and floral backgrounds come from the user-supplied Royal Grace reference. The couple illustration was generated for this invitation; see `ARTWORK.md`. Music is a locally synthesized instrumental loop. No guest responses or personal credentials are collected.

## Ring Ceremony & Sangeet card

A separate card for the Ring Ceremony & Sangeet Sandhya (Monday, 8 February 2027, 5:00 PM, Paradise Banquet Lawn) lives in `ring-ceremony/dist/`. It is served at **samarthapurva.publicvm.com** as its own Nginx site (`/etc/nginx/conf.d/ring-ceremony-invitation.conf`, files in `/var/www/ring-ceremony-invitation`), leaving the wedding site untouched. Point its DNS A record to `136.244.85.226`, then:

```bash
cd /root/WeddingInvitation
git pull
INVITATION_SITE=ring bash deploy/install.sh
INVITATION_SITE=ring bash deploy/https.sh
```

Without `INVITATION_SITE`, the scripts deploy the wedding card exactly as before.

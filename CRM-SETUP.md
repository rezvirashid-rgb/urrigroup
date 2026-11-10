# Sales & Marketing Setup — HubSpot (CRM) + Brevo (email)

This connects the website to the tools you already have:

| You do this in… | What it's for |
|---|---|
| **HubSpot** (account "UTS") | Sales CRM: every enquiry is a contact + deal you work through your pipeline |
| **Brevo** (account "Urri Travels") | Email marketing: newsletters and campaigns to people who opted in |
| **Your website database** | A permanent copy of every message and signup, used to retry anything that failed |

```
Contact form ─┬─> MySQL (always first) ──> email to admin@urrigroup.com
              ├─> HubSpot: contact + deal ("Urri Real Estate — Name") + note
              └─> Brevo list, only if the visitor ticked "Send me updates"
Footer signup ───> MySQL ──> Brevo list
Every page ──────> HubSpot tracking code (pages viewed, traffic source)
Retry job (cron) ─> re-sends anything that failed or arrived before setup
```

Until you complete a part below, that part is simply **off**: the website keeps
working and saves everything locally. When you add the key later, the retry
job sends the backlog.

**Never paste API keys into chat, email or Git.** They go only in
`config/config.php` on your server.

---

## Part 1 — HubSpot

### 1.1 Tidy the account (5 minutes)

Your HubSpot account is named **UTS** and is set to **US dollars** and **US
Eastern time**. In HubSpot, open **Settings** (gear icon) and under your
account defaults change the time zone to *Asia/Dhaka*, set the currency you
sell in (e.g. BDT), and rename the account if you like. HubSpot also shows an
unfinished onboarding checklist, which is worth completing.

**Optional — rename the pipeline stages** to match how you sell
(Settings → Objects → Deals → Pipelines), for example:
*New enquiry → Contacted → Proposal sent → Negotiation → Won / Lost*.
Renaming is safe: the website refers to the first stage by its internal ID,
which doesn't change.

### 1.2 Create an access token for the website

HubSpot calls this a **private app**:

1. Settings → **Integrations → Private Apps → Create a private app**.
   *(HubSpot has been moving this menu. If you don't see it there, look under
   **Development → Legacy apps**, or search Settings for "private app".)*
2. Name: `Urri Group website`.
3. **Scopes** tab: tick
   - `crm.objects.contacts.read` and `crm.objects.contacts.write`
   - `crm.objects.deals.read` and `crm.objects.deals.write`
4. **Create app**, then **Show token** and copy it (it starts with `pat-`).

If HubSpot ever refuses a request because a permission is missing, the exact
scope name it wants appears in the `crm_error` column (see Part 4). Add that
scope to the app and the retry job finishes the job.

### 1.3 Put the token on the server

In `public_html/config/config.php`:

```php
define('HUBSPOT_TOKEN',    'pat-...');     // the token from step 1.2
define('HUBSPOT_OWNER_ID', '93732135');    // you (Rezvi Rashid): new leads and deals are assigned to you
```

`HUBSPOT_PIPELINE` and `HUBSPOT_DEAL_STAGE` are already set to your *Sales
Pipeline* and its first stage.

### 1.4 Turn on the retry job

In your hosting control panel open **Cron Jobs** and add one that runs
**every 15 minutes**:

```
php /home/YOUR_CPANEL_USER/public_html/forms/lib/sync-crm.php > /dev/null 2>&1
```

Replace `YOUR_CPANEL_USER` with your account's username; File Manager shows
the full path to `public_html`. Some hosts need the full PHP path, e.g.
`/usr/local/bin/php`. Your host's cron page usually shows an example.

### 1.5 Test it

Send a message from the contact form (use an **Inquire** button on *Our
Companies* to test the company routing). Within seconds HubSpot shows:

- **Contacts:** the person, as a *Lead*, owned by you
- **Deals:** `Urri Real Estate — Their Name` in the first stage
- a **note** on both with the full message

### 1.6 Tracking code and privacy

The tracking code for account `246457242` is already on every page, so
contacts show the pages they viewed and where they came from. To show
visitors a cookie notice, enable HubSpot's cookie banner under
**Settings → Privacy & Consent**.

If HubSpot's **"collected forms" / non-HubSpot forms** capture is switched
on, turn it **off** for this site. The website already sends enquiries to
HubSpot, and having both would create duplicate contacts.

To remove tracking entirely, set `'hubspot_portal_id' => ''` in
`src/data/site.php` and rebuild.

---

## Part 2 — Brevo

### 2.1 Send from your own domain (important for delivery)

Your only Brevo sender is **urritravels@gmail.com**. Gmail and Yahoo now reject
or spam-folder bulk email that claims to come from a `@gmail.com` address but
is sent by another service. Before sending campaigns:

1. Brevo → **Senders, Domains & Dedicated IPs → Domains → Add a domain**:
   `urrigroup.com`.
2. Brevo shows DNS records (a Brevo code, DKIM, and DMARC). Add each one in
   **Namecheap → Domain List → Manage → Advanced DNS**, then click
   **Authenticate** in Brevo.
3. Add a sender such as `news@urrigroup.com` (Senders tab).

The Brevo account is named "Urri Travels". If it now speaks for the whole
group, update the company name in Brevo's account settings.

### 2.2 Create the list

Brevo → **Contacts → Lists → Add a list** → name it `Website subscribers`.
Note its **ID** (the number shown next to the list).

### 2.3 Create an API key

Brevo → your name (top right) → **SMTP & API → API Keys → Generate a new API
key** → name it `Urri Group website` → copy it (starts with `xkeysib-`).

### 2.4 Put them on the server

In `public_html/config/config.php`:

```php
define('BREVO_API_KEY', 'xkeysib-...');
define('BREVO_LIST_ID', 12);   // your list's ID from step 2.2
```

### 2.5 Test it

Subscribe from the footer of any page. The address appears in *Website
subscribers* within seconds.

### 2.6 Sending campaigns

Brevo → **Campaigns → Email → Create**, choose the *Website subscribers* list
and your `@urrigroup.com` sender. The free plan sends up to 300 emails/day.
Every campaign gets an unsubscribe link automatically.

---

## Part 3 — Working sales and marketing day to day

- **New enquiry:** you get the notification email, and the deal is already in
  HubSpot. Open *Sales → Deals* (board view), call or email from the contact
  record so it's logged, and drag the deal through the stages.
- **Follow-ups:** create tasks from the deal (*"Call back Tuesday"*). HubSpot
  reminds you.
- **Which business is it for?** The deal name starts with the Urri company
  (from an *Inquire* button) or the business area the visitor chose. Filter
  the board by "Deal name contains Urri Travels" to see one company's
  pipeline.
- **Quotes and invoices:** create them from a deal in HubSpot. What's
  available depends on your HubSpot plan and country (online payments aren't
  offered everywhere).
- **Marketing:** send Brevo campaigns to the subscribers list. Contact-form
  opt-ins are on the same list, and their HubSpot note says *"Marketing
  emails: Opted in"*.

---

## Part 4 — Checking and fixing sync problems

In **phpMyAdmin** (SQL tab):

```sql
-- Enquiries not yet in HubSpot, with the reason
SELECT id, created_at, name, email, crm_attempts, crm_error
  FROM contact_submissions WHERE crm_synced_at IS NULL;

-- Signups not yet in Brevo
SELECT id, created_at, email, brevo_attempts, brevo_error
  FROM newsletter_signups WHERE brevo_synced_at IS NULL;
```

The retry job tries each item up to 20 times. After fixing the cause (e.g. a
wrong token), let it try again:

```sql
UPDATE contact_submissions SET crm_attempts = 0  WHERE crm_synced_at  IS NULL;
UPDATE newsletter_signups  SET brevo_attempts = 0 WHERE brevo_synced_at IS NULL;
```

Common errors:

| `crm_error` / `brevo_error` says | Fix |
|---|---|
| `HTTP 401` | Token or API key wrong or revoked: create a new one (1.2 / 2.3) |
| `HTTP 403` … scope | Add the named scope to the private app (1.2) |
| `HTTP 400` … list | `BREVO_LIST_ID` doesn't exist (2.2) |
| `cURL extension is not enabled` | Ask your host to enable PHP cURL |

---

## Part 5 — ERP (stock, accounting, HR & payroll)

HubSpot is a CRM: it runs your sales pipeline, quotes and invoices. It does
**not** do inventory, bookkeeping, payroll or HR, which you said you need in
the next six months. That needs an ERP, and the choice is a business
decision.

**Recommendation: Odoo.** One system covers Inventory, Accounting,
Invoicing, Expenses, Employees and Payroll, which is all four of your needs.
It runs either hosted by Odoo (no server to manage) or on your own server.
Alternatives worth comparing: **ERPNext** (open source, self-hosted) and
**Zoho** (Books + Inventory; check whether its payroll covers Bangladesh).

Before committing:

1. Ask an implementation partner in Bangladesh to show **Bangladesh VAT** and
   **payroll** (salary structure, tax) set up in the product you're
   considering. That's where generic ERPs usually need work.
2. Decide whether each Urri company is a separate company in the ERP (most
   ERPs support multi-company).
3. Plan the hand-off: when a HubSpot deal is **Won**, create the customer and
   sales order in the ERP. Most ERPs have a HubSpot connector, or it can be
   built the same way the website talks to HubSpot.

Once you've chosen, the ERP can be connected to HubSpot and this website as
the next step.

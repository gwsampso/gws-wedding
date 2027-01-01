# Rachel & Glenn wedding website

The wedding site for Saturday 20 February 2027 at Jackalope, Mornington Peninsula, live at **https://gwsampso.github.io/gws-wedding/**. There is no build step and nothing to install.

The main site is the green version Rachel chose: `index.html` at the top of the repository. The earlier black and brass site is kept at `classic/`, alongside the other versions listed under [Other versions](#other-versions).

## What is on the page

Styled after Rachel's invitation sample (a monogram pressed into green felt) and the Salt Flower mood board. After the green opening screen, the panels alternate between paper white and deep forest. Five full-screen panels snap one at a time as you scroll, with no photos:

| Panel | Section id | Look and contents |
|---|---|---|
| Welcome | `#welcome` | Rachel's R & G pressed into green felt; names, "invite you to celebrate their marriage", date, venue |
| The Invitation | `#invitation` | Cream card: a short letter from Rachel and Glenn |
| The Day | `#the-day` | Deep forest: run sheet (one line per time) and dress code (semi-formal) |
| The Place | `#the-place` | Cream card: Jackalope, "on a terrace overlooking the vines", address, Maps link |
| RSVP | `#rsvp` | Deep forest: reply form |

The Menu button (top right) opens a full-screen overlay for jumping between panels. On desktop there are also small dots down the right-hand side. On panels 2 to 5 a small pressed R & G sits in the top-left corner and links back to the start.

## Files

| Path | What it is |
|---|---|
| `index.html` | The whole page: layout, styling, wording and script |
| `img/hero-portrait.webp`, `img/hero-landscape.webp` | The opening panel's background: Rachel's R & G on felt, upright for phones and wide for computers. The text starts just below the monogram on any screen shape. If a replacement image moves the monogram, adjust the `padding-top` sums beside `.hero` in the `<style>` block |
| `img/mark-cream.webp`, `img/mark-forest.webp` | The corner R & G, recoloured for the cream panels and for the forest panels and menu |
| `fonts/` | Playfair Display (headings) and Work Sans (body), stored here so the page doesn't depend on Google Fonts. Both are under the SIL Open Font License (licence files alongside) |
| `icons/` | Tab icon (`favicon.ico`, `favicon-32.png`), home-screen icon (`apple-touch-icon.png`, `icon-192.png`, `icon-512.png`) and the link preview picture (`share.jpg`) |
| `site.webmanifest` | Name, colour and icons used when the site is added to a phone's home screen |
| `shared/invite.js` | The RSVP form, the reply-by date and personal links, shared with D and E |
| `green/index.html` | Sends old `/green/` links, including personal ones, on to the main address |

## Link preview and icons

When the link is shared in Messages, WhatsApp, Facebook and similar apps, they show a preview card with the R & G on felt (`icons/share.jpg`), the title "Rachel & Glenn" and a line about the day. These come from the `og:` tags near the top of `index.html`; the image address there must be the full web address.

Apps keep a copy of a preview they have already shown. A link sent before these tags existed may keep its old blue look in that conversation; sending it again in a new conversation, or adding `?v=2` to the end, gets a fresh preview.

## Editing

- **Words:** plain text inside `index.html`. Each panel is marked with a comment such as `<!-- 3. The day -->`. The invitation letter is the paragraph with `class="letter"`; the run sheet is the block starting `<dl class="sheet"`.
- **Colours:** the five named colours at the top of the `<style>` block under `:root`: `--felt`, `--forest`, `--moss`, `--pear` (only used for small accents on the forest panels) and `--cream`.
- **Reply-by date:** `rsvpBy` in `shared/invite.js`. It also changes D and E.

## RSVP and personal links

The form is built by `shared/invite.js`. Make a personal link for each household at **`/gws-wedding/links/`** (see [Personal links](#personal-links)); opened from one, the site greets the guest with "Dear ..." and fills in their names. A plain link without `?to=` still works. Every reply is emailed to the RSVP inbox, marked `Version: Green`.

Every reply is checked against the guest list:

- **How replies are sent:** by email through Web3Forms, or FormSubmit if that fails (each email ends with which one sent it). If both are down, the form offers the guest's reply as a ready-written text message, or to copy, so they can send it to Rachel or Glenn themselves.
- **Name rules:** each guest needs a first name and a surname of at least two letters ("Tim" or "Tim M" gets a friendly prompt to add a surname). A guest who goes by their surname alone is the exception: put the surname under "Other First" in the guest list as well, and add their code to `GOES_BY_SURNAME` in `shared/invite.js`. Their link then greets them, and fills in the form, with just that name. Dietary requirements are optional.
- **Coming or not:** each guest has "Joyfully accepts" or "Regretfully declines" ("Accepts" / "Declines" on phones) as quiet ✓ and ✕ choices, starting on accepts, so someone who can't come just taps declines. Dietary requirements are greyed out for anyone declining. The reply email has each guest's answer, and the subject line ends "(can't come)" or "(some can't come)" when anyone declines. The thank-you message changes to match.
- **On the list?** If a name isn't on the guest list, the guest is asked to check the spelling and can then tap **Send anyway**. Matching ignores capitals, accents, spaces and punctuation, accepts either first name and either surname from the list, and skips middle names, so "rachel o’dwyer", "Rachel Anne O'Dwyer" and "Melissa van der ploeg" all match.
- **What the email says:** **Guest list check** ("All on the guest list", or "CHECK: not on the guest list: ..."), and **Invitation check** ("Replied as invited", what changed from the personal link, or "Replied without a personal link").

### Updating the guest list

The guest list lives in the Wedding project as `people list.csv` (one household per row, up to two people, each with First, Other First, Surname, Alt surname). It is **never committed**: `.gitignore` excludes CSV files, because the repository is public. After changing it, run:

```
python3 tools/build_guest_keys.py "people list.csv"
```

This writes `shared/guest-keys.js`, which holds only a short scrambled code (SHA-256) for each way each guest's name could be written, never the names. Commit that file. The scrambling stops anyone reading the guest list from the page source; it would not stop a determined person guessing names one by one.

## Putting it online

GitHub Pages serves the repository's `main` branch. Any change merged into `main` goes live within a minute or two. The page asks search engines not to index it, so it will only be found by people you send the link to.

## Printed invitation (`invite/`)

A two-sided 5 × 7 inch card for posting, in the same green felt as the website's opening panel.

- **Front:** the R & G pressed into the felt, names, date and venue, with "Details & RSVP overleaf" at the bottom.
- **Back:** plain felt with "More details & RSVP", a QR code that opens the website, and the web address for anyone who can't scan.
- **Size:** 127 × 178 mm (5 × 7 inch), trimmed from a 133 × 184 mm file that includes 3 mm bleed on every side.

There are three versions to choose from:

| File | Version |
|---|---|
| `invite/rachel-glenn-invitation-5x7.pdf` | Original |
| `invite/rachel-glenn-invitation-5x7-deeper-press.pdf` | The R & G pressed in a little deeper |
| `invite/rachel-glenn-invitation-5x7-deeper-press-border.pdf` | Deeper press, plus a fine dashed border on both sides, 5 mm in from the edge |

- **Printing:** each PDF has two pages: page 1 is the front, page 2 the back. Print double-sided. The PDFs contain no shadows or transparency, because Officeworks' preview turned an earlier version's text shadows into dark boxes.
- **Source:** `invite/index.html`. Open it in a browser and choose a version at the top (`?version=original`, `deep` or `border`); a dashed line marks the safe area for text. To make a new PDF after changing the wording: Print, Save as PDF, margins None, background graphics on.
- **Backgrounds:** `invite/front-5x7.jpg`, `invite/front-5x7-deep.jpg` and `invite/back-5x7.jpg`, made at 300 dpi by `python3 invite/build_backgrounds.py`. The felt comes from the phone artwork, joined with soft blends so no seams show. On the front, Rachel's transparent R & G (`invite/src/monogram-transparent.webp`) is pressed into that same felt. How deep it's pressed is set by `DEPTHS` in that script.
- **QR code:** `invite/qr.svg`, pointing at `https://gwsampso.github.io/gws-wedding/`.
- **Menus:** an earlier tall DL version (99 × 210 mm) was too narrow for an invitation but suits menus with guests' names. It's in the git history.

## Personalised version (`for/`)

At `/gws-wedding/for/?to=...`. The main site, opened from a personal link, with the RSVP names filled in. Only the first panel differs: it greets the guests ("Dear Gemma & Dale", in the small capitals a size up from the rest), the R & G sits a little higher, the invitation line and date are a touch smaller, and there's a clear gap between the location line and Scroll. (It used to open on an envelope, then tried other layouts; they're in the history if ever wanted again.)

- **One file:** `for/index.html`, a copy of the main page. Copy any wording changes across from `index.html` by hand.
- **Links:** the personal link maker has a Personalised column. The ready-made links for all 27 households are kept privately in the Wedding project (`claude/personal-links.md`), not in this repository, because each link carries the guests' names.
- **Without a personal link** the greeting reads "Together with their families", as on the main site.

## Other versions

None of these are linked from the main site.

| Link | What it is |
|---|---|
| `/gws-wedding/for/?to=...` | The personalised version: the site with a first panel addressed to the guests (see above) |
| `/gws-wedding/classic/` | The original black and brass site with Jackalope's photos (see [The classic version](#the-classic-version-classic)) |
| `/gws-wedding/a/`, `/b/`, `/c/` | Three alternative looks for the classic site |
| `/gws-wedding/d/`, `/e/` | Our story and The card, with personal links |
| `/gws-wedding/quest/` | The 8-bit invitation |
| `/gws-wedding/links/` | The personal link maker |

## The classic version (`classic/`)

The original single-page site, now at `/gws-wedding/classic/`. Everything lives in `classic/index.html`, and versions A, B and C are built from it.

### What is on the page

Five full-screen panels that snap one at a time as you scroll:

| Panel | Section id | Contents |
|---|---|---|
| Welcome | `#welcome` | Names, "invite you to celebrate their marriage", date, venue |
| The Invitation | `#invitation` | A short letter from Rachel and Glenn asking guests to join them |
| The Day | `#the-day` | Run sheet from arrival to 11pm |
| The Place | `#the-place` | About Jackalope, address, Maps link |
| RSVP | `#rsvp` | Reply form |


The Menu button (top right) opens a full-screen overlay for jumping between panels. On desktop there are also small dots down the right-hand side.

### Settings you are likely to change

Search `classic/index.html` for `const CONFIG`, near the bottom of the file:

```js
const CONFIG = {
  notifyEmail: "4ac5529b5dc45779b253178f1421c56a",
  rsvpBy: "Friday 15 January 2027",
  guests: [
    "Mark Sampson",
    "Cheryl Sampson",
    "Gemma Sampson",
    "Casey Sampson",
  ]
};
```

- `notifyEmail`: where RSVP notifications are sent. This is FormSubmit's alias for the inbox, so the real email address isn't in the page. (Versions D and E read the same alias from `shared/invite.js`.)
- `rsvpBy`: the reply-by date shown above the form.
- `guests`: the invited guest list (see below).
#### Guest list

- One guest per line, in quotes, followed by a comma.
- Add nicknames or alternate surnames on the same line, separated by `|`:
  `"Katherine Smith|Kate Smith|Katie Smith",`
- Matching ignores capitals, spaces, hyphens, apostrophes and accents, so `O'Dwyer`, `ODwyer` and `o dwyer` all match.
- If the list is empty, every name is accepted.
Note: the list is readable by anyone who views the page source.

### How the RSVP form works

Fields: first and last name plus dietary requirements for guest one, and the same again for an optional guest two.

When a guest sends a reply:

1. Guest one needs a first and last name. Guest two is optional, but needs both names if any part is filled in.
2. Each name is checked against the guest list.
3. If a name is not found, the guest is asked to check the spelling. Pressing the button again ("Send anyway") sends it regardless, so nobody is locked out.
4. An email goes to `notifyEmail` with both names, both dietaries, the time received, and whether the names matched. Unmatched replies have "(name not on list)" in the subject line.
5. The guest sees a thank-you message. If sending fails, they are told it did not send and asked to try again.
#### Email setup (one-off)

Emails are sent through FormSubmit (formsubmit.co), a free form-to-email service. No account is needed.

1. Put the site online.
2. Submit one test RSVP yourself.
3. FormSubmit emails you an activation link. Click it.
4. From then on every RSVP arrives in your inbox.
Check the spam folder if the activation email does not appear. The site already uses FormSubmit's random alias in place of the email address, so the address stays out of the page source.

The form has no accept or decline option and replies are not stored anywhere other than your inbox.

### Photos

The three photos are Jackalope's own images, used with their permission, and load directly from jackalopehotels.com.

| Panel | Image |
|---|---|
| Welcome | `2025/01/20230309-Lisa-Nick_0154.jpg` |
| The Day | `2023/12/Jackalope_Wedding_Jackyak.png` |
| The Place | `2026/03/Frame-452-2-scaled.jpg` |

The Invitation panel has no photo on purpose: it is a dark card with a thin brass frame, so the words carry it.

To swap one, search for `<img src=` and change the address. If a photo fails to load, the panel falls back to a dark brass-tinted background, so the page never looks broken.

For reliability, download the photos into an `images` folder beside `classic/index.html` and point each `src` there (for example `src="images/hero.jpg"`). That way the site keeps working if Jackalope renames or moves its files.

### Editing the words

All wording is plain text inside `classic/index.html`. Each panel is marked with a comment such as `<!-- 3. The day -->`. The invitation letter is the paragraph with `class="letter"`. The run sheet times are in the block starting `<dl class="sheet"`.

### Colours and fonts

Defined once at the top of the `<style>` block under `:root`:

- `--ink` and `--char`: the two blacks
- `--ivory`: main text
- `--mute`: secondary text
- `--brass`: accent
Fonts are Cormorant Garamond (headings) and Jost (body), loaded from Google Fonts.

### Before sending the link to guests

- [ ] Open the hosted link on a phone and a laptop and check all three photos
- [ ] Send a test RSVP and click the FormSubmit activation link
- [ ] Complete the guest list, including nicknames and married names
- [ ] Confirm the 4.15pm arrival time and the RSVP date
- [ ] Read the invitation letter together and make it sound like you both

## Versions A, B and C (`a/`, `b/`, `c/`)

Three alternative looks for the classic site, each with identical wording, run sheet, guest list and RSVP form:

| Link | Look |
|---|---|
| `/gws-wedding/a/` | **Daylight:** pale stone, ink type, vine green, photos framed like prints (Bodoni Moda and Hanken Grotesk) |
| `/gws-wedding/b/` | **Cinema:** pure black and white, every panel a full-bleed photo, one clean sans (Outfit) |
| `/gws-wedding/c/` | **Lights:** no photos, a slow field of amber bulbs (Marcellus and Mulish) |

They are built from `classic/index.html`, so **don't edit `a/`, `b/` or `c/` by hand**. Change the words in `classic/index.html`, then run:

```
python3 variants/build.py
```

and commit the result. Each version's look lives in `variants/a.css`, `variants/b.css` and `variants/c.css` (plus `variants/c.js` for the bulbs). Replies from any version go to the same inbox.

## Version D: Our story (`d/`) and Version E: The card (`e/`)

Two different takes on the invitation, both in the classic site's black and brass:

- **D, Our story** (`/gws-wedding/d/`): the ten years in twelve chapters with your own photos (the Dirty Swan to the proposal), ending with "And now: we're getting married", then the day, the place and the RSVP. Chapter words are in `CHAPTERS` near the bottom of `d/index.html`, and the photos are in `d/photos/`.
- **E, The card** (`/gws-wedding/e/`): one screen, like the real thing. A black envelope with a brass seal and the guest's name opens into an ivory card. Tap "The details" to turn it over, and "Reply" for the RSVP.

### Personal links

The main site, D and E greet each guest by name and fill in their RSVP when opened from a personal link (`…/gws-wedding/?to=…`). Make the links at **`/gws-wedding/links/`**: paste one household per line (`Mark Sampson, Cheryl Sampson`), optionally followed by `| Greeting`. It gives you a link and a ready-to-send message for each household, plus a CSV of them all.

A plain link without `?to=` still works and greets "Our family & friends". Replies arrive in the RSVP inbox with **Invitation** (who the link was for), **Invitation check**, which flags any name left off the reply or changed, and **Guest list check** (see [RSVP and personal links](#rsvp-and-personal-links)).

The shared code for the links and the form is `shared/invite.js`.

## The 8-bit invitation (`quest/`)

Live at `https://gwsampso.github.io/gws-wedding/quest/`. It's Glenn's take on the invitation: a bonus level for *The 10 Year Path* ([Part I](https://gwsampso.github.io/rachel_quest/)), with the same CRT screen, fonts, beeps and avatars. It's one page, `quest/index.html`, with no build step.

**Sending it:** it takes the same personal links as the main site, so `quest/?to=...` (the link maker has an "8-bit quest" column) knows who's playing: the title screen reads "A quest for Tim & Chris", their names are filled in, a couple joins as players 5 and 6, and Send your RSVP opens their own pre-filled form. A plain `quest/` link still works and asks for a name.

**Link preview:** in iMessage, WhatsApp and Google Messages the link shows an 8-bit card, "A wild INVITATION appeared!" (`quest/share.jpg`), with a pixel heart icon (`quest/apple-touch-icon.png`, `quest/favicon-32.png`).

How it plays:

1. Boot screen, then a title screen: *The 10 Year Path, Part II: The Wedding*.
2. "Previously on…": the ten years from the Dirty Swan to "she said yes", plus a pixelated proposal photo taken from Part I.
3. The Final Level: A) join the party or B) get a puppy (game over).
4. The player types their name (or it's already there from their link) and gets their own pixel avatar. The pixel people are DiceBear's pixel-art avatars (code MIT, art CC0), drawn in the browser by `quest/avatars.js`, so they always load and the name never leaves the device.
5. Boss transition: "A wild INVITATION appeared!" with ACCEPT or RUN (you can't run).
6. Level up: the player joins the party and gets a Golden Ticket.
7. Quest log: date, place and the day as objectives, with buttons to RSVP, save the date (`quest/wedding.ics`, with a reminder the day before) and open Maps.

Extras: achievements pop up along the way (choosing the puppy, trying to run three times, saving the date, finishing), and there's a cheat code: ↑↑↓↓←→←→BA on a keyboard, or tap the heart in the top bar five times.

The fonts (Press Start 2P and VT323, SIL Open Font License) are kept in `quest/fonts/`, so nothing loads from Google.

Wording, times and links are in the `WEDDING` and `RECAP` blocks at the top of the `<script>`. The page has no fast strobing (Part I's boss flash is replaced with a checkerboard wipe), and it turns off animation for anyone whose device asks for reduced motion.
/* =====================================================================
   Shared by d/ (Our story), e/ (The card) and links/ (the link maker).

   Personal links: the guest's names travel inside the link itself
   (?to=...).
   Guest list: every reply is checked against shared/guest-keys.js, which
   holds only scrambled codes of the invited names (built by
   tools/build_guest_keys.py), never the names themselves.
   RSVP: one form, emailed through Web3Forms, then FormSubmit if that
   fails, then offered to the guest as a ready-written text message.
   ===================================================================== */
window.Invite = (() => {
  const CONFIG = {
    // Web3Forms access key: public by design, it can only send replies to the RSVP inbox.
    web3Key: "bd07bcfe-b44f-4420-9ea3-3a5a6a3524a7",
    // FormSubmit alias for the same inbox, used if Web3Forms fails (keeps the real address off the site).
    formId: "4ac5529b5dc45779b253178f1421c56a",
    rsvpBy: "Friday 15 January 2027",
    maxGuests: 8,
  };

  /* ---------- personal links ---------- */
  const toB64 = str => {
    let bin = "";
    new TextEncoder().encode(str).forEach(b => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  };
  const fromB64 = s => {
    s = s.replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    return new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0)));
  };
  const tidy = s => String(s || "").trim().replace(/\s+/g, " ");
  // For comparing names only: ignores capitals, accents, spaces and punctuation, so "Rachel O'Dwyer",
  // "rachel o’dwyer" and "Rachel ODwyer" all match, as do "Mel van der Pleog" and "Mel Van-der-Pleog".
  const nameKey = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");

  // Guests who go by their surname alone: a scrambled code of the full name, so no name is in this file.
  // Their links greet them, and fill in the form, with just the surname, including links already sent.
  const GOES_BY_SURNAME = ["437e836b"];
  const scramble = s => {
    let h = 2166136261;
    for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return (h >>> 0).toString(16).padStart(8, "0");
  };
  const knownAs = name => GOES_BY_SURNAME.includes(scramble(nameKey(name))) ? name.split(" ").pop() : name;
  // The same person: names match, or one is just the other's surname (for a guest who goes by it).
  const samePerson = (a, b) => {
    const last = n => nameKey(n.split(" ").pop());
    return nameKey(a) === nameKey(b) || ((!a.includes(" ") || !b.includes(" ")) && last(a) === last(b));
  };

  /* ---------- guest list ---------- */
  const sha = async text => {
    const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
    return [...bytes].map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 16);
  };
  // true if the name is on the guest list, false if not, null if the check can't run in this browser.
  // Tries each way of splitting the name into first name(s) and surname(s), skipping any middle
  // names, so "Rachel Anne O'Dwyer" and "Mel van der Ploeg" both match.
  async function onGuestList(name) {
    const list = window.GUEST_KEYS;
    if (!list || !window.crypto || !crypto.subtle) return null;
    const parts = tidy(name).split(" ").map(nameKey).filter(Boolean);
    if (parts.length === 1) return list.codes.includes(await sha(list.salt + parts[0]));   // goes by one name
    for (let j = 1; j < parts.length; j++)
      for (let k = j; k < parts.length; k++)
        if (list.codes.includes(await sha(list.salt + parts.slice(0, j).join("") + parts.slice(k).join("")))) return true;
    return false;
  }

  function greetingFor(names) {
    const firsts = names.map(n => tidy(n).split(" ")[0]).filter(Boolean);
    if (firsts.length < 2) return firsts[0] || "";
    return firsts.slice(0, -1).join(", ") + " & " + firsts[firsts.length - 1];
  }

  function encodeGuest(names, greeting) {
    names = names.map(tidy).filter(Boolean).slice(0, CONFIG.maxGuests);
    const payload = { n: names };
    greeting = tidy(greeting);
    if (greeting && greeting !== greetingFor(names)) payload.g = greeting;
    return toB64(JSON.stringify(payload));
  }

  // Returns { names, greeting } from ?to=..., or null for a plain link.
  function readGuest() {
    const token = new URLSearchParams(location.search).get("to");
    if (!token) return null;
    try {
      const data = JSON.parse(fromB64(token));
      const names = (Array.isArray(data.n) ? data.n : []).map(tidy).filter(Boolean).slice(0, CONFIG.maxGuests).map(knownAs);
      if (!names.length) return null;
      return { names, greeting: tidy(data.g).slice(0, 80) || greetingFor(names) };
    } catch {
      return null;
    }
  }

  /* ---------- RSVP form ---------- */
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Builds the form inside `el`. Pages style the .rsvp-* classes themselves.
  function mountRSVP(el, { version, guest }) {
    const invited = guest ? guest.names : null;
    const rows = invited || ["", ""];
    el.innerHTML = `
      <form class="rsvp-form" novalidate>
        ${rows.map((name, i) => `
          <fieldset class="rsvp-guest">
            <legend>${invited ? "Guest" : i === 0 ? "Guest one" : "Guest two (if replying for two)"}</legend>
            <div class="rsvp-top">
              <span class="rsvp-label" aria-hidden="true">${invited ? "Guest" : i === 0 ? "Guest one" : "Guest two <span>if replying for two</span>"}</span>
              <div class="rsvp-going" role="radiogroup" aria-label="Attending">
                <label><input type="radio" name="rs-g${i}" value="yes" checked><span><span class="rsvp-long">Joyfully </span>accepts</span></label>
                <label><input type="radio" name="rs-g${i}" value="no"><span><span class="rsvp-long">Regretfully </span>declines</span></label>
              </div>
            </div>
            <div class="rsvp-field"><label for="rs-n${i}">Name</label>
              <input id="rs-n${i}" class="rsvp-name" type="text" value="${esc(name)}" placeholder="First and last name" autocomplete="${i === 0 ? "name" : "off"}" autocapitalize="words"></div>
            <div class="rsvp-field"><label for="rs-d${i}">Dietary requirements</label>
              <input id="rs-d${i}" class="rsvp-diet" type="text" autocomplete="off" placeholder="e.g. vegetarian"></div>
          </fieldset>`).join("")}
        <input class="rsvp-hp" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">
        <div class="rsvp-actions">
          <button class="rsvp-send" type="submit">Send reply</button>
          <p class="rsvp-status" role="status" aria-live="polite"></p>
        </div>
        <p class="rsvp-backup" hidden><a>Text us your reply</a><button type="button">Copy it</button></p>
      </form>
      <div class="rsvp-thanks" hidden><p tabindex="-1"></p>
        <p class="rsvp-small">Need to change something? Just let Rachel or Glenn know.</p></div>`;

    const form = el.querySelector("form"), status = el.querySelector(".rsvp-status"), send = el.querySelector(".rsvp-send");
    const say = (msg, bad) => { status.textContent = msg; status.classList.toggle("bad", !!bad); };
    // Backup for when the email service is down: the reply as a ready-written text, for the guest to send
    // to Rachel or Glenn from their own phone (no number is on the site).
    const backup = el.querySelector(".rsvp-backup"), textLink = backup.querySelector("a"), copyBtn = backup.querySelector("button");
    backup.style.cssText = "margin:0;gap:1.6rem;flex-wrap:wrap;align-items:center";
    [textLink, copyBtn].forEach(b => { b.style.cssText = "font:inherit;color:inherit;background:none;border:0;padding:.35rem 0;cursor:pointer;text-decoration:underline;text-underline-offset:.3em"; });
    const showBackup = on => { backup.hidden = !on; backup.style.display = on ? "flex" : "none"; };
    showBackup(false);
    let replyText = "";
    copyBtn.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(replyText); copyBtn.textContent = "Copied"; }
      catch { window.prompt("Copy your reply:", replyText); }
    });
    // Sends the reply through Web3Forms, or FormSubmit if that fails. Each gets 12 seconds. If the first
    // is only slow, the same reply could arrive from both, which is better than losing it.
    async function sendVia(url, body) {
      const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 12000);
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(body),
          signal: ctl.signal,
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || String(data.success) !== "true") throw new Error(data.message || "Send failed");
      } finally {
        clearTimeout(timer);
      }
    }
    async function post(payload) {
      const { _subject, _template, _captcha, ...fields } = payload;
      try {
        await sendVia("https://api.web3forms.com/submit",
          { access_key: CONFIG.web3Key, subject: _subject, from_name: "Wedding RSVP", ...fields, "Sent through": "Web3Forms" });
      } catch {
        await sendVia("https://formsubmit.co/ajax/" + CONFIG.formId, { ...payload, "Sent through": "FormSubmit (backup)" });
      }
    }
    let confirmed = "";   // names the guest chose to send even though they aren't on the list
    form.addEventListener("input", () => {
      form.querySelectorAll("[aria-invalid]").forEach(i => i.removeAttribute("aria-invalid"));
      say(""); showBackup(false); confirmed = ""; send.textContent = "Send reply";
      // Dietary requirements only matter for someone who's coming.
      form.querySelectorAll(".rsvp-guest").forEach(fs => {
        const no = fs.querySelector('.rsvp-going input[value="no"]').checked;
        fs.classList.toggle("declined", no);
        fs.querySelector(".rsvp-diet").disabled = no;
      });
    });

    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (form.querySelector(".rsvp-hp").value) return;
      const people = [...form.querySelectorAll(".rsvp-guest")].map(fs => ({
        name: tidy(fs.querySelector(".rsvp-name").value),
        diet: tidy(fs.querySelector(".rsvp-diet").value),
        input: fs.querySelector(".rsvp-name"),
        going: (fs.querySelector(".rsvp-going input:checked") || {}).value || "",
        choice: fs.querySelector(".rsvp-going"),
      }));
      const coming = people.filter(p => p.name);
      if (!coming.length) {
        people[0].input.setAttribute("aria-invalid", "true"); people[0].input.focus();
        return say("Please enter at least one name.", true);
      }
      // Every name needs a surname of at least two letters, so "Tim" or "Tim M" can be told apart,
      // except a guest who goes by one name.
      for (const p of coming) {
        if (!p.name.includes(" ") && ((invited || []).some(n => nameKey(n) === nameKey(p.name)) || await onGuestList(p.name))) continue;
        const parts = p.name.split(" ").filter(w => nameKey(w));
        const first = parts[0] ? parts[0].charAt(0).toUpperCase() + parts[0].slice(1) : "";
        let msg = "";
        if (parts.length < 2) msg = `Thanks${first ? " " + first : ""}! We have a few guests with the same first name, so please add your surname too.`;
        else if (nameKey(parts[parts.length - 1]).length < 2) msg = `Thanks${first ? " " + first : ""}! Please write your surname in full, so we know it's you.`;
        if (msg) {
          p.input.setAttribute("aria-invalid", "true"); p.input.focus();
          return say(msg, true);
        }
      }

      // Everyone named says whether they can come.
      const undecided = coming.find(p => !p.going);
      if (undecided) {
        undecided.choice.setAttribute("aria-invalid", "true");
        undecided.choice.querySelector("input").focus();
        const first = undecided.name.split(" ")[0];
        return say(`Please let us know if ${first} can make it.`, true);
      }

      const names = coming.map(p => p.name);
      const attending = coming.filter(p => p.going === "yes"), declining = coming.filter(p => p.going === "no");

      // Guest list: ask the guest to check a name we can't find, but let them send anyway.
      const found = await Promise.all(coming.map(p => onGuestList(p.name)));
      const missing = coming.filter((p, i) => found[i] === false);
      const tried = names.map(nameKey).join("|");
      if (missing.length && confirmed !== tried) {
        confirmed = tried;
        missing.forEach(p => p.input.setAttribute("aria-invalid", "true"));
        missing[0].input.focus();
        send.textContent = "Send anyway";
        return say(`We couldn't find ${missing.map(p => p.name).join(" or ")} on our guest list. Check the spelling, or send anyway.`, true);
      }

      const payload = {
        _subject: "Wedding RSVP: " + names.join(" and ") + (attending.length ? declining.length ? " (some can't come)" : "" : " (can't come)"),
        _template: "table",
        _captcha: "false",
      };
      coming.forEach((p, i) => {
        payload[`Guest ${i + 1}`] = p.name;
        payload[`Guest ${i + 1} attending`] = p.going === "yes" ? "Yes, joyfully accepts" : "No, regretfully declines";
        payload[`Guest ${i + 1} dietaries`] = p.going === "yes" ? p.diet || "None" : "Not coming";
      });
      payload["Guest list check"] = found.includes(null) ? "Couldn't check in this browser"
        : missing.length ? "CHECK: not on the guest list: " + missing.map(p => p.name).join(", ")
        : (coming.length > 1 ? "All on the guest list" : "On the guest list");
      if (invited) {
        const dropped = invited.filter(n => !names.some(m => samePerson(n, m)));
        const added = names.filter(n => !invited.some(m => samePerson(n, m)));
        payload["Invitation"] = invited.join(", ");
        payload["Invitation check"] = !dropped.length && !added.length ? "Replied as invited"
          : "CHECK: " + [dropped.length && "left off the reply: " + dropped.join(", "), added.length && "name changed or added: " + added.join(", ")].filter(Boolean).join("; ");
      } else {
        payload["Invitation check"] = "Replied without a personal link";
      }
      payload["Version"] = version;
      payload["Received"] = new Date().toLocaleString("en-AU", { timeZone: "Australia/Melbourne", dateStyle: "full", timeStyle: "short" });

      send.disabled = true; showBackup(false); say("Sending your reply…");
      try {
        await post(payload);
        form.hidden = true;
        const thanks = el.querySelector(".rsvp-thanks");
        thanks.querySelector("p").textContent = "Thank you, " + greetingFor(names) + ". " + (
          !attending.length ? "We're sorry you can't be there, and we'll be thinking of you on the day."
          : declining.length ? "We have your reply, and can't wait to celebrate with " + greetingFor(attending.map(p => p.name)) + "."
          : "We have your reply and can't wait to celebrate with you.");
        thanks.hidden = false;
        thanks.querySelector("p").focus();
      } catch {
        send.disabled = false;
        send.textContent = "Try again";
        replyText = "RSVP for Rachel & Glenn's wedding\n" + coming.map(p =>
          p.name + ": " + (p.going === "yes" ? "accepts" + (p.diet ? ", dietary: " + p.diet : "") : "can't make it")).join("\n");
        textLink.href = "sms:?&body=" + encodeURIComponent(replyText);
        copyBtn.textContent = "Copy it";
        showBackup(true);
        say("Sorry, our RSVP service isn't responding. Your reply is ready to text to Rachel or Glenn instead.", true);
        backup.scrollIntoView({ block: "nearest" });   // small phones: it can start below the screen
      }
    });
  }

  return { CONFIG, readGuest, encodeGuest, greetingFor, mountRSVP };
})();

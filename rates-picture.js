/* Aliya Jewels - shows the daily rates picture posted by the owner.
   Reads rates/latest.json (written by the Telegram bot) and shows rates/today.<ext>.
   If the picture is missing or older than STALE_AFTER_HOURS it shows a WhatsApp message instead. */
(function () {
  const LATEST_URL = "rates/latest.json";
  const STALE_AFTER_HOURS = 36;
  const REFRESH_MS = 15 * 60 * 1000;

  const box = document.getElementById("ratesPicture");
  if (!box) return;

  // The old automatic figures are gone, so Aliya AI must not quote any.
  window.currentRatesSummary = function () {
    return "No numeric rates are available to you. Today's rates are shown as a picture on the Live Gold Prices section of the website; tell the customer to check it or WhatsApp +971 50 282 5414 for today's rate. Never state or estimate a gold price.";
  };

  const WA = "https://wa.me/971502825414?text=" + encodeURIComponent("Hi, what is today's gold rate?");
  const unavailable = (why) => {
    box.innerHTML =
      `<p style="text-align:center;margin:0;">${why} <a href="${WA}" target="_blank" rel="noopener" style="color:var(--gold);font-weight:600;">WhatsApp us for today's rate →</a></p>`;
  };

  async function load() {
    try {
      const res = await fetch(LATEST_URL + "?t=" + Date.now(), { cache: "no-store" });
      if (!res.ok) throw new Error("no file");
      const d = await res.json();
      const t = new Date(d.updatedAt);
      if (!d.image || !/^rates\/today\.(jpg|png|webp)$/.test(d.image) || isNaN(t)) throw new Error("bad file");
      const ageH = (Date.now() - t.getTime()) / 36e5;
      if (ageH > STALE_AFTER_HOURS) return unavailable("Today's rates have not been posted yet.");

      const when = t.toLocaleString("en-GB", { timeZone: "Asia/Dubai", dateStyle: "medium", timeStyle: "short" });
      box.innerHTML = "";
      const a = document.createElement("a");
      a.href = d.image + "?v=" + t.getTime();
      a.target = "_blank"; a.rel = "noopener";
      a.setAttribute("aria-label", "Open today's gold rates picture in full size");
      const img = document.createElement("img");
      img.src = d.image + "?v=" + t.getTime();
      img.alt = "Aliya Jewels gold rates, AED per gram, posted " + when;
      img.style.cssText = "width:100%;max-width:760px;height:auto;margin:0 auto;border-radius:var(--radius-sm);display:block;";
      img.onerror = () => unavailable("Today's rates picture could not be loaded.");
      a.appendChild(img);
      const cap = document.createElement("p");
      cap.style.cssText = "text-align:center;font-size:12.5px;margin-top:14px;";
      cap.textContent = "Rates in AED per gram. Updated " + when + " (UAE time). Final prices are confirmed at our counter.";
      box.appendChild(a); box.appendChild(cap);
    } catch (e) {
      unavailable("Today's rates are not available right now.");
    }
  }

  load();
  setInterval(load, REFRESH_MS);
})();

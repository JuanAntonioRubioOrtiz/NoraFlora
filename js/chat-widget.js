/* Chatbalk Nora's Flora */
(function () {
  // Zet hier de URL van je Cloudflare Worker
  const CHAT_ENDPOINT = "https://nora-chat.michaleviruitenbeek.workers.dev";
  const WELKOM = "Hoi! Ik ben de digitale assistent van Nora's Flora. Vraag me gerust iets over boeketten, aanbiedingen of bestellen.";

  const history = [];
  let bezig = false;

  const root = document.createElement("div");
  root.className = "nf-chat";
  root.innerHTML = `
    <div class="nf-chat__panel" id="nf-chat-panel" hidden>
      <div class="nf-chat__berichten" aria-live="polite"></div>
      <form class="nf-chat__form">
        <label class="nf-chat__label" for="nf-chat-input">Je vraag</label>
        <input class="nf-chat__input" id="nf-chat-input" type="text" maxlength="500" placeholder="Typ je vraag…" autocomplete="off">
        <button class="nf-chat__verstuur" type="submit">Verstuur</button>
      </form>
    </div>
    <button class="nf-chat__balk" type="button" aria-expanded="false" aria-controls="nf-chat-panel">
      <span>Vragen? Chat met Nora's Flora</span>
      <span class="nf-chat__pijl" aria-hidden="true">▲</span>
    </button>`;
  document.body.appendChild(root);

  const panel = root.querySelector(".nf-chat__panel");
  const berichten = root.querySelector(".nf-chat__berichten");
  const form = root.querySelector(".nf-chat__form");
  const input = root.querySelector(".nf-chat__input");
  const verstuur = root.querySelector(".nf-chat__verstuur");
  const balk = root.querySelector(".nf-chat__balk");

  function voegToe(rol, tekst) {
    const el = document.createElement("div");
    el.className = "nf-chat__bericht nf-chat__bericht--" + rol;
    el.textContent = tekst; // textContent: veilig, geen HTML van buitenaf
    berichten.appendChild(el);
    berichten.scrollTop = berichten.scrollHeight;
    return el;
  }

  function zetOpen(open) {
    panel.hidden = !open;
    root.classList.toggle("nf-chat--open", open);
    balk.setAttribute("aria-expanded", String(open));
    if (open) {
      if (!berichten.children.length) voegToe("assistant", WELKOM);
      input.focus();
    }
  }

  balk.addEventListener("click", () => zetOpen(panel.hidden));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) { zetOpen(false); balk.focus(); }
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const tekst = input.value.trim();
    if (!tekst || bezig) return;
    input.value = "";
    voegToe("user", tekst);
    history.push({ role: "user", content: tekst });
    bezig = true;
    verstuur.disabled = true;
    const wacht = voegToe("assistant", "Even denken…");
    wacht.classList.add("nf-chat__bericht--wacht");

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-10) })
      });
      const data = await res.json();
      if (!res.ok || !data.antwoord) throw new Error(data.error || "Geen antwoord");
      wacht.textContent = data.antwoord;
      history.push({ role: "assistant", content: data.antwoord });
    } catch (err) {
      wacht.textContent = "De chat werkt op dit moment niet. Neem contact op via de contactpagina.";
      history.pop(); // onbeantwoorde vraag niet bewaren
    } finally {
      wacht.classList.remove("nf-chat__bericht--wacht");
      bezig = false;
      verstuur.disabled = false;
      input.focus();
    }
  });
})();

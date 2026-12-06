/* ANALITYKA — Google Analytics 4 (G-6X75S4PNEN) ze zgoda na cookies.
   - Bez zgody nic nie jest wysylane do Google (skrypt Google laduje sie dopiero po "Akceptuje").
   - Wybor jest zapamietany (localStorage "top_consent"); mozna go zmienic linkiem
     "Ustawienia cookies" w stopce.
   - Zrodlo wejscia: link z kodu QR na wizytowce ma utm_source=wizytowka. Zapamietujemy go
     na czas wizyty, wiec wejscie liczy sie jako "z wizytowki" takze wtedy, gdy ktos zaakceptuje
     cookies dopiero na kolejnej podstronie.
   - Zdarzenia: klik (kazdy link/przycisk), klik_telefon, klik_email, klik_social,
     otwarcie_projektu, wyslanie_formularza, wejscie_z_wizytowki. */
(() => {
  const ID = "G-6X75S4PNEN";
  const KLUCZ = "top_consent";
  const czytaj = (s, k) => { try { return s.getItem(k); } catch (_) { return null; } };
  const zapisz = (s, k, v) => { try { s.setItem(k, v); } catch (_) { /* tryb prywatny */ } };

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  gtag("consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });

  // Parametry kampanii z adresu wejscia (np. z wizytowki) — tylko na czas tej karty.
  const adres = new URLSearchParams(location.search);
  if (adres.get("utm_source")) {
    const utm = [...adres].filter(([k]) => k.startsWith("utm_")).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join("&");
    zapisz(sessionStorage, "top_utm", utm);
  }

  let uruchomione = false;
  const uruchom = () => {
    if (uruchomione) return;
    uruchomione = true;
    gtag("consent", "update", { analytics_storage: "granted" });
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
    document.head.append(s);
    gtag("js", new Date());
    // Pierwsze odslony po zgodzie w tej wizycie: dolaczamy zapamietane utm, jesli adres ich nie ma.
    const utm = czytaj(sessionStorage, "top_utm");
    let strona = location.href;
    if (utm && !czytaj(sessionStorage, "top_utm_wyslane") && !adres.get("utm_source")) {
      const u = new URL(location.href);
      utm.split("&").forEach(p => { const [k, v] = p.split("="); u.searchParams.set(decodeURIComponent(k), decodeURIComponent(v)); });
      strona = u.href;
    }
    gtag("config", ID, { page_location: strona });
    if (utm && !czytaj(sessionStorage, "top_utm_wyslane")) {
      zapisz(sessionStorage, "top_utm_wyslane", "1");
      if (/utm_source=wizytowka/.test(utm)) gtag("event", "wejscie_z_wizytowki");
    }
  };

  // Bezpieczne wysylanie zdarzen z innych skryptow (bez zgody nic sie nie dzieje).
  window.topSledz = (nazwa, dane = {}) => { if (uruchomione) gtag("event", nazwa, dane); };

  if (czytaj(localStorage, KLUCZ) === "granted") uruchom();

  // ---------- baner ----------
  const pokazBaner = () => {
    if (document.querySelector(".cookie-consent")) return;
    const box = document.createElement("div");
    box.className = "cookie-consent";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Zgoda na pliki cookies");
    box.innerHTML = `<div class="cookie-consent__inner">
      <p class="cookie-consent__copy"><strong>Używamy plików cookies</strong>
      <span>Pomagają nam sprawdzać, jak korzystasz ze strony i skąd do nas trafiasz (np. z wizytówki). Dane zbiera Google Analytics.</span></p>
      <div class="cookie-consent__actions">
        <button type="button" class="cookie-btn cookie-btn--ghost" data-cookie="denied">Tylko niezbędne</button>
        <button type="button" class="cookie-btn" data-cookie="granted">Akceptuję</button>
      </div></div>`;
    box.addEventListener("click", e => {
      const wybor = e.target.closest("[data-cookie]")?.dataset.cookie;
      if (!wybor) return;
      zapisz(localStorage, KLUCZ, wybor);
      box.remove();
      if (wybor === "granted") uruchom();
      else if (uruchomione) location.reload(); // cofniecie zgody: odswiezenie konczy pomiar
    });
    document.body.append(box);
  };

  const start = () => {
    if (!czytaj(localStorage, KLUCZ)) pokazBaner();
    // Link do zmiany decyzji w stopce.
    document.querySelectorAll(".footer__bottom").forEach(stopka => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "cookie-settings";
      b.textContent = "Ustawienia cookies";
      b.addEventListener("click", pokazBaner);
      stopka.append(b);
    });
    // ---------- klikniecia ----------
    document.addEventListener("click", e => {
      const el = e.target.closest("a, button, summary");
      if (!el || el.closest(".cookie-consent") || el.classList.contains("cookie-settings")) return;
      const tekst = (el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 90);
      const href = el.getAttribute("href") || "";
      const sekcja = el.closest("section[id], header, footer, [id]")?.id || el.closest("section, header, footer")?.className.split(" ")[0] || "";
      if (href.startsWith("tel:")) window.topSledz("klik_telefon", { numer: href.slice(4), sekcja });
      else if (href.startsWith("mailto:")) window.topSledz("klik_email", { sekcja });
      else if (/facebook\.com|instagram\.com/.test(href)) window.topSledz("klik_social", { siec: /facebook/.test(href) ? "facebook" : "instagram", sekcja });
      window.topSledz("klik", { tekst, cel: href.replace(/^https?:\/\/(www\.)?topwnetrza\.pl/, "").slice(0, 90), sekcja });
    }, { capture: true, passive: true });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

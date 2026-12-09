/* Questionnaire « Votre projet en 2 minutes » (5 étapes, FR/EN) — Marie-Josée Grimard.
   Les réponses sont envoyées UNE seule fois, à l'envoi final, au /lead du Worker de Marie. Le pixel Meta n'est pas chargé ici :
   il l'est par assets/js/track.js, seulement après le consentement (Loi 25). À l'envoi, si le pixel est actif, l'événement Lead
   porte le même event_id que le /lead (déduplication Pixel + serveur) et les témoins _fbp/_fbc sont transmis. */
(function () {
  "use strict";
  var L = (document.documentElement.lang || "fr").slice(0, 2) === "en" ? "en" : "fr";
  var SCR = document.currentScript;
  var API = ((SCR && SCR.getAttribute("data-api")) || "https://sunset-meta-marie.sweet-frog-ea74.workers.dev").replace(/\/+$/, "");
  var PRIV = (SCR && SCR.getAttribute("data-privacy")) || (L === "en" ? "/en/privacy/" : "/fr/confidentialite/");
  var M = { api: API, home: L === "en" ? "/en/" : "/fr/", calendly: "https://calendly.com/mariejoseegrimard/immobiliersud", politiqueVersion: "site-marie-2026-11-22" };
  /* UTM : gardés le temps de la visite (sessionStorage), sans rien envoyer avant l'envoi final */
  var UK = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  /* S-9 : fbclid et gclid ne sont ni écrits ni envoyés avant l'acceptation de la mesure publicitaire (mémoire seulement) */
  var CK = ["fbclid", "gclid"], clk = {};
  try { var qc = new URLSearchParams(location.search); CK.forEach(function (k) { var v = qc.get(k); if (v) clk[k] = v.trim().slice(0, 120); }); } catch (e) {}
  function pubOk() { try { return !!(window.mjgTrack && window.mjgTrack.consent && window.mjgTrack.consent().m); } catch (e) { return false; } }
  /* L17 : même clé que track.js (mjg_utm : UTM, fbclid, gclid, référent, page d'arrivée), écrite dès l'arrivée ; relue au moment de l'envoi */
  function lireUtm() { try { var o = JSON.parse(sessionStorage.getItem("mjg_utm") || "{}"); o = o && typeof o === "object" ? o : {}; CK.forEach(function (k) { if (!pubOk()) delete o[k]; }); return o; } catch (e) { return {}; } }
  var utm = lireUtm();
  try {
    var q = new URLSearchParams(location.search), n = 0, neuf = {};
    UK.forEach(function (k) { var v = q.get(k); if (v) { neuf[k] = v.trim().slice(0, 120); n++; } });
    var meme = n && UK.every(function (k) { return (neuf[k] || "") === (utm[k] || "") || !neuf[k]; });
    if (n && !meme) {
      var ref = ""; try { var h = new URL(document.referrer).hostname; if (h && h !== location.hostname) ref = h; } catch (e) {}
      utm = neuf; if (ref) utm.referrer = ref; utm.landing = location.pathname; utm.at = Date.now();
      sessionStorage.setItem("mjg_utm", JSON.stringify(utm));
    } else if (!Object.keys(utm).length) {
      var r2 = ""; try { var h2 = new URL(document.referrer).hostname; if (h2 && h2 !== location.hostname) r2 = h2; } catch (e) {}
      utm = { landing: location.pathname, at: Date.now() }; if (r2) utm.referrer = r2;
      sessionStorage.setItem("mjg_utm", JSON.stringify(utm));
    }
  } catch (e) {}
  M.utm = function () {
    var o = lireUtm(); o = Object.keys(o).length ? o : utm;
    var c = {}; Object.keys(o).forEach(function (k) { c[k] = o[k]; });
    CK.forEach(function (k) { if (!pubOk()) delete c[k]; else if (clk[k] && !c[k]) c[k] = clk[k]; });
    return c;
  };
  // Lien personnel envoye par Maya sur Messenger (?t=<jeton>) : relie le formulaire au meme dossier (zero doublon D1/Zoho).
  var jeton = "";
  try {
    var tj = new URLSearchParams(location.search).get("t") || "";
    if (/^[a-f0-9]{32}$/.test(tj)) { jeton = tj; sessionStorage.setItem("mjg_jeton", tj); }
    else jeton = sessionStorage.getItem("mjg_jeton") || "";
  } catch (e) {}
  /* identifiant de conversation (24 h), partagé avec la bulle : une seule fiche pour le clavardage et le questionnaire */
  M.sessionId = function () {
    var o = null, KEY = "mjg_chat_sid";
    try { o = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    if (!o || !/^[a-zA-Z0-9_-]{8,64}$/.test(o.id || "") || !(o.exp > Date.now())) {
      var a = new Uint8Array(16); crypto.getRandomValues(a); var h = "m"; for (var i = 0; i < a.length; i++) h += ("0" + a[i].toString(16)).slice(-2);
      o = { id: h, exp: Date.now() + 864e5 }; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
    }
    return o.id;
  };
  /* Meta : _fbp/_fbc seulement si le visiteur a accepté (le pixel n'existe alors que dans ce cas) ; fbc reconstruit depuis fbclid */
  M.fb = function () {
    var ok = false, o = { actif: false, fbp: "", fbc: "" };
    try { ok = !!(window.mjgTrack && window.mjgTrack.consent && window.mjgTrack.consent().m && typeof window.fbq === "function"); } catch (e) {}
    if (!ok) return o;
    function ck(n) { var m = document.cookie.match(new RegExp("(?:^|; )" + n + "=([^;]*)")); return m ? decodeURIComponent(m[1]).slice(0, 200) : ""; }
    o.actif = true; o.fbp = ck("_fbp"); var uf = M.utm(); o.fbc = ck("_fbc") || (uf.fbclid ? "fb.1." + Date.now() + "." + uf.fbclid : "");
    return o;
  };
  M.eventId = function (nom) { var a = new Uint8Array(8); crypto.getRandomValues(a); var h = ""; for (var i = 0; i < a.length; i++) h += ("0" + a[i].toString(16)).slice(-2); return nom.toLowerCase() + "-" + Date.now().toString(36) + "-" + h; };
  function go() {
    var T = {
      fr: {
        etape: "\u00C9tape {n} sur 5", suivant: "Suivant", retour: "Retour", envoyer: "Envoyer ma demande", envoi: "Envoi en cours\u2026",
        q1: "Quelle destination vous int\u00E9resse?", c1: [["rd", "R\u00E9publique dominicaine"], ["mx", "Mexique"], ["both", "Les deux"], ["unsure", "Je ne sais pas encore"]],
        q2: { rd: "Avez-vous d\u00E9j\u00E0 visit\u00E9 la R\u00E9publique dominicaine?", mx: "Avez-vous d\u00E9j\u00E0 visit\u00E9 le Mexique?", both: "Avez-vous d\u00E9j\u00E0 visit\u00E9 l'une de ces destinations?", unsure: "Avez-vous d\u00E9j\u00E0 visit\u00E9 la R\u00E9publique dominicaine ou le Mexique?" },
        c2: { simple: [["plusieurs", "Oui, plusieurs fois"], ["une_fois", "Oui, une fois"], ["non", "Non, pas encore"]], both: [["rd", "Oui, la R\u00E9publique dominicaine"], ["mx", "Oui, le Mexique"], ["les_deux", "Oui, les deux"], ["aucune", "Non, ni l'une ni l'autre"]], unsure: [["une_des_deux", "Oui, l'une des deux"], ["les_deux", "Oui, les deux"], ["non", "Non, pas encore"]] },
        q2b: "Pr\u00E9voyez-vous y aller dans les 6 prochains mois?", c2b: [["dates", "Oui, dates pr\u00E9vues"], ["sans_date", "Oui, sans date"], ["sur_place", "Je suis sur place"], ["non", "Non"]],
        q3: "Quand pensez-vous acheter?", c3: [["6m", "D'ici 6 mois"], ["6_12m", "Dans 6 \u00E0 12 mois"], ["plus_tard", "Plus tard"], ["informe", "Je m'informe"]],
        q3b: "Quel est votre projet? (facultatif)", c3b: [["vivre", "Y vivre"], ["hiver", "Passer l'hiver"], ["investir", "Investir (location)"], ["inconnu", "Je ne sais pas encore"]],
        q4: "Quelle gamme de prix envisagez-vous? (en dollars US)", aide4: "Une estimation suffit; vous pourrez la pr\u00E9ciser plus tard.", c4: [["lt200", "Moins de 200 000 $ US"], ["200_300", "200 000 \u00E0 300 000 $ US"], ["300_450", "300 000 \u00E0 450 000 $ US"], ["gt450", "Plus de 450 000 $ US"]],
        q5: "Vos coordonn\u00E9es", prenom: "Pr\u00E9nom", nom: "Nom (facultatif)", courriel: "Courriel", tel: "T\u00E9l\u00E9phone", canal: "Comment pr\u00E9f\u00E9rez-vous qu'on vous joigne?", c5: [["courriel", "Courriel"], ["texto", "Texto"], ["appel", "Appel"]],
        cons1: "J'accepte que Marie-Jos\u00E9e Grimard utilise ces renseignements pour r\u00E9pondre \u00E0 ma demande, conform\u00E9ment \u00E0 la <a href='{PRIV}'>politique de confidentialit\u00E9</a>.",
        cons2: "Je souhaite aussi recevoir par courriel des nouvelles de projets semblables. Je peux me d\u00E9sabonner en tout temps.",
        mention: "Vos r\u00E9ponses servent \u00E0 r\u00E9pondre \u00E0 votre demande. Vous pouvez demander l'effacement de vos donn\u00E9es en tout temps.",
        eChoix: "Veuillez choisir une r\u00E9ponse.", ePrenom: "Veuillez indiquer votre pr\u00E9nom.", eContact: "Veuillez indiquer un courriel ou un t\u00E9l\u00E9phone valide.", eConsent: "Pour envoyer votre demande, veuillez accepter l'utilisation de vos renseignements pour y r\u00E9pondre.",
        eReseau: "Un petit probl\u00E8me est survenu. Vos r\u00E9ponses sont conserv\u00E9es : r\u00E9essayez dans un instant, ou \u00E9crivez \u00E0 Marie-Jos\u00E9e \u00E0 mariejoseegrimard@sunsetrealestate.ca.",
        merciT: "Merci {p}, votre demande est bien re\u00E7ue.", merci: "Marie-Jos\u00E9e est tr\u00E8s sollicit\u00E9e, mais elle lit chaque demande elle-m\u00EAme et vous \u00E9crit personnellement, par le moyen que vous avez choisi, d\u00E8s que possible. Si vous pr\u00E9f\u00E9rez choisir vous-m\u00EAme un moment, vous pouvez r\u00E9server dans son agenda.",
        reserver: "R\u00E9server un moment avec Marie-Jos\u00E9e", accueil: "Retour \u00E0 l'accueil"
      },
      en: {
        etape: "Step {n} of 5", suivant: "Next", retour: "Back", envoyer: "Send my request", envoi: "Sending\u2026",
        q1: "Which destination interests you?", c1: [["rd", "Dominican Republic"], ["mx", "Mexico"], ["both", "Both"], ["unsure", "I don't know yet"]],
        q2: { rd: "Have you already visited the Dominican Republic?", mx: "Have you already visited Mexico?", both: "Have you already visited either of these destinations?", unsure: "Have you already visited the Dominican Republic or Mexico?" },
        c2: { simple: [["plusieurs", "Yes, several times"], ["une_fois", "Yes, once"], ["non", "No, not yet"]], both: [["rd", "Yes, the Dominican Republic"], ["mx", "Yes, Mexico"], ["les_deux", "Yes, both"], ["aucune", "No, neither"]], unsure: [["une_des_deux", "Yes, one of them"], ["les_deux", "Yes, both"], ["non", "No, not yet"]] },
        q2b: "Are you planning to go in the next 6 months?", c2b: [["dates", "Yes, dates planned"], ["sans_date", "Yes, no date yet"], ["sur_place", "I am there now"], ["non", "No"]],
        q3: "When do you plan to buy?", c3: [["6m", "Within 6 months"], ["6_12m", "In 6 to 12 months"], ["plus_tard", "Later"], ["informe", "I'm just gathering information"]],
        q3b: "What is your project? (optional)", c3b: [["vivre", "Live there"], ["hiver", "Spend the winter"], ["investir", "Invest (rental)"], ["inconnu", "I don't know yet"]],
        q4: "What price range do you have in mind? (US dollars)", aide4: "A rough estimate is fine; you can refine it later.", c4: [["lt200", "Under US$200,000"], ["200_300", "US$200,000 to US$300,000"], ["300_450", "US$300,000 to US$450,000"], ["gt450", "Over US$450,000"]],
        q5: "Your contact details", prenom: "First name", nom: "Last name (optional)", courriel: "Email", tel: "Phone", canal: "How would you prefer to be reached?", c5: [["courriel", "Email"], ["texto", "Text message"], ["appel", "Phone call"]],
        cons1: "I agree that Marie-Jos\u00E9e Grimard may use this information to answer my request, in accordance with the <a href='{PRIV}'>privacy policy</a>.",
        cons2: "I would also like to receive news of similar projects by email. I can unsubscribe at any time.",
        mention: "Your answers are used to answer your request. You can ask for your data to be deleted at any time.",
        eChoix: "Please choose an answer.", ePrenom: "Please enter your first name.", eContact: "Please enter a valid email or phone number.", eConsent: "To send your request, please agree to the use of your information to answer it.",
        eReseau: "A small problem occurred. Your answers are kept: try again in a moment, or write to Marie-Jos\u00E9e at mariejoseegrimard@sunsetrealestate.ca.",
        merciT: "Thank you {p}, your request has been received.", merci: "Marie-Jos\u00E9e is in high demand, but she reads every request herself and will write to you personally, in the way you chose, as soon as she can. If you would rather pick a time yourself, you can book in her calendar.",
        reserver: "Book a time with Marie-Jos\u00E9e", accueil: "Back to home"
      }
    }[L];
    T.cons1 = T.cons1.split('{PRIV}').join(PRIV);
    var R = {}, etape = 1, envoiEnCours = false;
    var zone = document.getElementById("questionnaire"), prog = document.getElementById("progression"), barre = document.getElementById("barre"), annonce = document.getElementById("annonce");
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
    function groupe(nom, question, choix, aide) {
      var h = "<fieldset class='q' data-nom='" + nom + "'><legend>" + esc(question) + "</legend>" + (aide ? "<p class='qaide' id='aide-" + nom + "'>" + esc(aide) + "</p>" : "") + "<div class='choix-q'>";
      choix.forEach(function (c, i) { var id = nom + "-" + i; h += "<input type='radio' name='" + nom + "' id='" + id + "' value='" + c[0] + "'" + (R[nom] === c[0] ? " checked" : "") + "><label for='" + id + "'>" + esc(c[1]) + "</label>"; });
      return h + "</div><p class='qerreur' id='err-" + nom + "' role='alert' hidden></p></fieldset>";
    }
    function champ(nom, label, type, auto, val) {
      return "<div class='qchamp'><label for='f-" + nom + "'>" + esc(label) + "</label><input id='f-" + nom + "' name='" + nom + "' type='" + type + "' autocomplete='" + auto + "' value='" + esc(val || "") + "'" + (nom === "prenom" ? " required aria-required='true'" : "") + "></div>";
    }
    function rendre() {
      prog.textContent = T.etape.replace("{n}", etape); barre.style.width = (etape * 20) + "%"; barre.parentNode.setAttribute("aria-valuenow", String(etape));
      var h = "";
      if (etape === 1) h = groupe("destination", T.q1, T.c1);
      if (etape === 2) { var d = R.destination; h = groupe("deja_visite", T.q2[d], d === "both" ? T.c2.both : d === "unsure" ? T.c2.unsure : T.c2.simple) + groupe("voyage_6m", T.q2b, T.c2b); }
      if (etape === 3) h = groupe("delai", T.q3, T.c3) + groupe("projet", T.q3b, T.c3b);
      if (etape === 4) h = groupe("budget_usd", T.q4, T.c4, T.aide4);
      if (etape === 5) {
        h = "<fieldset class='q'><legend>" + esc(T.q5) + "</legend>" + champ("prenom", T.prenom, "text", "given-name", R.prenom) + champ("nom", T.nom, "text", "family-name", R.nom)
          + "<div class='qdeux'>" + champ("courriel", T.courriel, "email", "email", R.courriel) + champ("telephone", T.tel, "tel", "tel", R.telephone) + "</div>"
          + "<p class='qerreur' id='err-prenom' role='alert' hidden></p><p class='qerreur' id='err-contact' role='alert' hidden></p></fieldset>"
          + groupe("canal", T.canal, T.c5)
          + "<div class='qpot' aria-hidden='true'><label for='f-pot'>Site web</label><input id='f-pot' name='pot' tabindex='-1' autocomplete='off'></div>"
          + "<div class='qconsent'><input type='checkbox' id='f-c1'" + (R.c1 ? " checked" : "") + "><label for='f-c1'>" + T.cons1 + "</label></div>"
          + "<div class='qconsent'><input type='checkbox' id='f-c2'" + (R.c2 ? " checked" : "") + "><label for='f-c2'>" + esc(T.cons2) + "</label></div>"
          + "<p class='qerreur' id='err-consent' role='alert' hidden></p>";
      }
      h += "<div class='qnav'>" + (etape > 1 ? "<button type='button' class='btn btn--ghost btn--back' id='retour'><span class='btn__t'>" + esc(T.retour) + "</span></button>" : "<span></span>")
        + "<button type='submit' class='btn btn--flame' id='suivant'><span class='btn__t'>" + esc(etape === 5 ? T.envoyer : T.suivant) + "</span><span class='btn__i'><svg class='i' viewBox='0 0 24 24' aria-hidden='true'><path d='M4 12h15M13 5l7 7-7 7' fill='none' stroke='currentColor' stroke-width='1.6' stroke-linecap='square'/></svg></span></button></div>"
        + (etape === 5 ? "<p class='qmention'>" + esc(T.mention) + "</p><p class='qerreur' id='err-reseau' role='alert' hidden></p>" : "");
      zone.innerHTML = h;
      var r = document.getElementById("retour"); if (r) r.addEventListener("click", function () { lire(); etape--; rendre(); focusHaut(); });
      Array.prototype.forEach.call(zone.querySelectorAll("input[type=radio]"), function (i) { i.addEventListener("change", function () { if (i.name === "destination" && R.destination && R.destination !== i.value) delete R.deja_visite; R[i.name] = i.value; var e = document.getElementById("err-" + i.name); if (e) e.hidden = true; }); });
    }
    function focusHaut() { var l = zone.querySelector("legend"); annonce.textContent = prog.textContent; if (l) { l.setAttribute("tabindex", "-1"); l.focus(); } }
    function lire() {
      if (etape !== 5) return;
      ["prenom", "nom", "courriel", "telephone"].forEach(function (k) { var el = document.getElementById("f-" + k); if (el) R[k] = el.value.trim(); });
      R.c1 = document.getElementById("f-c1").checked; R.c2 = document.getElementById("f-c2").checked;
    }
    function err(id, txt) { var e = document.getElementById("err-" + id); if (e) { e.textContent = txt; e.hidden = !txt; } return !txt; }
    function valider() {
      var ok = true;
      var req = { 1: ["destination"], 2: ["deja_visite", "voyage_6m"], 3: ["delai"], 4: ["budget_usd"] }[etape] || [];
      req.forEach(function (k) { if (!R[k]) { ok = err(k, T.eChoix) && ok; } });
      if (etape === 5) {
        lire();
        var courrielOk = /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,24}$/i.test(R.courriel || ""), telOk = (R.telephone || "").replace(/\D/g, "").length >= 10;
        var contactOk = R.canal === "courriel" ? courrielOk : (R.canal === "texto" || R.canal === "appel") ? telOk : (courrielOk || telOk);
        ok = err("prenom", R.prenom ? "" : T.ePrenom) && ok;
        ok = err("contact", contactOk ? "" : T.eContact) && ok;
        ok = err("consent", R.c1 ? "" : T.eConsent) && ok;
      }
      if (!ok) { var premier = zone.querySelector(".qerreur:not([hidden])"); if (premier) { var cible = premier.closest("fieldset") ? premier.closest("fieldset").querySelector("input") : null; if (cible) cible.focus(); } }
      return ok;
    }
    function envoyer() {
      if (envoiEnCours) return; envoiEnCours = true;
      var bouton = document.getElementById("suivant"); bouton.disabled = true; bouton.firstChild.textContent = T.envoi; err("reseau", "");
      var idLead = M.eventId("Lead");
      var u = M.utm();
      var corps = { session_id: M.sessionId(), jeton: jeton || undefined, lang: L, destination: R.destination, deja_visite: R.deja_visite, voyage_6m: R.voyage_6m, delai: R.delai, projet: R.projet || "", budget_usd: R.budget_usd,
        prenom: R.prenom, nom: R.nom || "", courriel: R.courriel || "", telephone: R.telephone || "", canal: R.canal || "", consent_demande: R.c1 === true, consent_projets: R.c2 === true,
        pot: (document.getElementById("f-pot") || {}).value || "", utm: u, event_id: idLead, politique_version: M.politiqueVersion };
      var fb = M.fb();
      corps.pixel_consent = fb.actif === true; // vrai seulement si le visiteur a accepté la publicité (Loi 25) : le Worker n'envoie le Lead serveur que dans ce cas
      corps.page = location.origin + location.pathname;
      if (fb.fbp) corps.fbp = fb.fbp;
      if (fb.fbc) corps.fbc = fb.fbc;
      if (fb.actif) { try { window.fbq("track", "Lead", {}, { eventID: idLead }); } catch (e) {} }
      fetch(M.api + "/lead", { method: "POST", credentials: "omit", headers: { "content-type": "application/json" }, body: JSON.stringify(corps) })
        .then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); })
        .then(function (r) {
          if (!r.j || !r.j.ok) {
            var e = (r.j && r.j.erreurs) || [];
            if (e.indexOf("consentement") >= 0) err("consent", T.eConsent);
            else if (e.indexOf("contact") >= 0) err("contact", T.eContact);
            else if (e.indexOf("prenom") >= 0) err("prenom", T.ePrenom);
            else err("reseau", T.eReseau);
            throw 0;
          }
          merci();
        })
        .catch(function (x) { if (x !== 0) err("reseau", T.eReseau); bouton.disabled = false; bouton.firstChild.textContent = T.envoyer; envoiEnCours = false; });
    }
    function ouvrirCalendly(url) {
      function go2() { try { window.Calendly.initPopupWidget({ url: url }); } catch (e) { location.assign(url); } }
      if (window.Calendly) return go2();
      var l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://calendly.com/assets/external/widget.css"; document.head.appendChild(l);
      var s = document.createElement("script"); s.src = "https://calendly.com/assets/external/widget.js"; s.async = true; s.onload = go2; s.onerror = function () { location.assign(url); }; document.head.appendChild(s);
    }
    function merci() {
      document.getElementById("entete-q").hidden = true;
      var u0 = M.utm() || {}, pc = new URLSearchParams();
      ["utm_source", "utm_medium", "utm_campaign", "utm_term"].forEach(function (k) { if (u0[k]) pc.set(k, String(u0[k]).slice(0, 100)); });
      pc.set("utm_content", "merci");
      pc.set("salesforce_uuid", jeton ? "t." + jeton : "s." + M.sessionId()); // relie la réservation Calendly au même dossier (webhook /calendly)
      var cal = M.calendly + "?" + pc.toString();
      zone.innerHTML = "<div class='qmerci' tabindex='-1' id='merci'><h2>" + esc(T.merciT.replace("{p}", R.prenom)) + "</h2><p>" + esc(T.merci) + "</p><div class='qactions'><a class='btn btn--flame' id='merci-cal' href='" + cal + "' target='_blank' rel='noopener' data-cal-popup><span class='btn__t'>" + esc(T.reserver) + "</span></a><a class='btn btn--ghost btn--back' href='" + M.home + "'><span class='btn__t'>" + esc(T.accueil) + "</span></a></div></div>";
      var elMerci = document.getElementById("merci"); elMerci.focus({ preventScroll: true }); if (window.mjgReveal) window.mjgReveal(elMerci, true); else elMerci.scrollIntoView({ block: "start" }); annonce.textContent = T.merciT.replace("{p}", R.prenom);
      // L17 : fenêtre Calendly intégrée. track.js l'ouvre (et envoie Schedule seul à la réservation) ; sans track.js, on l'ouvre ici.
      var lienCal = document.getElementById("merci-cal");
      if (lienCal && !window.mjgTrack) lienCal.addEventListener("click", function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault(); ouvrirCalendly(lienCal.href);
      });
    }
    zone.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!valider()) return;
      if (etape < 5) { etape++; rendre(); focusHaut(); return; }
      envoyer();
    });
    rendre();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();

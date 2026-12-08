/* Questionnaire de cadrage de l'outil de gestion GWIT : rendu, sauvegarde locale, export et envoi. */
(function () {
  var CONFIG = window.GWIT_CADRAGE;
  var root = document.getElementById("cadrage-app");
  if (!CONFIG || !root) {
    return;
  }

  var STORAGE_KEY = "gwit-cadrage-outil-gestion";
  var ENDPOINT = "/api/v1/public/inbound/";
  var CONTACT_EMAIL = "contact@gwit.ci";
  var paliers = CONFIG.paliers;
  var RECAP = paliers.length;

  var state = loadState() || freshState();
  var saveTimer = null;

  var nav = root.querySelector("[data-cadrage-nav]");
  var panel = root.querySelector("[data-cadrage-panel]");
  var saveStatus = root.querySelector("[data-cadrage-save]");
  var globalBar = root.querySelector("[data-cadrage-progress]");
  var globalLabel = root.querySelector("[data-cadrage-progress-label]");

  /* ---------- État ---------- */

  function freshState() {
    return { version: CONFIG.version, ref: newRef(), answers: {}, atelier: {}, notes: {}, identity: {}, current: 0, updated: null, sent: null };
  }

  function newRef() {
    var d = new Date();
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    var rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    return "CAD-" + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "-" + rand;
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? normalize(JSON.parse(raw)) : null;
    } catch (error) {
      return null;
    }
  }

  function normalize(data) {
    if (!data || typeof data !== "object" || !data.answers) {
      return null;
    }
    var base = freshState();
    Object.keys(base).forEach(function (key) {
      if (data[key] === undefined || data[key] === null) {
        data[key] = base[key];
      }
    });
    data.current = Math.min(Math.max(parseInt(data.current, 10) || 0, 0), RECAP);
    return data;
  }

  function persist() {
    state.updated = new Date().toISOString();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setSaveStatus("Enregistré sur cet appareil à " + formatTime(new Date()));
    } catch (error) {
      setSaveStatus("Sauvegarde automatique indisponible : pensez à télécharger votre dossier.");
    }
  }

  function scheduleSave() {
    setSaveStatus("Enregistrement…");
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(persist, 400);
  }

  function setSaveStatus(text) {
    if (saveStatus) {
      saveStatus.textContent = text;
    }
  }

  /* ---------- Outils ---------- */

  function esc(text) {
    return String(text === undefined || text === null ? "" : text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatTime(date) {
    return date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  }

  function formatDate(value) {
    var parts = String(value || "").split("-");
    return parts.length === 3 ? parts[2] + "/" + parts[1] + "/" + parts[0] : value;
  }

  function formatAmount(value) {
    var n = parseInt(String(value).replace(/\D/g, ""), 10);
    return isNaN(n) ? value : n.toLocaleString("fr-FR").replace(/ |\s/g, " ") + " FCFA";
  }

  function isVisible(cond) {
    if (!cond) {
      return true;
    }
    var value = state.answers[cond.q];
    var list = Array.isArray(value) ? value : value ? [value] : [];
    return cond.any.some(function (item) { return list.indexOf(item) !== -1; });
  }

  function visibleQuestions(palier) {
    var out = [];
    palier.sections.forEach(function (section) {
      if (!isVisible(section.when)) {
        return;
      }
      section.questions.forEach(function (q) {
        if (isVisible(q.when)) {
          out.push(q);
        }
      });
    });
    return out;
  }

  function hasValue(q) {
    var v = state.answers[q.id];
    if (q.type === "multi") {
      return (Array.isArray(v) && v.length > 0) || !!(state.answers[q.id + "__autre"] || "").trim();
    }
    if (q.type === "counts" || q.type === "priorities") {
      return !!v && Object.keys(v).some(function (k) { return String(v[k] || "").trim() !== ""; });
    }
    return String(v || "").trim() !== "";
  }

  function isDone(q) {
    return hasValue(q) || !!state.atelier[q.id];
  }

  function palierProgress(palier) {
    var qs = visibleQuestions(palier);
    var done = qs.filter(isDone).length;
    return { done: done, total: qs.length };
  }

  function notesFor(palierId) {
    if (!Array.isArray(state.notes[palierId])) {
      state.notes[palierId] = [];
    }
    return state.notes[palierId];
  }

  function noteLabel(typeId) {
    var found = CONFIG.noteTypes.filter(function (t) { return t.id === typeId; })[0];
    return found ? found.label : typeId;
  }

  /* ---------- Rendu : navigation et progression ---------- */

  function renderNav() {
    var html = paliers.map(function (p, i) {
      var pr = palierProgress(p);
      var complete = pr.total > 0 && pr.done === pr.total;
      return (
        '<li><button type="button" class="cadrage-step' + (i === state.current ? " is-current" : "") + (complete ? " is-complete" : "") +
        '" data-goto="' + i + '"' + (i === state.current ? ' aria-current="step"' : "") + ">" +
        '<span class="cadrage-step-num" aria-hidden="true">' + (complete ? '<i class="bi bi-check-lg"></i>' : i + 1) + "</span>" +
        '<span class="cadrage-step-text"><span class="cadrage-step-title">' + esc(p.title) + "</span>" +
        '<span class="cadrage-step-meta">' + pr.done + " / " + pr.total + " réponses</span></span></button></li>"
      );
    });
    html.push(
      '<li><button type="button" class="cadrage-step cadrage-step-final' + (state.current === RECAP ? " is-current" : "") + '" data-goto="' + RECAP + '"' +
      (state.current === RECAP ? ' aria-current="step"' : "") + '><span class="cadrage-step-num" aria-hidden="true"><i class="bi bi-send"></i></span>' +
      '<span class="cadrage-step-text"><span class="cadrage-step-title">Récapitulatif et envoi</span>' +
      '<span class="cadrage-step-meta">' + (state.sent ? "Envoyé le " + esc(state.sent) : "Vérifier puis transmettre") + "</span></span></button></li>"
    );
    nav.innerHTML = html.join("");
    var current = nav.querySelector(".is-current");
    if (current && current.scrollIntoView && window.matchMedia("(max-width: 991.98px)").matches) {
      current.scrollIntoView({ block: "nearest", inline: "center" });
    }
  }

  function renderProgress() {
    var done = 0;
    var total = 0;
    paliers.forEach(function (p) {
      var pr = palierProgress(p);
      done += pr.done;
      total += pr.total;
    });
    var pct = total ? Math.round((done / total) * 100) : 0;
    if (globalBar) {
      globalBar.style.width = pct + "%";
      globalBar.parentNode.setAttribute("aria-valuenow", String(pct));
    }
    if (globalLabel) {
      globalLabel.textContent = pct + " % complété · " + done + " réponses sur " + total;
    }
  }

  function refreshMeta() {
    renderNav();
    renderProgress();
  }

  /* ---------- Rendu : questions ---------- */

  function fieldId(q, suffix) {
    return "cq-" + q.id + (suffix !== undefined ? "-" + suffix : "");
  }

  function renderQuestion(q) {
    var value = state.answers[q.id];
    var body = "";
    var labelTag = "legend";

    if (q.type === "multi" || q.type === "single") {
      var list = q.type === "multi" ? (Array.isArray(value) ? value : []) : [value];
      body = '<div class="cadrage-chips">' + q.options.map(function (opt, i) {
        var checked = list.indexOf(opt) !== -1;
        return (
          '<label class="cadrage-chip"><input type="' + (q.type === "multi" ? "checkbox" : "radio") + '" name="' + fieldId(q) +
          '" data-q="' + q.id + '" value="' + esc(opt) + '"' + (checked ? " checked" : "") + "><span>" + esc(opt) + "</span></label>"
        );
      }).join("") + "</div>";
      if (q.other) {
        body += '<label class="cadrage-other"><span>Autre, à préciser</span><input type="text" class="form-control" data-q-other="' + q.id +
          '" value="' + esc(state.answers[q.id + "__autre"] || "") + '"></label>';
      }
    } else if (q.type === "textarea") {
      labelTag = "label";
      body = '<textarea class="form-control" id="' + fieldId(q) + '" data-q="' + q.id + '" rows="4" placeholder="' + esc(q.placeholder || "") + '">' + esc(value || "") + "</textarea>";
    } else if (q.type === "text" || q.type === "date") {
      labelTag = "label";
      body = '<input class="form-control" type="' + q.type + '" id="' + fieldId(q) + '" data-q="' + q.id + '" value="' + esc(value || "") + '" placeholder="' + esc(q.placeholder || "") + '">';
    } else if (q.type === "number") {
      labelTag = "label";
      body = '<div class="cadrage-number"><input class="form-control" type="number" min="0" inputmode="numeric" id="' + fieldId(q) + '" data-q="' + q.id + '" value="' + esc(value || "") + '">' +
        (q.suffix ? "<span>" + esc(q.suffix) + "</span>" : "") + "</div>";
    } else if (q.type === "counts") {
      var counts = value || {};
      body = '<div class="cadrage-counts">' + q.rows.map(function (row, i) {
        return '<label class="cadrage-count-row" for="' + fieldId(q, i) + '"><span>' + esc(row) + '</span><input class="form-control" type="number" min="0" inputmode="numeric" id="' +
          fieldId(q, i) + '" data-q-row="' + q.id + '" data-row="' + esc(row) + '" value="' + esc(counts[row] || "") + '"></label>';
      }).join("") + "</div>";
    } else if (q.type === "priorities") {
      var prio = value || {};
      body = '<div class="cadrage-priorities">' + q.rows.map(function (row, i) {
        return '<div class="cadrage-prio-row"><label for="' + fieldId(q, i) + '">' + esc(row) + '</label><select class="form-select" id="' + fieldId(q, i) +
          '" data-q-row="' + q.id + '" data-row="' + esc(row) + '"><option value="">À classer</option>' +
          q.levels.map(function (lvl) { return '<option' + (prio[row] === lvl ? " selected" : "") + ">" + esc(lvl) + "</option>"; }).join("") +
          "</select></div>";
      }).join("") + "</div>";
    }

    var labelFor = labelTag === "label" ? ' for="' + fieldId(q) + '"' : "";
    var wrapperOpen = labelTag === "legend" ? '<fieldset class="cadrage-q" data-qid="' + q.id + '">' : '<div class="cadrage-q" data-qid="' + q.id + '">';
    var wrapperClose = labelTag === "legend" ? "</fieldset>" : "</div>";
    var atelier = !!state.atelier[q.id];

    return (
      wrapperOpen +
      "<" + labelTag + ' class="cadrage-q-label"' + labelFor + ">" + esc(q.label) + "</" + labelTag + ">" +
      (q.help ? '<p class="cadrage-q-help">' + esc(q.help) + "</p>" : "") +
      (q.why ? '<details class="cadrage-why"><summary>À quoi sert cette question ?</summary><p>' + esc(q.why) + "</p></details>" : "") +
      body +
      '<label class="cadrage-atelier"><input type="checkbox" data-atelier="' + q.id + '"' + (atelier ? " checked" : "") + "> À voir ensemble en atelier</label>" +
      wrapperClose
    );
  }

  function renderNotes(palier) {
    var notes = notesFor(palier.id);
    var list = notes.length
      ? '<ul class="cadrage-notes-list">' + notes.map(function (n, i) {
          return '<li><span class="cadrage-note-type cadrage-note-' + esc(n.type) + '">' + esc(noteLabel(n.type)) + "</span><span class=\"cadrage-note-text\">" + esc(n.text) +
            '</span><button type="button" class="cadrage-note-del" data-note-del="' + i + '" aria-label="Retirer cette remarque"><i class="bi bi-x-lg" aria-hidden="true"></i></button></li>';
        }).join("") + "</ul>"
      : "";
    return (
      '<section class="cadrage-notes" aria-labelledby="notes-title-' + palier.id + '">' +
      '<h3 id="notes-title-' + palier.id + '">Vos remarques sur ce palier</h3>' +
      '<p class="cadrage-q-help">Ajoutez autant de remarques que vous voulez, en précisant leur nature.</p>' +
      list +
      '<div class="cadrage-note-form"><label class="visually-hidden" for="note-type-' + palier.id + '">Nature de la remarque</label>' +
      '<select class="form-select" id="note-type-' + palier.id + '" data-note-type>' +
      CONFIG.noteTypes.map(function (t) { return '<option value="' + t.id + '">' + esc(t.label) + " : " + esc(t.hint) + "</option>"; }).join("") +
      '</select><label class="visually-hidden" for="note-text-' + palier.id + '">Texte de la remarque</label>' +
      '<textarea class="form-control" id="note-text-' + palier.id + '" rows="2" data-note-text placeholder="Votre remarque"></textarea>' +
      '<button type="button" class="btn cadrage-btn-secondary" data-note-add><i class="bi bi-plus-lg" aria-hidden="true"></i> Ajouter la remarque</button></div>' +
      "</section>"
    );
  }

  function renderPurpose(palier) {
    var p = palier.purpose;
    if (!p) {
      return "";
    }
    return (
      '<aside class="cadrage-purpose" aria-label="À quoi servent vos réponses"><p class="cadrage-purpose-title"><i class="bi bi-lightbulb" aria-hidden="true"></i> À quoi servent vos réponses</p>' +
      "<p>" + esc(p.why) + "</p><p class=\"cadrage-purpose-sub\">Dans l'outil, ce palier construira :</p><ul>" +
      p.builds.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + "</ul></aside>"
    );
  }

  function renderPalier(index) {
    var palier = paliers[index];
    var sections = palier.sections.filter(function (s) { return isVisible(s.when); }).map(function (s) {
      var qs = s.questions.filter(function (q) { return isVisible(q.when); });
      return '<section class="cadrage-section">' + (s.title ? "<h3>" + esc(s.title) + "</h3>" : "") + qs.map(renderQuestion).join("") + "</section>";
    }).join("");

    var hidden = palier.sections.filter(function (s) { return !isVisible(s.when); }).length;
    var hint = hidden && palier.id === "p3"
      ? '<p class="cadrage-callout">' + hidden + " section(s) masquée(s) : elles concernent des activités non cochées au palier 1.</p>"
      : "";

    panel.innerHTML =
      '<header class="cadrage-panel-head"><p class="cadrage-eyebrow">Palier ' + (index + 1) + " sur " + paliers.length + "</p>" +
      '<h2 tabindex="-1">' + esc(palier.title) + "</h2><p>" + esc(palier.lead) + "</p></header>" +
      renderPurpose(palier) + hint + sections + renderNotes(palier) +
      '<div class="cadrage-pager">' +
      (index > 0 ? '<button type="button" class="btn cadrage-btn-secondary" data-goto="' + (index - 1) + '"><i class="bi bi-arrow-left" aria-hidden="true"></i> Palier précédent</button>' : "<span></span>") +
      '<button type="button" class="btn cadrage-btn-primary" data-goto="' + (index + 1) + '">' +
      (index + 1 < paliers.length ? "Palier suivant" : "Voir le récapitulatif") + ' <i class="bi bi-arrow-right" aria-hidden="true"></i></button></div>';
  }

  /* ---------- Rendu : récapitulatif ---------- */

  function answerText(q) {
    var v = state.answers[q.id];
    if (q.type === "multi") {
      var items = (Array.isArray(v) ? v : []).slice();
      var other = (state.answers[q.id + "__autre"] || "").trim();
      if (other) {
        items.push("Autre : " + other);
      }
      return items.join(" ; ");
    }
    if (q.type === "counts") {
      return Object.keys(v || {}).filter(function (k) { return String(v[k]).trim() !== ""; }).map(function (k) { return k + " : " + v[k]; }).join(" ; ");
    }
    if (q.type === "priorities") {
      return q.levels.map(function (lvl) {
        var rows = q.rows.filter(function (r) { return (v || {})[r] === lvl; });
        return rows.length ? lvl + " : " + rows.join(", ") : "";
      }).filter(Boolean).join("\n");
    }
    if (q.type === "date") {
      return formatDate(v);
    }
    if (q.type === "number" && q.suffix === "FCFA") {
      return formatAmount(v);
    }
    return String(v || "").trim();
  }

  function recapData() {
    return paliers.map(function (p) {
      return {
        palier: p,
        items: visibleQuestions(p).filter(isDone).map(function (q) {
          return { q: q, text: hasValue(q) ? answerText(q) : "", atelier: !!state.atelier[q.id] };
        }),
        notes: notesFor(p.id),
      };
    });
  }

  function moduleSelection() {
    var prio = state.answers.p6_priorites || {};
    var ranked = Object.keys(prio).filter(function (m) { return prio[m]; });
    if (ranked.length) {
      return {
        first: ranked.filter(function (m) { return prio[m] === "Indispensable au démarrage"; }),
        next: ranked.filter(function (m) { return prio[m] === "Important ensuite"; }),
        later: ranked.filter(function (m) { return prio[m] === "Plus tard"; }),
        fromPriorities: true,
      };
    }
    var mods = CONFIG.baseModules.slice();
    (state.answers.p1_activites || []).forEach(function (a) {
      (CONFIG.activityModules[a] || []).forEach(function (m) {
        if (mods.indexOf(m) === -1) {
          mods.push(m);
        }
      });
    });
    return { first: mods, next: [], later: [], fromPriorities: false };
  }

  function listBlock(title, items) {
    if (!items.length) {
      return "";
    }
    return '<div class="cadrage-preview-card"><h4>' + esc(title) + "</h4><ul>" + items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul></div>";
  }

  function renderPreview() {
    var sel = moduleSelection();
    var indicators = (state.answers.p1_indicateurs || []).slice();
    var counts = state.answers.p2_effectifs || {};
    var users = Object.keys(counts).filter(function (k) { return parseInt(counts[k], 10) > 0; });
    var total = users.reduce(function (sum, k) { return sum + parseInt(counts[k], 10); }, 0);
    var docs = (state.answers.p4_documents || []).slice();
    var atelier = Object.keys(state.atelier).filter(function (k) { return state.atelier[k]; }).length;
    var questions = 0;
    paliers.forEach(function (p) {
      questions += notesFor(p.id).filter(function (n) { return n.type === "question"; }).length;
    });
    if ((state.answers.p7_questions || "").trim()) {
      questions += 1;
    }

    var cards = [
      listBlock(sel.fromPriorities ? "Première version (vos modules indispensables)" : "Modules pressentis d'après vos activités", sel.first),
      listBlock("Étape suivante", sel.next),
      listBlock("Votre écran d'accueil affichera", indicators),
      listBlock(total ? "Comptes à créer : " + total + " personnes" : "Profils d'utilisateurs", users.map(function (k) { return k + " : " + counts[k]; })),
      listBlock("Documents générés en un clic", docs),
    ].join("");

    var summary = [];
    if (atelier) {
      summary.push(atelier + " point(s) à voir ensemble en atelier");
    }
    if (questions) {
      summary.push(questions + " question(s) auxquelles nous répondrons par écrit");
    }

    return (
      '<section class="cadrage-preview" aria-labelledby="preview-title"><h3 id="preview-title">Ce que vos réponses dessinent déjà</h3>' +
      "<p>Une première esquisse de votre outil, calculée à partir de vos réponses. Elle sera affinée avec vous lors de l'atelier.</p>" +
      (cards ? '<div class="cadrage-preview-grid">' + cards + "</div>" : '<p class="cadrage-q-help">Répondez aux premiers paliers pour voir apparaître l\'esquisse.</p>') +
      (summary.length ? '<p class="cadrage-preview-summary">' + esc(summary.join(" · ")) + "</p>" : "") +
      "</section>"
    );
  }

  function renderRecap() {
    var data = recapData();
    var id = state.identity;
    var blocks = data.map(function (d, i) {
      var rows = d.items.map(function (it) {
        return "<div class=\"cadrage-recap-row\"><dt>" + esc(it.q.label) + "</dt><dd>" +
          (it.text ? esc(it.text).replace(/\n/g, "<br>") : "") +
          (it.atelier ? ' <span class="cadrage-tag">À voir en atelier</span>' : "") + "</dd></div>";
      }).join("");
      var notes = d.notes.map(function (n) {
        return '<li><span class="cadrage-note-type cadrage-note-' + esc(n.type) + '">' + esc(noteLabel(n.type)) + "</span> " + esc(n.text) + "</li>";
      }).join("");
      return (
        '<section class="cadrage-recap-block"><div class="cadrage-recap-head"><h3>' + (i + 1) + ". " + esc(d.palier.title) + "</h3>" +
        '<button type="button" class="cadrage-link" data-goto="' + i + '">Modifier</button></div>' +
        (rows ? "<dl>" + rows + "</dl>" : '<p class="cadrage-q-help">Aucune réponse pour l\'instant.</p>') +
        (notes ? '<ul class="cadrage-recap-notes">' + notes + "</ul>" : "") + "</section>"
      );
    }).join("");

    panel.innerHTML =
      '<header class="cadrage-panel-head"><p class="cadrage-eyebrow">Dernière étape</p><h2 tabindex="-1">Récapitulatif et envoi</h2>' +
      "<p>Relisez vos réponses, indiquez vos coordonnées, puis transmettez le dossier. Référence : <strong>" + esc(state.ref) + "</strong></p></header>" +
      renderPreview() +
      '<form class="cadrage-identity" data-identity novalidate><h3>Vos coordonnées</h3><div class="cadrage-identity-grid">' +
      identityField("name", "Nom et prénom", "text", id.name, "name", true) +
      identityField("role", "Fonction", "text", id.role, "organization-title", false) +
      identityField("email", "E-mail", "email", id.email, "email", true) +
      identityField("phone", "Téléphone", "tel", id.phone, "tel", false) +
      '</div><label class="cadrage-consent"><input type="checkbox" name="consent" data-identity-field="consent"' + (id.consent ? " checked" : "") + ' required> ' +
      "J'accepte que ces informations soient utilisées par GWIT pour préparer la conception de l'outil.</label>" +
      '<div class="cadrage-actions"><button type="submit" class="btn cadrage-btn-primary" data-send><i class="bi bi-send" aria-hidden="true"></i> Envoyer le dossier à GWIT</button>' +
      '<button type="button" class="btn cadrage-btn-secondary" data-export><i class="bi bi-download" aria-hidden="true"></i> Télécharger le dossier</button>' +
      '<button type="button" class="btn cadrage-btn-secondary" data-print><i class="bi bi-printer" aria-hidden="true"></i> Imprimer ou enregistrer en PDF</button></div>' +
      '<div class="cadrage-send-result" data-send-result role="status" aria-live="polite"></div></form>' +
      '<div class="cadrage-recap">' + blocks + "</div>";
  }

  function identityField(name, label, type, value, autocomplete, required) {
    return '<label class="cadrage-identity-field"><span>' + esc(label) + (required ? ' <abbr title="obligatoire">*</abbr>' : "") + '</span><input class="form-control" type="' + type +
      '" name="' + name + '" data-identity-field="' + name + '" autocomplete="' + autocomplete + '" value="' + esc(value || "") + '"' + (required ? " required" : "") + "></label>";
  }

  /* ---------- Navigation ---------- */

  function goTo(index, focus) {
    state.current = Math.min(Math.max(index, 0), RECAP);
    persist();
    if (state.current === RECAP) {
      renderRecap();
    } else {
      renderPalier(state.current);
    }
    refreshMeta();
    if (focus !== false) {
      var heading = panel.querySelector("h2");
      var header = document.querySelector(".premium-header");
      var offset = (header ? header.getBoundingClientRect().height : 110) + 28;
      var top = root.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top: Math.max(top, 0), behavior: "smooth" });
      if (heading) {
        heading.focus({ preventScroll: true });
      }
    }
  }

  /* ---------- Événements ---------- */

  function onFieldChange(event) {
    var t = event.target;
    var qid = t.getAttribute("data-q");
    var rerender = false;

    if (qid) {
      if (t.type === "checkbox") {
        var current = Array.isArray(state.answers[qid]) ? state.answers[qid] : [];
        state.answers[qid] = t.checked ? current.concat([t.value]) : current.filter(function (v) { return v !== t.value; });
      } else {
        state.answers[qid] = t.value;
      }
      rerender = dependsOn(qid);
    } else if (t.hasAttribute("data-q-other")) {
      state.answers[t.getAttribute("data-q-other") + "__autre"] = t.value;
    } else if (t.hasAttribute("data-q-row")) {
      var key = t.getAttribute("data-q-row");
      var obj = state.answers[key] && typeof state.answers[key] === "object" ? state.answers[key] : {};
      obj[t.getAttribute("data-row")] = t.value;
      state.answers[key] = obj;
    } else if (t.hasAttribute("data-atelier")) {
      state.atelier[t.getAttribute("data-atelier")] = t.checked;
    } else if (t.hasAttribute("data-identity-field")) {
      var field = t.getAttribute("data-identity-field");
      state.identity[field] = t.type === "checkbox" ? t.checked : t.value;
    } else {
      return;
    }

    if (rerender && state.current < RECAP) {
      var y = window.pageYOffset;
      renderPalier(state.current);
      window.scrollTo(0, y);
    }
    scheduleSave();
    refreshMeta();
  }

  function dependsOn(qid) {
    return paliers.some(function (p) {
      return p.sections.some(function (s) {
        return (s.when && s.when.q === qid) || s.questions.some(function (q) { return q.when && q.when.q === qid; });
      });
    });
  }

  function isChoice(el) {
    return el.type === "checkbox" || el.type === "radio" || el.tagName === "SELECT";
  }

  root.addEventListener("input", function (event) {
    if (!isChoice(event.target)) {
      onFieldChange(event);
    }
  });
  root.addEventListener("change", function (event) {
    if (isChoice(event.target)) {
      onFieldChange(event);
    }
  });

  root.addEventListener("click", function (event) {
    var goto = event.target.closest("[data-goto]");
    if (goto) {
      goTo(parseInt(goto.getAttribute("data-goto"), 10));
      return;
    }

    if (event.target.closest("[data-note-add]")) {
      var box = event.target.closest(".cadrage-notes");
      var text = box.querySelector("[data-note-text]");
      var type = box.querySelector("[data-note-type]");
      if (!text.value.trim()) {
        text.focus();
        return;
      }
      notesFor(paliers[state.current].id).push({ type: type.value, text: text.value.trim() });
      persist();
      var y = window.pageYOffset;
      renderPalier(state.current);
      window.scrollTo(0, y);
      var newText = panel.querySelector("[data-note-text]");
      if (newText) {
        newText.focus({ preventScroll: true });
      }
      return;
    }

    var del = event.target.closest("[data-note-del]");
    if (del) {
      notesFor(paliers[state.current].id).splice(parseInt(del.getAttribute("data-note-del"), 10), 1);
      persist();
      renderPalier(state.current);
      return;
    }

    if (event.target.closest("[data-export]")) {
      exportJson();
      return;
    }
    if (event.target.closest("[data-print]")) {
      window.print();
      return;
    }
    if (event.target.closest("[data-import]")) {
      root.querySelector("[data-import-file]").click();
      return;
    }
    if (event.target.closest("[data-ask]")) {
      if (state.current === RECAP) {
        goTo(RECAP - 1, false);
      }
      var form = panel.querySelector(".cadrage-notes");
      form.querySelector("[data-note-type]").value = "question";
      var area = form.querySelector("[data-note-text]");
      var hdr = document.querySelector(".premium-header");
      var y = form.getBoundingClientRect().top + window.pageYOffset - (hdr ? hdr.getBoundingClientRect().height : 110) - 16;
      window.scrollTo({ top: y, behavior: "smooth" });
      area.focus({ preventScroll: true });
      return;
    }
    if (event.target.closest("[data-reset]")) {
      if (window.confirm("Effacer toutes les réponses enregistrées sur cet appareil ? Téléchargez d'abord votre dossier si vous voulez le garder.")) {
        state = freshState();
        persist();
        goTo(0);
      }
    }
  });

  root.addEventListener("submit", function (event) {
    if (event.target.hasAttribute("data-identity")) {
      event.preventDefault();
      send(event.target);
    }
  });

  var importInput = root.querySelector("[data-import-file]");
  if (importInput) {
    importInput.addEventListener("change", function () {
      var file = importInput.files && importInput.files[0];
      if (!file) {
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        var data = null;
        try {
          data = normalize(JSON.parse(reader.result));
        } catch (error) {
          data = null;
        }
        if (!data) {
          window.alert("Ce fichier n'est pas un dossier de cadrage valide.");
          return;
        }
        state = data;
        persist();
        goTo(state.current);
      };
      reader.readAsText(file);
      importInput.value = "";
    });
  }

  /* ---------- Export et envoi ---------- */

  function exportJson() {
    persist();
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "dossier-cadrage-gwit-" + state.ref + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function plainText() {
    var lines = ["Dossier de cadrage de l'outil de gestion GWIT", "Référence : " + state.ref, ""];
    recapData().forEach(function (d, i) {
      lines.push("■ " + (i + 1) + ". " + d.palier.title);
      d.items.forEach(function (it) {
        lines.push("- " + it.q.label + (it.atelier ? " [à voir en atelier]" : ""));
        if (it.text) {
          lines.push("  " + it.text.replace(/\n/g, "\n  "));
        }
      });
      d.notes.forEach(function (n) {
        lines.push("• [" + noteLabel(n.type) + "] " + n.text);
      });
      lines.push("");
    });
    return lines.join("\n");
  }

  function summaryLine() {
    var answered = 0;
    var notes = 0;
    recapData().forEach(function (d) {
      answered += d.items.length;
      notes += d.notes.length;
    });
    return answered + " réponses, " + notes + " remarques";
  }

  function payload(message) {
    var id = state.identity;
    return {
      kind: "contact",
      name: (id.name || "").trim(),
      company: "GWIT",
      phone: (id.phone || "").trim(),
      email: (id.email || "").trim(),
      segment: "solutions-it",
      stage: (id.role || "").trim(),
      intent: "Cadrage de l'outil de gestion GWIT (" + state.ref + ")",
      objective: "Dossier de cadrage : " + summaryLine(),
      message: message,
      interests: [],
      consent: !!id.consent,
      source_page: window.location.href,
      referrer: document.referrer || "",
      user_agent: navigator.userAgent || "",
    };
  }

  function post(body) {
    return fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
      credentials: "same-origin",
    }).then(function (response) {
      if (!response.ok) {
        throw new Error("HTTP " + response.status);
      }
      return response;
    });
  }

  function mailtoLink() {
    var subject = "Dossier de cadrage de l'outil de gestion " + state.ref;
    var body = "Bonjour,\n\nVeuillez trouver ci-joint mon dossier de cadrage (" + summaryLine() + ").\n\n" + (state.identity.name || "");
    return "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  function send(form) {
    var result = form.querySelector("[data-send-result]");
    var button = form.querySelector("[data-send]");
    var id = state.identity;

    if (!(id.name || "").trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((id.email || "").trim())) {
      result.className = "cadrage-send-result is-error";
      result.textContent = "Indiquez votre nom et une adresse e-mail valide.";
      return;
    }
    if (!id.consent) {
      result.className = "cadrage-send-result is-error";
      result.textContent = "Cochez la case d'accord pour transmettre le dossier.";
      return;
    }

    button.disabled = true;
    result.className = "cadrage-send-result";
    result.textContent = "Envoi en cours…";

    var full = plainText();
    var short = "Dossier de cadrage " + state.ref + " (" + summaryLine() + "). Le dossier complet est transmis en pièce jointe par e-mail.";

    post(payload(full))
      .then(function () { return "full"; })
      .catch(function () {
        return post(payload(short)).then(function () { return "short"; });
      })
      .then(function (mode) {
        state.sent = new Date().toLocaleDateString("fr-FR");
        persist();
        refreshMeta();
        result.className = "cadrage-send-result is-success";
        if (mode === "full") {
          result.innerHTML = "Merci, votre dossier a bien été transmis à GWIT. Vous pouvez encore le compléter et le renvoyer à tout moment.";
        } else {
          exportJson();
          result.innerHTML = "Votre demande est enregistrée, mais le dossier complet était trop volumineux pour cet envoi. Il vient d'être téléchargé : " +
            '<a href="' + mailtoLink() + '">envoyez-le par e-mail à ' + CONTACT_EMAIL + "</a> en pièce jointe.";
        }
      })
      .catch(function () {
        exportJson();
        result.className = "cadrage-send-result is-error";
        result.innerHTML = "L'envoi en ligne n'a pas abouti. Votre dossier vient d'être téléchargé : " +
          '<a href="' + mailtoLink() + '">envoyez-le par e-mail à ' + CONTACT_EMAIL + "</a> en pièce jointe. Vos réponses restent enregistrées sur cet appareil.";
      })
      .then(function () {
        button.disabled = false;
      });
  }

  /* ---------- Démarrage ---------- */

  var resumedFrom = state.updated;
  goTo(state.current, false);
  if (resumedFrom) {
    setSaveStatus("Reprise de vos réponses du " + new Date(resumedFrom).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }));
  }
})();

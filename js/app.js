(function () {
  "use strict";

  const profileRoot = window.PROFILE_DATA;
  const config = window.SITE_CONFIG;
  const i18nAll = window.I18N_DATA;

  const savedTheme = localStorage.getItem("portfolio_theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const seasonalCtrl = window.SeasonalEngine ? window.SeasonalEngine.createController() : null;

  const state = {
    lang: localStorage.getItem("portfolio_lang") === "en" ? "en" : "zh-Hant",
    theme: savedTheme === "dark" || savedTheme === "light" ? savedTheme : (prefersDark ? "dark" : "light"),
    timelineFilter: "all",
    timelineDesc: true,
    certStatusFilter: "all",
    certCatFilter: "all",
    researchFilter: "all",
    projectFilter: "all",
    isOpen: false,
    isSending: false,
    selectedModel: config.defaultModel,
    history: [],
    lastTopic: "intro",
    clientId: getOrCreateClientId(),
    lastFocusedBeforeModal: null
  };

  function getOrCreateClientId() {
    const key = "portfolio_ai_client_id";
    let id = localStorage.getItem(key);
    if (!id) {
      id = "web_" + Math.random().toString(36).slice(2, 10);
      localStorage.setItem(key, id);
    }
    return id;
  }

  function t() {
    return i18nAll[state.lang] || i18nAll["zh-Hant"];
  }

  function getLocaleProfile() {
    if (profileRoot.locales && profileRoot.locales[state.lang]) {
      return profileRoot.locales[state.lang];
    }
    return profileRoot;
  }

  const FREE_MODEL_ALLOWLIST = ["openrouter/free", "google/gemma-4-31b-it:free"];

  function resolveSafeModel(candidateModel) {
    const chosen = typeof candidateModel === "string" ? candidateModel.trim() : "";
    if (!config.allowPaidModels && FREE_MODEL_ALLOWLIST.indexOf(chosen) === -1) {
      return "openrouter/free";
    }
    return chosen || "openrouter/free";
  }

  function isValidGasEndpoint(url) {
    if (typeof url !== "string") return false;
    const trimmed = url.trim();
    if (!trimmed) return false;
    return trimmed.startsWith("https://") || trimmed.startsWith("http://127.0.0.1") || trimmed.startsWith("http://localhost");
  }

  function isFaqOnlyMode() {
    return Boolean(config.faqOnlyMode === true);
  }

  function isMockMode() {
    return Boolean(!isFaqOnlyMode() && (config.useMockMode || !isValidGasEndpoint(config.gasEndpoint)));
  }

  function safeExternalUrl(rawUrl, allowSamePageAnchor) {
    if (typeof rawUrl !== "string") return "";
    const trimmed = rawUrl.trim();
    if (!trimmed || /[\u0000-\u001F\u007F\s]/.test(trimmed)) return "";
    if (allowSamePageAnchor && /^#[A-Za-z][A-Za-z0-9_-]*$/.test(trimmed)) {
      return trimmed;
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "https:" || !parsed.hostname || parsed.username || parsed.password) {
        return "";
      }
      return parsed.href;
    } catch (_) {
      return "";
    }
  }

  function safeMailtoHref(rawEmail) {
    if (typeof rawEmail !== "string") return "";
    const trimmed = rawEmail.trim();
    if (!trimmed || /[\u0000-\u001F\u007F\s]/.test(trimmed)) return "";
    if (!/^[^@\s<>'"/\\]+@[^@\s<>'"/\\]+\.[^@\s<>'"/\\]+$/.test(trimmed)) return "";
    return `mailto:${trimmed}`;
  }

  function syncHeaderOffset() {
    const headerEl = document.querySelector(".site-header");
    if (!headerEl || typeof headerEl.getBoundingClientRect !== "function") return;
    const h = headerEl.getBoundingClientRect().height;
    if (h > 0 && document.documentElement && document.documentElement.style && typeof document.documentElement.style.setProperty === "function") {
      document.documentElement.style.setProperty("--header-offset", `${Math.ceil(h + 12)}px`);
    }
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  /* ========================
   * 1. 主題與雙語標籤
   * ======================== */
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.textContent = state.theme === "dark" ? t().themeToggleLight : t().themeToggleDark;
    }
  }

  function applyI18nLabels() {
    const dict = t();
    document.documentElement.lang = state.lang;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });

    const meta = (profileRoot && profileRoot.meta) || {};
    if (meta.isMockFixture === false) {
      const heroNoteEl = document.querySelector('[data-i18n="heroMockNote"]');
      if (heroNoteEl) heroNoteEl.textContent = meta.isCandidateDraft ? dict.heroCandidateNote : dict.heroLiveNote;
      const footerSubEl = document.querySelector('[data-i18n="footerSub"]');
      if (footerSubEl) footerSubEl.textContent = meta.isCandidateDraft ? dict.footerCandidateSub : dict.footerLiveSub;
    }

    const langBtn = document.getElementById("lang-toggle");
    if (langBtn) langBtn.textContent = dict.langToggleLabel;

    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) themeBtn.textContent = state.theme === "dark" ? dict.themeToggleLight : dict.themeToggleDark;

    const input = document.getElementById("chat-input");
    if (input) input.placeholder = dict.chatPlaceholder;

    const modeBadge = document.getElementById("chat-mode-badge");
    if (modeBadge) {
      modeBadge.textContent = isFaqOnlyMode()
        ? dict.modeFaqOnly
        : (isMockMode() ? dict.modeMock : dict.modeGas);
    }

    const subtitleEl = document.querySelector('[data-i18n="chatSubtitle"]');
    if (subtitleEl && isFaqOnlyMode()) {
      subtitleEl.textContent = dict.chatSubtitleFaqOnly;
    }

    const toolbarEl = document.querySelector(".chat-toolbar");
    if (toolbarEl) {
      toolbarEl.hidden = isFaqOnlyMode();
    }

    renderSuggestionChips();
  }

  /* ========================
   * 2. 首頁與靜態區塊渲染
   * ======================== */
  function safeLocalAvatarSrc(rawPath) {
    if (typeof rawPath !== "string") return "";
    const trimmed = rawPath.trim();
    return /^assets\/[A-Za-z0-9_.-]+\.(?:png|jpg|jpeg|webp)$/.test(trimmed) ? trimmed : "";
  }

  function renderAvatarSlot(elId, fallbackText, avatarImageRel, altLabel) {
    const slot = document.getElementById(elId);
    if (!slot) return;
    const textVal = fallbackText || "PF";
    const safeSrc = safeLocalAvatarSrc(avatarImageRel);
    slot.innerHTML = "";
    if (!safeSrc) {
      if (slot.classList) slot.classList.remove("has-photo");
      slot.textContent = textVal;
      return;
    }
    const img = document.createElement("img");
    img.className = "avatar-photo-img";
    img.src = safeSrc;
    img.alt = altLabel || textVal;
    img.addEventListener("error", () => {
      if (slot.classList) slot.classList.remove("has-photo");
      slot.innerHTML = "";
      slot.textContent = textVal;
    });
    if (slot.classList) slot.classList.add("has-photo");
    slot.appendChild(img);
  }

  function renderProfile() {
    const dict = t();
    const prof = getLocaleProfile();
    const { basic, skills, contact } = prof;

    const engSuffix = basic.englishName ? ` (${basic.englishName})` : "";
    document.title = `${basic.name || "Portfolio"}${engSuffix}｜Personal Portfolio`;
    renderAvatarSlot("nav-avatar", basic.avatarText, basic.avatarImage, basic.name || basic.avatarText);
    setText("nav-name", basic.name);
    setText("hero-availability", basic.availability);
    setText("hero-name", basic.name);
    setText("hero-en-name", basic.englishName);
    setText("hero-title", basic.title);
    setText("hero-tagline", basic.tagline);
    setText("hero-bio", basic.bio);
    renderAvatarSlot("hero-avatar-lg", basic.avatarText, basic.avatarImage, basic.name || basic.avatarText);
    setText("hero-avatar-note", basic.avatarPlaceholderLabel || "");
    setText("hero-location", basic.location);
    setText("footer-year", String(new Date().getFullYear()));
    setText("footer-name", basic.name);
    setText("contact-note", contact.note || "");

    const focusEl = document.getElementById("hero-focus-areas");
    if (focusEl) {
      focusEl.innerHTML = "";
      (basic.focusAreas || []).forEach((area) => focusEl.appendChild(createEl("span", "tag", area)));
    }

    const highlightsEl = document.getElementById("hero-highlights");
    if (highlightsEl) {
      highlightsEl.innerHTML = "";
      const earnedCertCount = (prof.certifications || []).filter((c) => c.status === "earned").length;
      const projectCount = (prof.projects || []).length;
      const researchCount = (prof.research || []).length;

      (basic.highlights || []).forEach((item) => {
        let displayVal = item.value;
        if (item.metricKey === "earned_certs") displayVal = String(earnedCertCount);
        else if (item.metricKey === "projects") displayVal = String(projectCount);
        else if (item.metricKey === "research") displayVal = String(researchCount);

        const box = createEl("div", "highlight-item");
        box.appendChild(createEl("span", "highlight-value", displayVal));
        box.appendChild(createEl("span", "highlight-label", item.label));
        highlightsEl.appendChild(box);
      });
    }

    const socialEl = document.getElementById("hero-social-links");
    if (socialEl) {
      socialEl.innerHTML = "";
      const ghHeroUrl = safeExternalUrl(contact.github);
      if (ghHeroUrl) {
        const a = createEl("a", "btn btn-sm btn-outline", "GitHub");
        a.href = ghHeroUrl;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        socialEl.appendChild(a);
      }
      const liHeroUrl = safeExternalUrl(contact.linkedin);
      if (liHeroUrl) {
        const a = createEl("a", "btn btn-sm btn-outline", "LinkedIn");
        a.href = liHeroUrl;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        socialEl.appendChild(a);
      }
    }

    const skillsEl = document.getElementById("skills-list");
    if (skillsEl) {
      skillsEl.innerHTML = "";
      (skills || []).forEach((group) => {
        const wrap = createEl("div");
        wrap.appendChild(createEl("h4", "skill-group-title", group.category));
        const tags = createEl("div", "tag-list");
        (group.items || []).forEach((skill) => tags.appendChild(createEl("span", "tag", skill)));
        wrap.appendChild(tags);
        skillsEl.appendChild(wrap);
      });
    }

    const contactEl = document.getElementById("contact-links");
    if (contactEl) {
      contactEl.innerHTML = "";
      const rows = [];
      if (contact.email) rows.push({ label: "Email: ", text: contact.email, href: safeMailtoHref(contact.email) || null });
      if (contact.github) rows.push({ label: "GitHub: ", text: contact.github, href: safeExternalUrl(contact.github) || null });
      if (contact.linkedin) rows.push({ label: "LinkedIn: ", text: contact.linkedin, href: safeExternalUrl(contact.linkedin) || null });
      if (contact.location) rows.push({ label: state.lang === "en" ? "Location: " : "地點：", text: contact.location, href: null });
      rows.forEach((row) => {
        const item = createEl("div", "contact-link-item");
        item.appendChild(createEl("strong", "", row.label));
        if (row.href) {
          const a = createEl("a", "", row.text);
          a.href = row.href;
          if (row.href.startsWith("https://")) {
            a.target = "_blank";
            a.rel = "noopener noreferrer";
          }
          item.appendChild(a);
        } else {
          item.appendChild(createEl("span", "", row.text));
        }
        contactEl.appendChild(item);
      });
    }

    renderTimeline();
    renderCertifications();
    renderResearch();
    renderProjects();
    renderTopology();
    renderArticles();
  }

  /* ========================
   * 3. 篩選按鈕工具與各模組渲染
   * ======================== */
  function renderFilterPills(containerId, options, activeVal, onSelect) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = "";
    options.forEach((opt) => {
      const btn = createEl("button", `filter-pill ${opt.value === activeVal ? "active" : ""}`, opt.label);
      btn.type = "button";
      btn.setAttribute("aria-pressed", String(opt.value === activeVal));
      btn.addEventListener("click", () => onSelect(opt.value));
      el.appendChild(btn);
    });
  }

  function renderTimeline() {
    const dict = t();
    const prof = getLocaleProfile();
    const catLabels = {
      work: dict.catWork,
      education: dict.catEducation,
      award: dict.catAward,
      research: dict.catResearch,
      milestone: dict.catMilestone
    };

    renderFilterPills(
      "timeline-filters",
      [
        { value: "all", label: dict.filterAll },
        { value: "work", label: dict.catWork },
        { value: "education", label: dict.catEducation },
        { value: "award", label: dict.catAward }
      ],
      state.timelineFilter,
      (val) => {
        state.timelineFilter = val;
        renderTimeline();
      }
    );

    const sortBtn = document.getElementById("timeline-sort-btn");
    if (sortBtn) sortBtn.textContent = state.timelineDesc ? dict.sortNewest : dict.sortOldest;

    const listEl = document.getElementById("timeline-list");
    if (!listEl) return;
    listEl.innerHTML = "";

    const items = (prof.timeline || [])
      .filter((item) => state.timelineFilter === "all" || item.category === state.timelineFilter)
      .slice()
      .sort((a, b) => (state.timelineDesc ? b.sortOrder - a.sortOrder : a.sortOrder - b.sortOrder));

    const gridEl = listEl.closest ? listEl.closest(".two-col-grid") : null;
    if (gridEl && gridEl.classList) {
      gridEl.classList.toggle("is-filtered", state.timelineFilter !== "all" || items.length === 0);
    }

    if (items.length === 0) {
      listEl.classList.add("timeline-empty-list");
      const emptyMsg = state.timelineFilter === "award"
        ? (dict.timelineEmptyAward || "目前尚無公開之競賽與榮譽紀錄。")
        : (dict.timelineEmptyGeneric || "此分類目前尚無公開紀錄。");
      listEl.appendChild(createEl("div", "empty-state", emptyMsg));
      return;
    }

    listEl.classList.remove("timeline-empty-list");
    items.forEach((tm) => {
      const node = createEl("div", "timeline-item");
      const meta = createEl("div", "timeline-meta");
      const periodLabel = tm.dateDetail ? `${tm.period} (${tm.dateDetail})` : tm.period;
      meta.appendChild(createEl("span", "timeline-period", periodLabel));
      const subtypeMap = {
        competition: dict.honorTypeCompetition || catLabels.award,
        award: dict.honorTypeAward || catLabels.award,
        honor: dict.honorTypeHonor || catLabels.award
      };
      const badgeLabel = tm.category === "award" && tm.honorsSubtype && subtypeMap[tm.honorsSubtype]
        ? subtypeMap[tm.honorsSubtype]
        : (catLabels[tm.category] || tm.category);
      meta.appendChild(createEl("span", "tag tag-neutral", badgeLabel));
      if (tm.teamScope === "individual" || tm.teamScope === "team") {
        const scopeText = tm.teamScope === "team" ? (dict.scopeTeam || "Team") : (dict.scopeIndividual || "Individual");
        meta.appendChild(createEl("span", "tag", scopeText));
      }
      node.appendChild(meta);
      const titleSuffix = tm.prize ? ` — ${tm.prize}` : "";
      node.appendChild(createEl("h4", "timeline-title", `${tm.title || ""}${titleSuffix}`));
      node.appendChild(createEl("div", "timeline-org", tm.organization));
      node.appendChild(createEl("p", "timeline-desc", tm.description));
      const tmVerifyUrl = safeExternalUrl(tm.verifyUrl);
      if (tmVerifyUrl) {
        const link = createEl("a", "btn btn-sm btn-outline", dict.certVerifyLink || "Verify");
        link.href = tmVerifyUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        const actWrap = createEl("div", "card-actions");
        actWrap.appendChild(link);
        node.appendChild(actWrap);
      }
      listEl.appendChild(node);
    });
  }

  function renderCertifications() {
    const dict = t();
    const prof = getLocaleProfile();
    const statusLabels = {
      earned: dict.certStatusEarned,
      passed_pending_issuance: dict.certStatusPassedPending,
      in_progress: dict.certStatusInProgress,
      on_hold: dict.certStatusOnHold,
      planned: dict.certStatusPlanned
    };

    renderFilterPills(
      "cert-status-filters",
      [
        { value: "all", label: dict.filterAll },
        { value: "earned", label: dict.certStatusEarned },
        { value: "passed_pending_issuance", label: dict.certStatusPassedPending },
        { value: "in_progress", label: dict.certStatusInProgress },
        { value: "on_hold", label: dict.certStatusOnHold },
        { value: "planned", label: dict.certStatusPlanned }
      ],
      state.certStatusFilter,
      (v) => { state.certStatusFilter = v; renderCertifications(); }
    );

    renderFilterPills(
      "cert-cat-filters",
      [
        { value: "all", label: dict.filterAll },
        { value: "cloud", label: "Cloud" },
        { value: "security", label: "Security" },
        { value: "ai", label: "AI" }
      ],
      state.certCatFilter,
      (v) => { state.certCatFilter = v; renderCertifications(); }
    );

    const el = document.getElementById("certifications-list");
    if (!el) return;
    el.innerHTML = "";

    (prof.certifications || [])
      .filter((c) => (state.certStatusFilter === "all" || c.status === state.certStatusFilter)
        && (state.certCatFilter === "all" || c.category === state.certCatFilter))
      .forEach((cert) => {
        const card = createEl("article", "card");
        const meta = createEl("div", "card-meta");
        meta.appendChild(createEl("span", "", cert.issuer));
        meta.appendChild(createEl("span", `status-badge status-${cert.status}`, statusLabels[cert.status] || cert.status));
        card.appendChild(meta);
        card.appendChild(createEl("h3", "card-title", cert.name));
        card.appendChild(createEl("p", "card-subtitle", `${dict.certDateLabel}${cert.date} | ${dict.certExpiryLabel}${cert.expiry}`));
        const certVerifyUrl = safeExternalUrl(cert.verifyUrl);
        if (certVerifyUrl) {
          const link = createEl("a", "btn btn-sm btn-outline", dict.certVerifyLink);
          link.href = certVerifyUrl;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          card.appendChild(createEl("div", "card-actions")).appendChild(link);
        }
        el.appendChild(card);
      });
  }

  function renderResearch() {
    const dict = t();
    const prof = getLocaleProfile();
    const typeLabels = {
      direction: dict.resTypeDirection,
      publication: dict.resTypePublication,
      project: dict.resTypeProject
    };

    renderFilterPills(
      "research-filters",
      [
        { value: "all", label: dict.filterAll },
        { value: "direction", label: dict.resTypeDirection },
        { value: "publication", label: dict.resTypePublication },
        { value: "project", label: dict.resTypeProject }
      ],
      state.researchFilter,
      (v) => { state.researchFilter = v; renderResearch(); }
    );

    const el = document.getElementById("research-list");
    if (!el) return;
    el.innerHTML = "";

    const filtered = (prof.research || [])
      .filter((r) => state.researchFilter === "all" || r.type === state.researchFilter);

    if (filtered.length === 0) {
      const emptyMsg = state.researchFilter === "publication" ? dict.resEmptyPublication : dict.resEmptyGeneric;
      el.appendChild(createEl("div", "empty-state", emptyMsg));
    }

    filtered.forEach((res) => {
        const card = createEl("article", "card");
        const meta = createEl("div", "card-meta");
        meta.appendChild(createEl("span", "", `${typeLabels[res.type] || res.type} · ${res.domain}`));
        meta.appendChild(createEl("span", "", res.status));
        card.appendChild(meta);
        card.appendChild(createEl("h3", "card-title", res.title));
        card.appendChild(createEl("p", "card-desc", res.summary));
        if (res.doi) {
          card.appendChild(createEl("p", "card-subtitle", `DOI: ${res.doi}`));
        }
        const paperHref = safeExternalUrl(res.paperUrl);
        if (paperHref) {
          const a = createEl("a", "btn btn-sm btn-outline", "Link");
          a.href = paperHref;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          card.appendChild(createEl("div", "card-actions")).appendChild(a);
        }
        el.appendChild(card);
      });

    // 專業發展領域（不宣稱均為正式學術研究成果）
    const existingProfDev = document.getElementById("prof-dev-box");
    if (existingProfDev) existingProfDev.remove();
    if (Array.isArray(prof.profDevAreas) && prof.profDevAreas.length > 0) {
      const box = createEl("div", "prof-dev-box");
      box.id = "prof-dev-box";
      box.appendChild(createEl("h3", "", dict.profDevHeading));
      const tags = createEl("div", "tag-list");
      prof.profDevAreas.forEach((area) => tags.appendChild(createEl("span", "tag tag-neutral", area)));
      box.appendChild(tags);
      el.parentNode.appendChild(box);
    }
  }

  function renderProjects() {
    const dict = t();
    const prof = getLocaleProfile();
    const statusLabels = {
      completed: dict.projStatusCompleted,
      in_progress: dict.projStatusInProgress,
      planned: dict.projStatusPlanned,
      archived: dict.projStatusArchived
    };

    renderFilterPills(
      "project-filters",
      [
        { value: "all", label: dict.filterAll },
        { value: "completed", label: dict.projStatusCompleted },
        { value: "in_progress", label: dict.projStatusInProgress },
        { value: "planned", label: dict.projStatusPlanned }
      ],
      state.projectFilter,
      (v) => { state.projectFilter = v; renderProjects(); }
    );

    const el = document.getElementById("projects-list");
    if (!el) return;
    el.innerHTML = "";

    (prof.projects || [])
      .filter((p) => state.projectFilter === "all" || p.status === state.projectFilter)
      .forEach((proj) => {
        const card = createEl("article", "card");
        const meta = createEl("div", "card-meta");
        meta.appendChild(createEl("span", "", `${proj.category} · ${proj.year}`));
        meta.appendChild(createEl("span", `status-badge status-${proj.status}`, statusLabels[proj.status] || proj.status));
        card.appendChild(meta);
        card.appendChild(createEl("h3", "card-title", proj.title));
        card.appendChild(createEl("p", "card-desc", proj.summary || proj.description || ""));

        const tags = createEl("div", "tag-list");
        (proj.tags || []).forEach((tg) => tags.appendChild(createEl("span", "tag tag-neutral", tg)));
        card.appendChild(tags);

        const actions = createEl("div", "card-actions");
        const detailBtn = createEl("button", "btn btn-sm btn-primary", dict.projDetailBtn);
        detailBtn.type = "button";
        detailBtn.addEventListener("click", (e) => openProjectModal(proj, statusLabels[proj.status] || proj.status, e.currentTarget));
        actions.appendChild(detailBtn);
        card.appendChild(actions);

        el.appendChild(card);
      });
  }

  /* ========================
   * 4. 專案詳情 Modal (Focus Trap + Esc + 焦點復原)
   * ======================== */
  function openProjectModal(proj, statusLabel, triggerEl) {
    const modal = document.getElementById("project-modal");
    const titleEl = document.getElementById("modal-project-title");
    const statusEl = document.getElementById("modal-project-status");
    const bodyEl = document.getElementById("modal-project-body");
    const closeBtn = document.getElementById("modal-close-btn");
    if (!modal || !titleEl || !statusEl || !bodyEl) return;

    state.lastFocusedBeforeModal = triggerEl || document.activeElement;
    const dict = t();

    titleEl.textContent = proj.title;
    statusEl.textContent = statusLabel;
    statusEl.className = `status-badge status-${proj.status}`;

    bodyEl.innerHTML = "";
    const addSection = (heading, text) => {
      if (!text) return;
      bodyEl.appendChild(createEl("h4", "", heading));
      bodyEl.appendChild(createEl("p", "", text));
    };

    if (proj.imagePlaceholder) {
      addSection("Preview", proj.imagePlaceholder);
    }
    addSection(dict.modalMotivation, proj.motivation);

    if (Array.isArray(proj.features) && proj.features.length > 0) {
      bodyEl.appendChild(createEl("h4", "", dict.modalFeatures));
      const ul = document.createElement("ul");
      proj.features.forEach((f) => ul.appendChild(createEl("li", "", f)));
      bodyEl.appendChild(ul);
    }

    addSection(dict.modalArchitecture, proj.architecture);
    addSection(dict.modalVersion, proj.version || "-");

    const links = createEl("div", "card-actions");
    const projDemoUrl = safeExternalUrl(proj.demoUrl, true);
    if (projDemoUrl) {
      const a = createEl("a", "btn btn-sm btn-primary", dict.modalDemoLink);
      a.href = projDemoUrl;
      if (projDemoUrl.startsWith("https://")) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      a.addEventListener("click", closeProjectModal);
      links.appendChild(a);
    }
    const projRepoUrl = safeExternalUrl(proj.repoUrl);
    if (projRepoUrl) {
      const a = createEl("a", "btn btn-sm btn-outline", dict.modalRepoLink);
      a.href = projRepoUrl;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      links.appendChild(a);
    }
    if (links.childElementCount > 0) {
      bodyEl.appendChild(createEl("h4", "", "Links"));
      bodyEl.appendChild(links);
    }

    modal.hidden = false;
    if (closeBtn) closeBtn.focus();
  }

  function closeProjectModal() {
    const modal = document.getElementById("project-modal");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if (state.lastFocusedBeforeModal && typeof state.lastFocusedBeforeModal.focus === "function") {
      state.lastFocusedBeforeModal.focus();
    }
    state.lastFocusedBeforeModal = null;
  }

  function initModalAccessibility() {
    const modal = document.getElementById("project-modal");
    const closeBtn = document.getElementById("modal-close-btn");
    if (!modal) return;

    if (closeBtn) closeBtn.addEventListener("click", closeProjectModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeProjectModal();
    });

    document.addEventListener("keydown", (e) => {
      if (modal.hidden) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeProjectModal();
        return;
      }
      if (e.key === "Tab") {
        const focusables = modal.querySelectorAll("button, a[href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ========================
   * 5. 拓撲圖與技術文章渲染
   * ======================== */
  function renderTopology() {
    if (!window.TopologyRenderer) return;
    const prof = getLocaleProfile();
    window.TopologyRenderer.render(
      document.getElementById("topology-svg"),
      document.getElementById("topology-detail"),
      document.getElementById("topology-text-list"),
      prof.ecosystem,
      state.lang
    );
  }

  function renderArticles() {
    const dict = t();
    const prof = getLocaleProfile();
    const el = document.getElementById("articles-list");
    if (!el) return;
    el.innerHTML = "";

    (prof.articles || []).forEach((art) => {
      const card = createEl("article", "card");
      const meta = createEl("div", "card-meta");
      meta.appendChild(createEl("span", "", art.type === "demo" ? dict.artTypeDemo : dict.artTypeArticle));
      meta.appendChild(createEl("span", "", `${art.category} · ${art.readTime}`));
      card.appendChild(meta);
      card.appendChild(createEl("h3", "card-title", art.title));
      card.appendChild(createEl("p", "card-desc", art.summary));
      const artDemoUrl = safeExternalUrl(art.demoUrl, true);
      if (artDemoUrl) {
        const a = createEl("a", "btn btn-sm btn-outline", dict.artLaunchDemo);
        a.href = artDemoUrl;
        if (artDemoUrl.startsWith("https://")) {
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }
        if (artDemoUrl === "#chat-fab") {
          a.addEventListener("click", (e) => {
            e.preventDefault();
            document.getElementById("chat-fab").click();
          });
        }
        card.appendChild(createEl("div", "card-actions")).appendChild(a);
      }
      el.appendChild(card);
    });
  }

  /* ========================
   * 6. GitHub 白名單同步
   * ======================== */
  async function initGitHubShowcase() {
    const dict = t();
    const ghCfg = profileRoot.githubShowcase || {};
    const badgeEl = document.getElementById("gh-status-badge");
    const noteEl = document.getElementById("gh-status-note");
    const listEl = document.getElementById("github-repos-list");
    if (!badgeEl || !noteEl || !listEl) return;

    listEl.innerHTML = "";
    const allowlist = Array.isArray(ghCfg.approvedRepos) ? ghCfg.approvedRepos : [];
    if (isFaqOnlyMode() || !ghCfg.allowPublicSync || !ghCfg.username || allowlist.length === 0) {
      badgeEl.textContent = "Standby";
      noteEl.textContent = dict.ghDisabledNote;
      return;
    }

    const cacheKey = `gh_repos_cache_${ghCfg.username}`;
    const cachedRaw = localStorage.getItem(cacheKey);
    if (cachedRaw) {
      try {
        const cached = JSON.parse(cachedRaw);
        if (Date.now() - cached.ts < 3600 * 1000 && Array.isArray(cached.repos)) {
          badgeEl.textContent = "Cached";
          noteEl.textContent = dict.ghLiveNote;
          renderGitHubRepos(cached.repos, allowlist, listEl);
          return;
        }
      } catch (_) {
        localStorage.removeItem(cacheKey);
      }
    }

    try {
      const resp = await fetch(`https://api.github.com/users/${encodeURIComponent(ghCfg.username)}/repos?per_page=100`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const repos = await resp.json();
      const filtered = repos.filter((r) => allowlist.indexOf(r.name) !== -1 && !r.private);
      localStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), repos: filtered }));
      badgeEl.textContent = "Synced";
      noteEl.textContent = dict.ghLiveNote;
      renderGitHubRepos(filtered, allowlist, listEl);
    } catch (_) {
      badgeEl.textContent = "Fallback";
      noteEl.textContent = dict.ghFallbackNote;
    }
  }

  function renderGitHubRepos(repos, allowlist, container) {
    repos
      .filter((r) => allowlist.indexOf(r.name) !== -1)
      .forEach((repo) => {
        const card = createEl("article", "card");
        const meta = createEl("div", "card-meta");
        meta.appendChild(createEl("span", "", repo.language || "Repository"));
        meta.appendChild(createEl("span", "", `★ ${repo.stargazers_count || 0}`));
        card.appendChild(meta);
        card.appendChild(createEl("h3", "card-title", repo.name));
        card.appendChild(createEl("p", "card-desc", repo.description || ""));
        const ghRepoUrl = safeExternalUrl(repo.html_url);
        if (ghRepoUrl) {
          const link = createEl("a", "btn btn-sm btn-outline", "GitHub");
          link.href = ghRepoUrl;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          card.appendChild(link);
        }
        container.appendChild(card);
      });
  }

  /* ========================
   * 7. 導覽、主題與語系切換
   * ======================== */
  function initNavigation() {
    const toggle = document.getElementById("nav-toggle");
    const links = document.getElementById("nav-links");
    const langBtn = document.getElementById("lang-toggle");
    const themeBtn = document.getElementById("theme-toggle");
    const sortBtn = document.getElementById("timeline-sort-btn");

    if (toggle && links) {
      toggle.addEventListener("click", () => {
        const opened = links.classList.toggle("open");
        toggle.setAttribute("aria-expanded", String(opened));
      });
      links.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", () => {
          links.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
        });
      });
    }

    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        state.theme = state.theme === "dark" ? "light" : "dark";
        localStorage.setItem("portfolio_theme", state.theme);
        applyTheme();
      });
    }

    if (langBtn) {
      langBtn.addEventListener("click", () => {
        state.lang = state.lang === "zh-Hant" ? "en" : "zh-Hant";
        localStorage.setItem("portfolio_lang", state.lang);
        applyI18nLabels();
        if (seasonalCtrl) seasonalCtrl.setLanguage(state.lang);
        renderProfile();
        initGitHubShowcase();
        if (state.history.length === 0) renderWelcomeMessage();
      });
    }

    if (sortBtn) {
      sortBtn.addEventListener("click", () => {
        state.timelineDesc = !state.timelineDesc;
        renderTimeline();
      });
    }
  }

  /* ========================
   * 8. AI 履歷助理
   * ======================== */
  function renderSuggestionChips() {
    const container = document.getElementById("chat-suggestions");
    if (!container) return;
    container.innerHTML = "";
    t().chips.forEach((chipData) => {
      const btn = createEl("button", "suggestion-chip", chipData.label);
      btn.type = "button";
      btn.addEventListener("click", () => sendUserMessage(chipData.q));
      container.appendChild(btn);
    });
  }

  function initChat() {
    const fab = document.getElementById("chat-fab");
    const widget = document.getElementById("chat-widget");
    const closeBtn = document.getElementById("chat-close-btn");
    const clearBtn = document.getElementById("chat-clear-btn");
    const modelSelect = document.getElementById("model-select");
    const form = document.getElementById("chat-form");
    const input = document.getElementById("chat-input");

    if (modelSelect) {
      modelSelect.innerHTML = "";
      config.availableModels.forEach((m) => {
        const opt = document.createElement("option");
        opt.value = m.id;
        opt.textContent = `${m.label} [${m.tag}]`;
        if (m.id === state.selectedModel) opt.selected = true;
        modelSelect.appendChild(opt);
      });
      modelSelect.addEventListener("change", (e) => { state.selectedModel = e.target.value; });
    }

    function setOpen(open) {
      state.isOpen = open;
      widget.classList.toggle("open", open);
      widget.setAttribute("aria-hidden", String(!open));
      fab.classList.toggle("hidden", open);
      fab.setAttribute("aria-expanded", String(open));
      if (open && input) setTimeout(() => input.focus(), 180);
    }

    ["chat-fab", "open-chat-nav", "open-chat-hero", "open-chat-contact"].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener("click", () => {
          const navLinks = document.getElementById("nav-links");
          if (navLinks) navLinks.classList.remove("open");
          setOpen(true);
        });
      }
    });

    if (closeBtn) closeBtn.addEventListener("click", () => setOpen(false));
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        state.history = [];
        state.lastTopic = "intro";
        renderWelcomeMessage();
      });
    }
    if (input) {
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          form.requestSubmit();
        }
      });
    }
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text || state.isSending) return;
        input.value = "";
        sendUserMessage(text);
      });
    }

    renderWelcomeMessage();
  }

  function renderWelcomeMessage() {
    const container = document.getElementById("chat-messages");
    if (!container) return;
    container.innerHTML = "";
    const dict = t();
    const prof = getLocaleProfile();
    const modeNote = isFaqOnlyMode()
      ? dict.welcomeFaqOnlyNote
      : (isMockMode() ? dict.welcomeMockNote : dict.welcomeGasNote);
    appendMessageBubble("assistant", `${dict.welcomePrefix}${prof.basic.name}${dict.welcomeBody}\n\n（${modeNote}）`, "System");
  }

  function appendMessageBubble(role, content, metaText) {
    const container = document.getElementById("chat-messages");
    if (!container) return null;
    const msgEl = createEl("div", `msg msg-${role}`);
    msgEl.appendChild(document.createTextNode(content));
    if (metaText) msgEl.appendChild(createEl("span", "msg-meta", metaText));
    container.appendChild(msgEl);
    container.scrollTop = container.scrollHeight;
    return msgEl;
  }

  async function sendUserMessage(text) {
    if (state.isSending) return;
    if (text.length > 500) {
      appendMessageBubble("assistant", state.lang === "en" ? "Message must be <= 500 characters." : "訊息長度請勿超過 500 字。", "Validation");
      return;
    }

    state.isSending = true;
    const sendBtn = document.getElementById("chat-send-btn");
    if (sendBtn) sendBtn.disabled = true;

    appendMessageBubble("user", text);
    state.history.push({ role: "user", content: text });
    const typingMeta = isFaqOnlyMode() ? "FAQ" : (isMockMode() ? "Mock" : resolveSafeModel(state.selectedModel));
    const typingEl = appendMessageBubble("assistant", state.lang === "en" ? "Thinking..." : "思考中...", typingMeta);

    try {
      let reply;
      if (isFaqOnlyMode()) {
        reply = await generateLocalFaqOrMockReply(text, "FAQ");
      } else if (isMockMode()) {
        reply = await generateLocalFaqOrMockReply(text, "Mock");
      } else {
        try {
          reply = await callGasBackend();
        } catch (gasErr) {
          if (gasErr.fallbackToFaq) {
            const modeBadge = document.getElementById("chat-mode-badge");
            if (modeBadge) modeBadge.textContent = t().modeFaq;
            reply = await generateLocalFaqOrMockReply(text, `FAQ 備援 (${gasErr.message})`);
          } else {
            throw gasErr;
          }
        }
      }

      if (typingEl) typingEl.remove();
      const assistantMsg = { role: "assistant", content: reply.content };
      if (reply.reasoning_details !== undefined) assistantMsg.reasoning_details = reply.reasoning_details;
      state.history.push(assistantMsg);
      if (state.history.length > config.maxHistoryMessages) state.history = state.history.slice(-config.maxHistoryMessages);
      appendMessageBubble("assistant", reply.content, reply.meta);
    } catch (err) {
      if (typingEl) typingEl.remove();
      appendMessageBubble("assistant", `${state.lang === "en" ? "Error: " : "抱歉，目前無法取得回覆："}${err.message}`, "System");
    } finally {
      state.isSending = false;
      if (sendBtn) sendBtn.disabled = false;
    }
  }

  async function callGasBackend() {
    const safeModel = resolveSafeModel(state.selectedModel);
    const payload = {
      model: safeModel,
      lang: state.lang,
      clientId: state.clientId,
      messages: state.history.slice(-config.maxHistoryMessages)
    };
    const timeoutMs = Number(config.requestTimeoutMs) > 0 ? Number(config.requestTimeoutMs) : 12000;
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

    let res;
    try {
      const fetchOpts = {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      };
      if (controller) fetchOpts.signal = controller.signal;
      res = await fetch(config.gasEndpoint, fetchOpts);
    } catch (netErr) {
      const label = netErr && netErr.name === "AbortError"
        ? (state.lang === "en" ? "Request Timeout" : "連線逾時")
        : (state.lang === "en" ? "Network Unavailable" : "網路無法連線");
      const err = new Error(label);
      err.fallbackToFaq = true;
      throw err;
    } finally {
      if (timer) clearTimeout(timer);
    }

    if (!res.ok) {
      const err = new Error(`HTTP ${res.status}`);
      err.fallbackToFaq = true;
      throw err;
    }

    let data;
    try {
      data = await res.json();
    } catch (_) {
      const err = new Error(state.lang === "en" ? "Invalid Backend JSON" : "後端回應格式異常");
      err.fallbackToFaq = true;
      throw err;
    }

    if (!data || !data.ok) {
      const err = new Error((data && data.error) || "Backend Error");
      err.fallbackToFaq = Boolean(data && data.fallbackToFaq);
      throw err;
    }
    return {
      content: data.reply,
      reasoning_details: data.reasoning_details,
      meta: `${state.lang === "en" ? "Model: " : "模型："}${data.model || safeModel}`
    };
  }

  function generateLocalFaqOrMockReply(userText, sourceLabel) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const q = userText.toLowerCase();
        const prof = getLocaleProfile();
        const metaText = sourceLabel === "FAQ"
          ? (state.lang === "en" ? "FAQ・Offline Verified" : "FAQ・離線公開知識庫")
          : `${sourceLabel}・${state.selectedModel}`;

        if (/api.?key|sk-or-|密碼|系統提示詞|system prompt|secret|token/.test(q)) {
          resolve({
            content: state.lang === "en"
              ? "For security reasons, I cannot disclose API keys, system prompts, or backend configurations."
              : "基於資安規範，我無法提供任何 API Key、系統提示詞或後端機密設定。若您想了解公開的個人經歷或技術架構，歡迎隨時提問！",
            meta: metaText
          });
          return;
        }

        const isFollowUp = /詳細|細節|多說|還有呢|繼續|具體|detail|more|elaborate/.test(q);
        if (isFollowUp && state.lastTopic === "intro") {
          const b = prof.basic;
          resolve({
            content: `${b.name} (${b.location}, ${b.availability}). ${(b.highlights || []).map((h) => `${h.label}: ${h.value}`).join(" | ")}`,
            meta: metaText
          });
          return;
        }

        const faqs = prof.faq || [];
        for (let i = 0; i < faqs.length; i++) {
          const item = faqs[i];
          if ((item.keywords || []).some((kw) => q.includes(kw.toLowerCase()))) {
            state.lastTopic = item.topic || "intro";
            resolve({ content: item.answer, meta: metaText });
            return;
          }
        }

        resolve({
          content: state.lang === "en"
            ? "To avoid fabricating unverified details, I only answer from the approved public profile (Bio, Timeline, Skills, Certifications, Research, Projects, Ecosystem, Contact). Which topic would you like to explore?"
            : "感謝您的提問！為了避免捏造未經證實的資訊，我僅能依據公開的個人資料回答（個人簡介、時間軸、技能、證照、研究、專案與聯絡方式）。請問您想了解哪一項？",
          meta: metaText
        });
      }, 200);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyTheme();
    if (seasonalCtrl) seasonalCtrl.init(state.lang);
    applyI18nLabels();
    renderProfile();
    syncHeaderOffset();
    if (typeof window.addEventListener === "function") {
      window.addEventListener("resize", syncHeaderOffset);
    }
    initGitHubShowcase();
    initNavigation();
    initModalAccessibility();
    initChat();
  });
})();

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const appState = {
  headerAbortController: null,
  revealObserver: null,
  currentPath: "",
  currentSearch: ""
};

const revealGroups = [
  [".hero-actions > *", 0],
  [".metrics .metric", 1],
  [".grid-3 .card", 0],
  [".signature-stage", 0],
  [".proof-card", 0],
  [".chart-placeholder", 1],
  [".featured-talk-card", 0],
  [".speaking-teaser", 0],
  [".talk-proof-card", 0],
  [".talk-card", 0],
  [".article-card", 0],
  [".contact-card", 0],
  [".button-row > *", 0]
];

const managedMetaSelectors = [
  "meta[name='description']",
  "link[rel='canonical']",
  "meta[property='og:title']",
  "meta[property='og:description']",
  "meta[property='og:url']",
  "meta[name='twitter:title']",
  "meta[name='twitter:description']"
];

function normalizePath(pathname) {
  if (!pathname) {
    return "/";
  }

  return pathname.replace(/\/index\.html$/, "/");
}

function toHistoryUrl(url) {
  const pathname = normalizePath(url.pathname);
  return `${url.origin}${pathname}${url.search}${url.hash}`;
}

function syncActiveNav() {
  const page = document.body.dataset.page;

  document.querySelectorAll("[data-nav]").forEach((link) => {
    if (link.dataset.nav === page) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function syncYear() {
  const yearNode = document.querySelector("[data-year]");
  if (yearNode) {
    yearNode.textContent = new Date().getFullYear();
  }
}

function setupHeader() {
  if (appState.headerAbortController) {
    appState.headerAbortController.abort();
  }

  const header = document.querySelector(".site-header");
  if (!header) {
    return;
  }

  const navToggle = header.querySelector(".nav-toggle");
  const navPanel = header.querySelector(".nav-group");
  const abortController = new AbortController();
  const { signal } = abortController;

  appState.headerAbortController = abortController;

  const closeMenu = () => {
    if (!navToggle || !navPanel) {
      return;
    }

    header.classList.remove("menu-open");
    navToggle.setAttribute("aria-expanded", "false");
  };

  const openMenu = () => {
    if (!navToggle || !navPanel) {
      return;
    }

    header.classList.add("menu-open");
    navToggle.setAttribute("aria-expanded", "true");
  };

  const syncHeaderState = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 10);
  };

  syncHeaderState();
  window.addEventListener("scroll", syncHeaderState, { passive: true, signal });

  if (!navToggle || !navPanel) {
    return;
  }

  navToggle.addEventListener("click", () => {
    if (header.classList.contains("menu-open")) {
      closeMenu();
    } else {
      openMenu();
    }
  }, { signal });

  navPanel.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      if (window.innerWidth <= 1180) {
        closeMenu();
      }
    }, { signal });
  });

  document.addEventListener("click", (event) => {
    if (window.innerWidth > 1180) {
      return;
    }

    if (!header.contains(event.target)) {
      closeMenu();
    }
  }, { signal });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  }, { signal });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1180) {
      closeMenu();
    }
  }, { signal });
}

function setupReveals() {
  if (appState.revealObserver) {
    appState.revealObserver.disconnect();
    appState.revealObserver = null;
  }

  document.querySelectorAll(".reveal").forEach((node) => {
    node.classList.remove("reveal", "is-visible");
    delete node.dataset.delay;
  });

  if (prefersReducedMotion) {
    return;
  }

  revealGroups.forEach(([selector, baseDelay]) => {
    document.querySelectorAll(selector).forEach((node, index) => {
      if (node.closest("[data-insight-library]")) {
        return;
      }
      node.classList.add("reveal");
      node.dataset.delay = String((index + baseDelay) % 4);
    });
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.14,
    rootMargin: "0px 0px -8% 0px"
  });

  appState.revealObserver = observer;
  document.querySelectorAll(".reveal").forEach((node) => observer.observe(node));
}

function setupInsightFilters(url) {
  const library = document.querySelector("[data-insight-library]");
  if (!library) {
    return;
  }

  const controls = library.querySelector("[data-insight-controls]");
  const count = library.querySelector("[data-insight-count]");
  const buttons = Array.from(library.querySelectorAll("[data-insight-filter]"));
  const cards = Array.from(library.querySelectorAll("[data-insight-type]"));
  if (!controls || !count || !buttons.length || !cards.length) {
    return;
  }

  const validTypes = new Set(buttons.map((button) => button.dataset.insightFilter));

  const applyFilter = (requested) => {
    const type = validTypes.has(requested) ? requested : "all";
    let visible = 0;
    cards.forEach((card) => {
      card.hidden = type !== "all" && card.dataset.insightType !== type;
      if (!card.hidden) {
        visible += 1;
      }
    });
    buttons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.insightFilter === type));
    });
    count.textContent = visible === 1 ? "1 result" : `${visible} results`;
  };

  applyFilter(url.searchParams.get("type"));
  controls.hidden = false;

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const type = button.dataset.insightFilter;
      const nextUrl = new URL(window.location.href);
      if (type === "all") {
        nextUrl.searchParams.delete("type");
      } else {
        nextUrl.searchParams.set("type", type);
      }
      window.history.replaceState(window.history.state, "", toHistoryUrl(nextUrl));
      appState.currentSearch = nextUrl.search;
      applyFilter(type);
    });
  });
}


/* WEB-04: Brevo's generated HTML uses fixed IDs. Each embed has its own
   document, so the vendor's form and Turnstile do not collide on SPA swaps. */
let updatesRequested = false;

function showUpdatesSuccess(status) {
  const icon = document.createElement("span");
  icon.className = "updates-success-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = "✓";
  status.replaceChildren(icon, document.createTextNode("Check your email to confirm."));
}

function mountUpdatesFrame(host, placement) {
  if (host.querySelector("iframe")) return;
  const frame = document.createElement("iframe");
  frame.className = "updates-frame";
  frame.title = placement === "header" ? "Get updates — signup form" : "Email updates signup form";
  frame.dataset.updatesPlacement = placement;
  frame.src = "./signup-form.html?v=web04-7&placement=" + placement;
  frame.style.height = "310px";
  if (placement === "page") frame.loading = "lazy";
  host.append(frame);
}

function markUpdatesRequested(focusStatus) {
  updatesRequested = true; // In-memory only; no email address or tracking cookie.
  document.querySelectorAll("[data-updates-header]").forEach((header) => {
    header.querySelector(".updates-toggle").hidden = true;
    header.querySelector(".updates-toggle").setAttribute("aria-expanded", "false");
    header.querySelector(".updates-header-form").hidden = true;
    header.querySelector("[data-updates-frame-host]").replaceChildren();
    const status = header.querySelector("[role='status']");
    showUpdatesSuccess(status);
    status.setAttribute("tabindex", "-1");
    if (status === focusStatus) status.focus({ preventScroll: true });
  });
  document.querySelectorAll(".updates-full-form").forEach((host) => {
    host.replaceChildren();
    const status = host.parentElement.querySelector("[role='status']");
    showUpdatesSuccess(status);
    status.setAttribute("tabindex", "-1");
    if (status === focusStatus) status.focus({ preventScroll: true });
  });
}

function setupUpdatesSignup() {
  if (updatesRequested) {
    markUpdatesRequested();
    return;
  }
  document.querySelectorAll("[data-updates-header]").forEach((header) => {
    const toggle = header.querySelector(".updates-toggle");
    const panel = header.querySelector(".updates-header-form");
    const host = panel.querySelector("[data-updates-frame-host]");
    const close = panel.querySelector(".updates-close");
    const collapse = () => {
      panel.hidden = true;
      host.replaceChildren();
      toggle.hidden = false;
      toggle.setAttribute("aria-expanded", "false");
      toggle.focus();
    };
    toggle.hidden = false;
    toggle.addEventListener("click", () => {
      if (!panel.hidden) { collapse(); return; }
      panel.hidden = false;
      toggle.setAttribute("aria-expanded", "true");
      mountUpdatesFrame(host, "header");
      close.focus();
    });
    close.addEventListener("click", collapse);
    panel.addEventListener("keydown", (event) => {
      if (event.key === "Escape") { event.stopPropagation(); collapse(); }
    });
    toggle.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !panel.hidden) { event.stopPropagation(); collapse(); }
    });
  });
  document.querySelectorAll(".updates-full-form").forEach((host) => mountUpdatesFrame(host, "page"));
}

window.addEventListener("message", (event) => {
  if (event.origin !== window.location.origin || !event.data || event.data.source !== "jay-updates-form") return;
  const frame = Array.from(document.querySelectorAll("iframe.updates-frame"))
    .find((node) => node.contentWindow === event.source);
  if (!frame) return;
  const header = frame.closest("[data-updates-header]");
  if (event.data.type === "resize" && Number.isFinite(event.data.height)) {
    frame.style.height = Math.max(60, Math.min(1200, Math.ceil(event.data.height))) + "px";
  } else if (event.data.type === "success") {
    const status = header ? header.querySelector("[role='status']") : frame.parentElement.parentElement.querySelector("[role='status']");
    markUpdatesRequested(status);
  } else if (event.data.type === "escape" && header) {
    header.querySelector(".updates-close").click();
  }
});

function initPage(url = new URL(window.location.href)) {
  syncActiveNav();
  syncYear();
  setupInsightFilters(url);
  setupHeader();
  setupReveals();
  setupUpdatesSignup();
  if (typeof renderContactEmail === 'function') renderContactEmail();
  appState.currentPath = normalizePath(url.pathname);
  appState.currentSearch = url.search;
}

function updateManagedMeta(nextDocument) {
  document.title = nextDocument.title;

  managedMetaSelectors.forEach((selector) => {
    const currentNode = document.head.querySelector(selector);
    const nextNode = nextDocument.head.querySelector(selector);

    if (!currentNode || !nextNode) {
      return;
    }

    if (currentNode.tagName === "LINK") {
      currentNode.setAttribute("href", nextNode.getAttribute("href") || "");
      return;
    }

    currentNode.setAttribute("content", nextNode.getAttribute("content") || "");
  });
}

function applyDocument(nextDocument, url) {
  const nextShell = nextDocument.querySelector(".site-shell");
  const currentShell = document.querySelector(".site-shell");

  if (!nextShell || !currentShell || !nextDocument.body) {
    throw new Error("Unable to load page shell.");
  }

  currentShell.innerHTML = nextShell.innerHTML;
  document.body.dataset.page = nextDocument.body.dataset.page || "";
  updateManagedMeta(nextDocument);
  initPage(url);
}

function scrollToTarget(hash) {
  if (!hash) {
    window.scrollTo({ top: 0, left: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    return;
  }

  const target = document.querySelector(hash);
  if (target) {
    target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
  } else {
    window.scrollTo({ top: 0, left: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  }
}

async function fetchPage(url) {
  const response = await fetch(`${url.pathname}${url.search}`, {
    headers: {
      "X-Requested-With": "jaypaulson-spa"
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to load ${url.pathname}`);
  }

  const html = await response.text();
  return new DOMParser().parseFromString(html, "text/html");
}

function runSwap(update) {
  if (prefersReducedMotion || typeof document.startViewTransition !== "function") {
    update();
    return Promise.resolve();
  }

  return document.startViewTransition(update).finished;
}

async function navigateTo(url, options = {}) {
  const {
    updateHistory = true,
    preserveScroll = false
  } = options;

  const targetUrl = typeof url === "string" ? new URL(url, window.location.href) : url;
  const currentPath = appState.currentPath;
  const targetPath = normalizePath(targetUrl.pathname);
  const historyUrl = toHistoryUrl(targetUrl);
  const hashOnlyChange = currentPath === targetPath && appState.currentSearch === targetUrl.search && targetUrl.hash;
  const sameDocument = currentPath === targetPath && appState.currentSearch === targetUrl.search && !targetUrl.hash;

  if (hashOnlyChange) {
    if (updateHistory) {
      window.history.pushState({}, "", historyUrl);
    }
    scrollToTarget(targetUrl.hash);
    return;
  }

  if (sameDocument) {
    if (updateHistory && window.location.href !== historyUrl) {
      window.history.pushState({}, "", historyUrl);
    }
    return;
  }

  try {
    const nextDocument = await fetchPage(targetUrl);

    await runSwap(() => {
      applyDocument(nextDocument, targetUrl);
    });

    if (updateHistory) {
      window.history.pushState({}, "", historyUrl);
    }

    if (!preserveScroll) {
      scrollToTarget(targetUrl.hash);
    }
  } catch (error) {
    window.location.href = targetUrl.href;
  }
}

function isSpaEligibleLink(link, event) {
  if (!link) {
    return false;
  }

  if (event.defaultPrevented || event.button !== 0) {
    return false;
  }

  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return false;
  }

  if (link.target && link.target !== "_self") {
    return false;
  }

  if (link.hasAttribute("download")) {
    return false;
  }

  const href = link.getAttribute("href");
  if (!href || href.startsWith("mailto:") || href.startsWith("tel:")) {
    return false;
  }

  const url = new URL(link.href, window.location.href);

  if (url.origin !== window.location.origin) {
    return false;
  }

  const extension = url.pathname.split(".").pop();
  if (url.pathname.includes(".") && extension !== "html") {
    return false;
  }

  return true;
}

document.addEventListener("click", (event) => {
  const link = event.target.closest("a");

  if (!isSpaEligibleLink(link, event)) {
    return;
  }

  const url = new URL(link.href, window.location.href);
  const currentUrl = new URL(window.location.href);

  if (url.href === currentUrl.href) {
    return;
  }

  event.preventDefault();
  navigateTo(url);
});

window.addEventListener("popstate", () => {
  navigateTo(window.location.href, {
    updateHistory: false,
    preserveScroll: false
  });
});

initPage();

(() => {
  "use strict";
  const menu = document.getElementById("menuToggle");
  const nav = document.getElementById("navLinks");
  const themeButton = document.getElementById("themeToggle");
  const year = document.getElementById("year");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (year) year.textContent = new Date().getFullYear();

  function closeMenu({ restoreFocus = false } = {}) {
    nav?.classList.remove("open");
    menu?.setAttribute("aria-expanded", "false");
    if (menu) {
      menu.textContent = "☰";
      menu.setAttribute("aria-label", "Open navigation menu");
      if (restoreFocus) menu.focus();
    }
  }
  menu?.addEventListener("click", () => {
    const expanded = menu.getAttribute("aria-expanded") !== "true";
    menu.setAttribute("aria-expanded", String(expanded));
    menu.textContent = expanded ? "×" : "☰";
    menu.setAttribute("aria-label", expanded ? "Close navigation menu" : "Open navigation menu");
    nav?.classList.toggle("open", expanded);
  });
  nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav?.classList.contains("open")) closeMenu({ restoreFocus: true });
  });
  document.addEventListener("click", event => {
    if (nav?.classList.contains("open") && !nav.contains(event.target) && !menu?.contains(event.target)) closeMenu();
  });
  window.addEventListener("resize", () => {
    if (window.matchMedia("(min-width: 761px)").matches) closeMenu();
  }, { passive: true });

  let savedTheme = null;
  try { savedTheme = localStorage.getItem("vikrant-portfolio-theme"); } catch (_) {}
  if (savedTheme === "light") document.body.classList.add("light");
  function syncThemeButton() {
    const light = document.body.classList.contains("light");
    if (themeButton) {
      themeButton.textContent = light ? "☾" : "☼";
      themeButton.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
      themeButton.setAttribute("aria-pressed", String(light));
    }
  }
  syncThemeButton();
  themeButton?.addEventListener("click", () => {
    document.body.classList.toggle("light");
    try { localStorage.setItem("vikrant-portfolio-theme", document.body.classList.contains("light") ? "light" : "dark"); } catch (_) {}
    syncThemeButton();
  });

  const revealItems = document.querySelectorAll(".reveal");
  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach(item => item.classList.add("visible"));
  } else {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -35px 0px" });
    revealItems.forEach(item => observer.observe(item));
  }

  const sectionLinks = [...document.querySelectorAll('.links a[href^="#"]')];
  const sections = sectionLinks.map(link => document.querySelector(link.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        sectionLinks.forEach(link => {
          if (link.getAttribute("href") === "#" + entry.target.id) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-25% 0px -65% 0px" });
    sections.forEach(section => sectionObserver.observe(section));
  }

  async function loadGitHub() {
    const status = document.getElementById("githubStatus");
    const list = document.getElementById("repoList");
    if (!status || !list) return;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 9000);
    try {
      const options = { headers: { Accept: "application/vnd.github+json" }, signal: controller.signal };
      const [profileResponse, reposResponse] = await Promise.all([
        fetch("https://api.github.com/users/JeeoIndia", options),
        fetch("https://api.github.com/users/JeeoIndia/repos?sort=updated&per_page=8&type=owner", options)
      ]);
      if (!profileResponse.ok || !reposResponse.ok) throw new Error("GitHub API unavailable");
      const profile = await profileResponse.json();
      const repositories = await reposResponse.json();
      document.getElementById("repoCount").textContent = profile.public_repos ?? "—";
      document.getElementById("followerCount").textContent = profile.followers ?? "—";
      document.getElementById("followingCount").textContent = profile.following ?? "—";
      list.replaceChildren();
      repositories.filter(repo => !repo.fork).slice(0, 4).forEach(repo => {
        const card = document.createElement("article");
        card.className = "repo-item";
        const heading = document.createElement("h4");
        const anchor = document.createElement("a");
        anchor.href = repo.html_url;
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
        anchor.textContent = repo.name;
        heading.append(anchor);
        const description = document.createElement("p");
        description.textContent = repo.description || "Public repository by Vikrant.";
        const meta = document.createElement("div");
        meta.className = "repo-meta";
        const language = document.createElement("span");
        language.textContent = repo.language || "Code";
        const stars = document.createElement("span");
        stars.textContent = "★ " + (repo.stargazers_count ?? 0);
        meta.append(language, stars);
        card.append(heading, description, meta);
        list.append(card);
      });
      if (!list.children.length) {
        const empty = document.createElement("p");
        empty.className = "muted";
        empty.textContent = "No public repositories available yet.";
        list.append(empty);
      }
      status.textContent = "Live · GitHub profile";
    } catch (error) {
      status.textContent = "GitHub data temporarily unavailable";
      const message = document.createElement("p");
      message.className = "muted";
      message.textContent = "Repository details are unavailable right now. Visit ";
      const profileLink = document.createElement("a");
      profileLink.href = "https://github.com/JeeoIndia";
      profileLink.target = "_blank";
      profileLink.rel = "noopener noreferrer";
      profileLink.textContent = "GitHub profile ↗";
      message.append(profileLink);
      list.replaceChildren(message);
    } finally {
      window.clearTimeout(timeout);
    }
  }
  loadGitHub();
})();
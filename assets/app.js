(function () {
  // 1. Client-side search
  const input = document.getElementById("site-search");
  const results = document.getElementById("site-search-results");
  if (input && results) {
    let index = null;
    const root = input.getAttribute("data-root") || "";
    async function loadIndex() {
      if (index) return index;
      try {
        const res = await fetch(root + "assets/search-index.json");
        index = await res.json();
      } catch (_) {
        index = [];
      }
      return index;
    }
    input.addEventListener("input", async function () {
      const q = input.value.trim().toLowerCase();
      if (!q) {
        results.hidden = true;
        results.innerHTML = "";
        return;
      }
      const data = await loadIndex();
      const matches = data
        .filter((e) =>
          (e.title && e.title.toLowerCase().includes(q)) ||
          (e.subtitle && e.subtitle.toLowerCase().includes(q)) ||
          (e.tags && e.tags.some((t) => t.toLowerCase().includes(q)))
        )
        .slice(0, 15);
      if (matches.length === 0) {
        results.innerHTML = '<div class="search-result-item">No results</div>';
      } else {
        results.innerHTML = matches
          .map(
            (m) =>
              '<a class="search-result-item" href="' +
              root +
              m.url +
              '"><div class="search-result-kind">' +
              m.kind +
              "</div><div><strong>" +
              escapeHtml(m.title) +
              "</strong></div>" +
              (m.subtitle
                ? '<div class="card-meta">' + escapeHtml(m.subtitle) + "</div>"
                : "") +
              "</a>"
          )
          .join("");
      }
      results.hidden = false;
    });
    document.addEventListener("click", function (ev) {
      if (!results.contains(ev.target) && ev.target !== input) {
        results.hidden = true;
      }
    });
  }

  // 2. Tag filter chips on collection pages
  const bar = document.querySelector("[data-tag-filter-bar]");
  const grid = document.querySelector("[data-filterable-grid]");
  if (bar && grid) {
    bar.addEventListener("click", function (ev) {
      const btn = ev.target.closest("[data-tag-filter]");
      if (!btn) return;
      const tag = btn.getAttribute("data-tag-filter");
      bar.querySelectorAll("[data-tag-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      grid.querySelectorAll(".card").forEach((card) => {
        if (!tag) {
          card.style.display = "";
        } else {
          const tags = (card.getAttribute("data-tags") || "").split("|");
          card.style.display = tags.includes(tag) ? "" : "none";
        }
      });
    });
  }

  // 3. Lightbox
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbClose = document.getElementById("lightbox-close");
  if (lb && lbImg && lbClose) {
    document.addEventListener("click", function (ev) {
      const trigger = ev.target.closest("[data-lightbox]");
      if (!trigger) return;
      ev.preventDefault();
      lbImg.src = trigger.getAttribute("data-lightbox");
      lb.hidden = false;
    });
    const closeLb = () => {
      lb.hidden = true;
      lbImg.src = "";
    };
    lbClose.addEventListener("click", closeLb);
    lb.addEventListener("click", function (ev) {
      if (ev.target === lb) closeLb();
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && !lb.hidden) closeLb();
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
})();

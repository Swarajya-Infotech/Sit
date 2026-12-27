/**
 * SWARAJYA INFOTECH - Blog Directory & Grid Handler (100% English)
 * Hardened with DOM XSS sanitization and robust input encoding.
 * Integrates with assets/js/blog-data.js to display clean, fast article cards.
 */

(function () {
  "use strict";

  let currentCategory = "All";
  let currentSearchQuery = "";

  /**
   * Safe HTML string escaper to eliminate DOM XSS risks
   */
  function escapeHtml(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  const CATEGORY_ORDER = [
    "All",
    "News",
    "ERP, Billing & Inventory",
    "Custom Software & Cloud",
    "Web & Mobile Apps",
    "Industrial Automation & PLC",
    "SEO, Compliance & Growth"
  ];

  function renderCategoryFilters(posts) {
    const filterContainer = document.getElementById("blogFilterContainer");
    if (!filterContainer) return;

    const existingCats = new Set(posts.map(p => p.category));
    const orderedCats = CATEGORY_ORDER.filter(c => c === "All" || existingCats.has(c));
    posts.forEach(p => {
      if (p.category && !orderedCats.includes(p.category)) {
        orderedCats.push(p.category);
      }
    });

    filterContainer.innerHTML = orderedCats.map(cat => {
      const count = cat === "All" ? posts.length : posts.filter(p => p.category === cat).length;
      const isActive = cat === currentCategory ? "active" : "";
      const isNews = cat === "News";
      const safeCat = escapeHtml(cat);
      const safeCount = Number(count) || 0;
      const newsStyle = isNews ? ' style="border-color: rgba(245, 158, 11, 0.55);"' : "";
      const iconHtml = isNews ? '<i class="bi bi-broadcast me-1 text-warning"></i>' : "";
      const labelText = cat === "All" ? "All Articles &amp; News" : safeCat;
      return `
        <button type="button" class="blog-filter-btn ${isActive}" data-category="${safeCat}"${newsStyle}>
          ${iconHtml}${labelText} <span class="badge rounded-pill bg-secondary ms-1 opacity-75">${safeCount}</span>
        </button>
      `;
    }).join("");

    filterContainer.querySelectorAll(".blog-filter-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        filterContainer.querySelectorAll(".blog-filter-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentCategory = btn.getAttribute("data-category") || "All";
        renderBlogGrid();
      });
    });
  }

  function sortPostsByNewest(posts) {
    return [...posts].sort((a, b) => {
      const da = new Date(a.datePublished || a.publishDate || "2026-01-01").getTime();
      const db = new Date(b.datePublished || b.publishDate || "2026-01-01").getTime();
      return db - da;
    });
  }

  function renderBlogGrid() {
    const grid = document.getElementById("blogPostsGrid");
    const noResults = document.getElementById("noBlogsFound");
    if (!grid) return;

    const allPosts = sortPostsByNewest(typeof getAllBlogPosts === "function" ? getAllBlogPosts() : []);
    let filtered = allPosts;

    if (currentCategory !== "All") {
      filtered = filtered.filter(p => p.category === currentCategory);
    }

    if (currentSearchQuery.trim() !== "") {
      const q = currentSearchQuery.toLowerCase();
      filtered = filtered.filter(p => 
        (p.title && p.title.toLowerCase().includes(q)) ||
        ((p.shortDescription || p.excerpt) && (p.shortDescription || p.excerpt).toLowerCase().includes(q)) ||
        (p.category && p.category.toLowerCase().includes(q)) ||
        (p.tags && p.tags.some(t => t.toLowerCase().includes(q)))
      );
    }

    if (filtered.length === 0) {
      grid.innerHTML = "";
      if (noResults) noResults.classList.remove("d-none");
      return;
    }

    if (noResults) noResults.classList.add("d-none");

    grid.innerHTML = filtered.map(post => {
      const postLink = encodeURI(post.permalink || `./${post.slug}.html`);
      const postImg = encodeURI(post.featuredImage || "./assets/img/blog/website_development_cost_pune.webp");
      const postDesc = escapeHtml(post.shortDescription || post.excerpt || "");
      const postTitle = escapeHtml(post.title || "Technical Guide");
      const postCat = escapeHtml(post.category || "Engineering");
      const postDate = escapeHtml(post.displayDate || post.publishDateFormatted || "April 10, 2026");
      const readTime = escapeHtml(post.readTime || "8 min read");
      const authorName = escapeHtml(post.author ? post.author.name : "Prasad Nimbalkar");
      const authorRole = escapeHtml(post.author ? post.author.role : "Lead Software Engineer");
      const authorAvatar = encodeURI((post.author && post.author.avatar) ? post.author.avatar : "./assets/img/team/prasad_nimbalkar.webp");
      const authorProfileUrl = encodeURI((post.author && post.author.profileUrl) ? post.author.profileUrl : "./author-prasad-nimbalkar.html");
      const isNews = post.category === "News";
      const badgeStyle = isNews
        ? ' style="background: rgba(245, 158, 11, 0.22); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.5);"'
        : "";

      return `
        <div class="col-md-6 col-lg-4">
          <article class="glass-card blog-card">
            <div class="blog-card-img-wrapper">
              <img src="${postImg}" alt="${postTitle}" class="blog-card-img" loading="lazy" decoding="async">
              <span class="blog-card-badge"${badgeStyle}>${isNews ? '<i class="bi bi-broadcast me-1"></i>' : ""}${postCat}</span>
            </div>
            <div class="blog-card-body">
              <div class="blog-meta">
                <span><i class="bi bi-calendar3 me-1 text-primary"></i>${postDate}</span>
                <span>&bull;</span>
                <span><i class="bi bi-clock me-1 text-info"></i>${readTime}</span>
              </div>
              <h3 class="blog-title" title="${postTitle}">
                <a href="${postLink}" class="text-white text-decoration-none">
                  ${postTitle}
                </a>
              </h3>
              <p class="blog-excerpt">${postDesc}</p>
              <div class="blog-author-wrapper">
                <a href="${authorProfileUrl}">
                  <img src="${authorAvatar}" alt="${authorName}" class="blog-author-avatar" width="36" height="36" style="object-fit: cover;" loading="lazy" decoding="async">
                </a>
                <div class="flex-grow-1">
                  <div class="blog-author-name">
                    <a href="${authorProfileUrl}" class="text-white text-decoration-none">${authorName}</a>
                  </div>
                  <div class="blog-read-time">${authorRole}</div>
                </div>
                <a href="${postLink}" class="btn btn-sm btn-outline-info rounded-pill" aria-label="Read ${postTitle}">
                  ${post.category === "News" ? "Read News" : "Read Guide"} <i class="bi bi-arrow-right ms-1"></i>
                </a>
              </div>
            </div>
          </article>
        </div>
      `;
    }).join("");

    if (typeof AOS !== "undefined" && typeof AOS.refreshHard === "function") {
      AOS.refreshHard();
    }
  }

  function setupSearch() {
    const searchInput = document.getElementById("blogSearchInput");
    if (!searchInput) return;

    let debounceTimer;
    searchInput.addEventListener("input", (e) => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        currentSearchQuery = (e.target.value || "").trim();
        renderBlogGrid();
      }, 200);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const allPosts = typeof getAllBlogPosts === "function" ? getAllBlogPosts() : [];
    
    // Strict URL query parameter sanitation
    const urlParams = new URLSearchParams(window.location.search);
    const catParam = urlParams.get("category");
    if (catParam) {
      const decoded = decodeURIComponent(catParam).trim();
      if (allPosts.some(p => p.category === decoded)) {
        currentCategory = decoded;
      }
    }

    renderCategoryFilters(allPosts);
    renderBlogGrid();
    setupSearch();
  });

})();

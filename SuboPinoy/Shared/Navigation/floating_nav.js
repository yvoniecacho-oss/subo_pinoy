(function () {
  // Builds and injects the bottom-left floating navigation pill
  function initFloatingNav() {
    if (document.querySelector(".subo-float-nav")) return;

    // Detects the current page folder or filename to highlight the active icon
    const path = window.location.pathname.toLowerCase();
    const isHome = path.includes("/homepage/") || path.includes("home_page");
    const isInfo = path.includes("/infopage/") || path.includes("info_page");
    const isProfile = path.includes("/profilepage/") || path.includes("profile_page");

    const nav = document.createElement("div");
    nav.className = "subo-float-nav";

    nav.innerHTML = `
      <button type="button" class="subo-float-toggle" aria-label="Toggle Quick Navigation" title="Navigation Menu">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1.5"></rect>
          <rect x="14" y="3" width="7" height="7" rx="1.5"></rect>
          <rect x="14" y="14" width="7" height="7" rx="1.5"></rect>
          <rect x="3" y="14" width="7" height="7" rx="1.5"></rect>
        </svg>
      </button>

      <div class="subo-float-menu">
        <a href="../Homepage/home_page.html" class="subo-float-item ${isHome ? "active" : ""}" title="Home Page" aria-label="Home Page">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1V9.5z"></path>
          </svg>
        </a>

        <a href="../Infopage/info_page.html" class="subo-float-item ${isInfo ? "active" : ""}" title="Recipe Info Page" aria-label="Recipe Info Page">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 11h16"></path>
            <path d="M5 11v6a4 4 0 0 0 4 4h6a4 4 0 0 0 4-4v-6"></path>
            <path d="M9 7h6"></path>
            <path d="M12 4v3"></path>
            <path d="M2 12h2"></path>
            <path d="M20 12h2"></path>
          </svg>
        </a>

        <a href="../Profilepage/profile_page.html" class="subo-float-item ${isProfile ? "active" : ""}" title="Profile Page" aria-label="Profile Page">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="8" r="4"></circle>
            <path d="M4 20c1.8-4 14.2-4 16 0"></path>
          </svg>
        </a>
      </div>
    `;

    document.body.appendChild(nav);

    const toggleBtn = nav.querySelector(".subo-float-toggle");
    const menuLinks = nav.querySelectorAll(".subo-float-item");

    // Expands or collapses the navigation pill on toggle click
    toggleBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      nav.classList.toggle("expanded");
    });

    // Prevents page reload when clicking the already-active page button
    menuLinks.forEach(function (link) {
      link.addEventListener("click", function (e) {
        if (link.classList.contains("active")) {
          e.preventDefault();
          nav.classList.remove("expanded");
        }
      });
    });

    // Collapses the navigation pill when clicking outside it
    document.addEventListener("click", function (e) {
      if (!nav.contains(e.target)) {
        nav.classList.remove("expanded");
      }
    });
  }

  // Initializes floating navigation once the DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFloatingNav);
  } else {
    initFloatingNav();
  }
})();
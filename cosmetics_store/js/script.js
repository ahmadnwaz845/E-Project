/* =========================================================
   AuraGlam - Cosmetics & Imitation Jewelry E-Commerce Store
   Member 2: Frontend JavaScript (Demo / Validation Only)
   NOTE: No backend, database, or real authentication logic.
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  initPasswordToggles();
  initCartCounter();
  initAddToCartButtons();
  initQuantityControls();
  initSearchForms();
  initProductFilters();
  initLoginValidation();
  initRegisterValidation();
});

/* ---------------- 1. Notification / Toast Helper ---------------- */
function showNotification(message, type = "success") {
  let container = document.getElementById("auraToastContainer");
  if (!container) {
    container = document.createElement("div");
    container.id = "auraToastContainer";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `aura-toast ${type === "error" ? "error" : ""}`;
  const icon = type === "error" ? "bi-exclamation-circle-fill text-danger" : "bi-check-circle-fill text-success";
  toast.innerHTML = `<i class="bi ${icon} fs-5"></i><span>${message}</span>`;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(30px)";
    toast.style.transition = "all 0.25s ease";
    setTimeout(() => toast.remove(), 260);
  }, 3000);
}

/* ---------------- 2. Show / Hide Password Toggle ---------------- */
function initPasswordToggles() {
  const toggleButtons = document.querySelectorAll("[data-toggle-password]");
  toggleButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      const targetId = this.getAttribute("data-toggle-password");
      const input = document.getElementById(targetId);
      const icon = this.querySelector("i");

      if (!input) return;

      if (input.type === "password") {
        input.type = "text";
        if (icon) {
          icon.classList.remove("bi-eye");
          icon.classList.add("bi-eye-slash");
        }
      } else {
        input.type = "password";
        if (icon) {
          icon.classList.remove("bi-eye-slash");
          icon.classList.add("bi-eye");
        }
      }
    });
  });
}

/* ---------------- 3. Demo Cart Badge & Add to Cart ---------------- */
function getDemoCartCount() {
  const saved = parseInt(localStorage.getItem("auraglam_demo_cart_count"), 10);
  return isNaN(saved) ? 0 : saved;
}

function setDemoCartCount(count) {
  localStorage.setItem("auraglam_demo_cart_count", String(count));
  updateCartBadges(count);
}

function updateCartBadges(count) {
  document.querySelectorAll(".cart-badge").forEach((badge) => {
    badge.textContent = count;
  });
}

function initCartCounter() {
  updateCartBadges(getDemoCartCount());
}

function initAddToCartButtons() {
  const addButtons = document.querySelectorAll(".btn-add-cart");
  addButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      const productName = this.getAttribute("data-product") || "Item";
      const qtyInput = document.getElementById("detailQty");
      const qty = qtyInput && this.hasAttribute("data-use-detail-qty")
        ? Math.max(1, parseInt(qtyInput.value, 10) || 1)
        : 1;

      const updatedCount = getDemoCartCount() + qty;
      setDemoCartCount(updatedCount);
      showNotification(`${productName} (x${qty}) added to your cart! (Demo)`);
    });
  });
}

/* ---------------- 4. Quantity Increase / Decrease ---------------- */
function initQuantityControls() {
  document.querySelectorAll("[data-qty-minus]").forEach((btn) => {
    btn.addEventListener("click", function () {
      const input = document.getElementById(this.getAttribute("data-qty-minus"));
      if (!input) return;
      const current = parseInt(input.value, 10) || 1;
      if (current > 1) {
        input.value = current - 1;
      }
    });
  });

  document.querySelectorAll("[data-qty-plus]").forEach((btn) => {
    btn.addEventListener("click", function () {
      const input = document.getElementById(this.getAttribute("data-qty-plus"));
      if (!input) return;
      const current = parseInt(input.value, 10) || 1;
      if (current < 20) {
        input.value = current + 1;
      }
    });
  });
}

/* ---------------- 5. Search Input Interaction ---------------- */
function initSearchForms() {
  document.querySelectorAll(".product-search-form").forEach((form) => {
    form.addEventListener("submit", function (e) {
      const input = this.querySelector("input[name='search']");
      const query = input ? input.value.trim() : "";

      // If we are on products.html, filter live instead of reloading
      const productItems = document.querySelectorAll(".product-item");
      if (productItems.length > 0 && window.location.pathname.includes("products.html")) {
        e.preventDefault();
        filterProducts(query.toLowerCase(), getActiveCategory());
        showNotification(query ? `Showing results for "${query}"` : "Showing all products");
        return;
      }

      if (!query) {
        e.preventDefault();
        showNotification("Please enter a product name to search.", "error");
      }
    });
  });

  // Live filter from URL query (?search=...) on products.html
  const params = new URLSearchParams(window.location.search);
  const urlSearch = params.get("search");
  const urlCategory = params.get("category");

  if (document.querySelectorAll(".product-item").length > 0) {
    const searchInput = document.getElementById("catalogSearchInput");
    if (urlSearch && searchInput) {
      searchInput.value = urlSearch;
    }
    if (urlCategory) {
      document.querySelectorAll("[data-filter-category]").forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-filter-category") === urlCategory);
      });
    }
    filterProducts((urlSearch || "").toLowerCase(), urlCategory || "all");
  }
}

/* ---------------- 6. Category Filters on products.html ---------------- */
function getActiveCategory() {
  const activeBtn = document.querySelector("[data-filter-category].active");
  return activeBtn ? activeBtn.getAttribute("data-filter-category") : "all";
}

function filterProducts(searchText, category) {
  const items = document.querySelectorAll(".product-item");
  let visibleCount = 0;

  items.forEach((item) => {
    const itemCat = (item.getAttribute("data-category") || "").toLowerCase();
    const itemName = (item.getAttribute("data-name") || "").toLowerCase();

    const matchesCategory = category === "all" || itemCat === category.toLowerCase();
    const matchesSearch = !searchText || itemName.includes(searchText) || itemCat.includes(searchText);

    if (matchesCategory && matchesSearch) {
      item.classList.remove("d-none");
      visibleCount++;
    } else {
      item.classList.add("d-none");
    }
  });

  const emptyState = document.getElementById("noProductsFound");
  if (emptyState) {
    emptyState.classList.toggle("d-none", visibleCount > 0);
  }
}

function initProductFilters() {
  const filterButtons = document.querySelectorAll("[data-filter-category]");
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      filterButtons.forEach((b) => b.classList.remove("active"));
      this.classList.add("active");

      const searchInput = document.getElementById("catalogSearchInput");
      const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
      filterProducts(query, this.getAttribute("data-filter-category"));
    });
  });

  const catalogSearch = document.getElementById("catalogSearchInput");
  if (catalogSearch) {
    catalogSearch.addEventListener("input", function () {
      filterProducts(this.value.trim().toLowerCase(), getActiveCategory());
    });
  }
}

/* ---------------- 7. Validation Helpers ---------------- */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone) {
  return /^[0-9+\-\s()]{7,18}$/.test(phone);
}

function showFormAlert(containerId, message, isSuccess = false) {
  const box = document.getElementById(containerId);
  if (!box) return;
  box.className = `alert ${isSuccess ? "alert-success" : "alert-danger"} py-2 px-3 small`;
  box.textContent = message;
  box.classList.remove("d-none");
}

function setFieldError(input, errorMessage) {
  input.classList.add("is-invalid");
  input.classList.remove("is-valid");
  const feedback = input.closest(".mb-3, .col-md-6, .col-12")?.querySelector(".invalid-feedback");
  if (feedback && errorMessage) {
    feedback.textContent = errorMessage;
  }
}

function clearFieldError(input) {
  input.classList.remove("is-invalid");
  input.classList.add("is-valid");
}

/* ---------------- 8. Login Form Validation ---------------- */
function initLoginValidation() {
  const loginForm = document.getElementById("loginForm");
  if (!loginForm) return;

  loginForm.addEventListener("submit", function (e) {
    e.preventDefault(); // Frontend demo only; remove when Member 1 connects login.php

    const email = document.getElementById("loginEmail");
    const password = document.getElementById("loginPassword");
    let valid = true;

    if (!email.value.trim() || !isValidEmail(email.value.trim())) {
      setFieldError(email, "Please enter a valid email address.");
      valid = false;
    } else {
      clearFieldError(email);
    }

    if (!password.value.trim() || password.value.length < 6) {
      setFieldError(password, "Password must be at least 6 characters long.");
      valid = false;
    } else {
      clearFieldError(password);
    }

    if (!valid) {
      showFormAlert("loginAlert", "Please fix the highlighted fields before logging in.", false);
      return;
    }

    showFormAlert(
      "loginAlert",
      "Validation successful! (Frontend demo only — PHP authentication will be connected by Member 1.)",
      true
    );
    showNotification("Login form validated successfully!");
  });

  // Forgot password frontend-only demo link
  const forgotLink = document.getElementById("forgotPasswordLink");
  if (forgotLink) {
    forgotLink.addEventListener("click", function (e) {
      e.preventDefault();
      showNotification("Password reset request is a frontend demo. Member 1 will connect backend email later.");
    });
  }
}

/* ---------------- 9. Registration Form Validation ---------------- */
function initRegisterValidation() {
  const regForm = document.getElementById("registerForm");
  if (!regForm) return;

  regForm.addEventListener("submit", function (e) {
    e.preventDefault(); // Frontend demo only; remove when Member 1 connects register.php

    const fullName = document.getElementById("fullName");
    const email = document.getElementById("regEmail");
    const password = document.getElementById("regPassword");
    const confirmPassword = document.getElementById("confirmPassword");
    const address = document.getElementById("regAddress");
    const workPhone = document.getElementById("workPhone");
    const cellPhone = document.getElementById("cellPhone");
    const dob = document.getElementById("dob");
    const category = document.getElementById("customerCategory");

    let valid = true;

    if (!fullName.value.trim() || fullName.value.trim().length < 3) {
      setFieldError(fullName, "Please enter your full name (at least 3 characters).");
      valid = false;
    } else {
      clearFieldError(fullName);
    }

    if (!email.value.trim() || !isValidEmail(email.value.trim())) {
      setFieldError(email, "Please enter a valid email address.");
      valid = false;
    } else {
      clearFieldError(email);
    }

    if (!password.value || password.value.length < 6) {
      setFieldError(password, "Password must be at least 6 characters.");
      valid = false;
    } else {
      clearFieldError(password);
    }

    if (!confirmPassword.value || confirmPassword.value !== password.value) {
      setFieldError(confirmPassword, "Passwords do not match.");
      valid = false;
    } else {
      clearFieldError(confirmPassword);
    }

    if (!address.value.trim()) {
      setFieldError(address, "Please enter your complete address.");
      valid = false;
    } else {
      clearFieldError(address);
    }

    if (workPhone.value.trim() && !isValidPhone(workPhone.value.trim())) {
      setFieldError(workPhone, "Please enter a valid work phone number.");
      valid = false;
    } else if (workPhone.value.trim()) {
      clearFieldError(workPhone);
    } else {
      workPhone.classList.remove("is-invalid", "is-valid");
    }

    if (!cellPhone.value.trim() || !isValidPhone(cellPhone.value.trim())) {
      setFieldError(cellPhone, "Please enter a valid cell phone number.");
      valid = false;
    } else {
      clearFieldError(cellPhone);
    }

    if (!dob.value) {
      setFieldError(dob, "Please select your date of birth.");
      valid = false;
    } else {
      clearFieldError(dob);
    }

    if (!category.value) {
      setFieldError(category, "Please select a category.");
      valid = false;
    } else {
      clearFieldError(category);
    }

    if (!valid) {
      showFormAlert("registerAlert", "Please complete all required fields correctly.", false);
      return;
    }

    showFormAlert(
      "registerAlert",
      "Registration form validated successfully! (Frontend demo only — data is not saved to a database yet.)",
      true
    );
    showNotification("Registration details look great!");
    regForm.reset();
    regForm.querySelectorAll(".is-valid").forEach((el) => el.classList.remove("is-valid"));
  });
}

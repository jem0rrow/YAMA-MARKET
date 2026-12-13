(() => {
  "use strict";
  const K = "voltrix_products_v1",
    C = "voltrix_cart_v1",
    O = "voltrix_orders_v1";
  const seed = [
    [
      "VL001",
      "iPhone XR",
      "HP",
      7899000,
      12,
      "Best Seller",
      "▯",
      "red",
      "assets/products/iPhone XR.jpg",
    ],
    ["VL002",
       "Lenovo LOQ 15", "Laptop",
        12499000, 7, "Promo", "▱", "blue","assets/products/lenovo loq 15.jpg"],
    ["VL003", "MacBook Air M2", "Laptop", 14999000, 5, "", "▱", "silver","assets/products/macbook air m2.jpg"],
    [
      "VL004",
      "Acer Aspire 5",
      "Laptop",
      6999000,
      9,
      "Best Value",
      "▱",
      "green",
      "assets/products/acer aspire 5.jpg",
    ],
    [
      "VL005",
      "ASUS TUF Gaming F15",
      "Laptop",
      13999000,
      4,
      "New Arrival",
      "▱",
      "dark",
      "assets/products/ASUS TUF Gaming F15.jpg",
    ],
    [
      "VP001",
      "Samsung Galaxy A55",
      "Smartphone",
      5499000,
      18,
      "Best Seller",
      "▯",
      "blue",
      "assets/products/Samsung Galaxy A55.jpg",
    ],
    [
      "VP002",
      "iPhone 13 128GB",
      "Smartphone",
      8999000,
      6,
      "Promo",
      "▯",
      "silver",
      "assets/products/iPhone 13 128GB.jpg",
    ],
    [
      "VP003",
      "Redmi Note 13 Pro",
      "Smartphone",
      3799000,
      15,
      "Best Value",
      "▯",
      "violet",
      "assets/products/Redmi Note 13 Pro.jpg",
    ],
    ["VP004", "POCO X6 Pro", "Smartphone", 4299000, 11, "", "▯", "yellow","assets/products/POCO X6 Pro.jpg",],
    [
      "VA001",
      "Sony WH-CH520",
      "Aksesoris",
      699000,
      24,
      "Best Seller",
      "◉",
      "dark",
      "assets/products/Sony WH-CH520.jpg",
    ],
    [
      "VA002",
      "Logitech Pebble Mouse 2",
      "Aksesoris",
      329000,
      30,
      "Best Value",
      "⌁",
      "green",
      "assets/products/Logitech Pebble Mouse 2.jpg",
    ],
    [
      "VA003",
      "Anker 20W USB-C",
      "Aksesoris",
      249000,
      32,
      "Promo",
      "ϟ",
      "orange",
      "assets/products/anker.jpg",
    ],
    [
      "VA004",
      "Mechanical Keyboard K2",
      "Aksesoris",
      899000,
      8,
      "New Arrival",
      "⌨",
      "violet",
      "assets/products/Mechanical Keyboard K2.jpg",
    ],
    ["VA005", "Baseus Bowie Earbuds", "Aksesoris", 459000, 19, "", "◉", "blue","assets/products/Baseus Bowie Earbuds.jpg",],
  ].map(([id, name, category, price, stock, tag, symbol, tone, image]) => ({
    id,
    name,
    category,
    price,
    stock,
    tag,
    image: image || "",
    symbol,
    tone,
  }));
  const read = (k, d) => {
      try {
        return JSON.parse(localStorage.getItem(k)) ?? d;
      } catch {
        return d;
      }
    },
    write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  let products = read(K, null) || seed,
    cart = read(C, []),
    orders = read(O, []);
  if (!read(K, null)) write(K, products);
  const money = (n) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(+n || 0);
  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  function notify(msg) {
    let t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(notify.timer);
    notify.timer = setTimeout(() => t.classList.remove("show"), 2500);
  }
  function visual(p) {
    return p.image
      ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'"><div class="product-placeholder tone-${esc(p.tone)}" style="display:none"><span>${esc(p.symbol)}</span><small>FOTO BELUM TERSEDIA</small></div>`
      : `<div class="product-placeholder tone-${esc(p.tone)}"><span>${esc(p.symbol)}</span><small>FOTO PRODUK MENYUSUL</small></div>`;
  }
  function card(p) {
    return `<article class="product-card reveal"><div class="product-image">${p.tag ? `<span class="product-tag">${esc(p.tag)}</span>` : ""}<button class="quick-add" data-add="${p.id}">+</button>${visual(p)}</div><div class="product-info"><div class="product-meta"><span>${esc(p.category)}</span><span class="${p.stock <= 5 ? "stock-low" : ""}">${p.stock > 0 ? `Stok ${p.stock}` : "Stok habis"}</span></div><h3>${esc(p.name)}</h3><div class="product-buy"><strong>${money(p.price)}</strong><button data-add="${p.id}" ${p.stock <= 0 ? "disabled" : ""}>Tambah <span>↗</span></button></div></div></article>`;
  }
  let filter = "all",
    query = "";
  function renderProducts() {
    let grid = document.getElementById("productGrid");
    if (!grid) return;
    let cat = grid.dataset.category || "all",
      list = products.filter(
        (p) =>
          (cat === "all" || p.category === cat) &&
          (filter === "all" || p.category === filter) &&
          `${p.name} ${p.category} ${p.tag}`.toLowerCase().includes(query),
      );
    let sort = document.getElementById("sortProducts")?.value || "featured";
    if (sort === "low") list.sort((a, b) => a.price - b.price);
    if (sort === "high") list.sort((a, b) => b.price - a.price);
    if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    grid.innerHTML = list.length
      ? list.map(card).join("")
      : `<div class="empty-state">Produk tidak ditemukan. Coba kata kunci lain.</div>`;
    let count = document.getElementById("productCount");
    if (count) count.textContent = `Menampilkan ${list.length} produk`;
    reveal();
  }
  function renderCart() {
    let badge = document.getElementById("cartCount");
    if (badge) badge.textContent = cart.reduce((s, x) => s + x.qty, 0);
    let box = document.getElementById("cartItems");
    if (!box) return;
    box.innerHTML = cart.length
      ? cart
          .map((i) => {
            let p = products.find((x) => x.id === i.id);
            if (!p) return "";
            return `<div class="cart-line"><div class="cart-thumb">${esc(p.symbol)}</div><div class="cart-line-info"><b>${esc(p.name)}</b><small>${money(p.price)}</small><div class="qty-control"><button data-qty="${p.id}" data-step="-1">−</button><span>${i.qty}</span><button data-qty="${p.id}" data-step="1">+</button><button class="remove-item" data-remove="${p.id}">Hapus</button></div></div><strong>${money(p.price * i.qty)}</strong></div>`;
          })
          .join("")
      : `<div class="empty-state cart-empty"><span>▱</span><b>Keranjang masih kosong.</b><small>Yuk, temukan perangkat favorit lo.</small></div>`;
    let total = cart.reduce(
      (s, i) => s + (products.find((p) => p.id === i.id)?.price || 0) * i.qty,
      0,
    );
    let t = document.getElementById("cartTotal");
    if (t) t.textContent = money(total);
    let b = document.getElementById("checkoutButton");
    if (b) b.disabled = !cart.length;
  }
  function add(id) {
    let p = products.find((x) => x.id === id);
    if (!p || p.stock < 1) return notify("Stok produk habis.");
    let i = cart.find((x) => x.id === id);
    if (i) {
      if (i.qty >= p.stock) return notify("Jumlah melebihi stok.");
      i.qty++;
    } else cart.push({ id, qty: 1 });
    write(C, cart);
    renderCart();
    notify(p.name + " ditambahkan.");
  }
  function showCart() {
    document.getElementById("cartDrawer")?.classList.add("open");
    renderCart();
  }
  function closeCart() {
    document.getElementById("cartDrawer")?.classList.remove("open");
  }
  document.addEventListener("click", (e) => {
    let a = e.target.closest("[data-add]");
    if (a) add(a.dataset.add);
    let q = e.target.closest("[data-qty]");
    if (q) {
      let i = cart.find((x) => x.id === q.dataset.qty),
        p = products.find((x) => x.id === q.dataset.qty);
      if (i) {
        i.qty += +q.dataset.step;
        if (i.qty <= 0) cart = cart.filter((x) => x.id !== q.dataset.qty);
        if (i && p && i.qty > p.stock) i.qty = p.stock;
        write(C, cart);
        renderCart();
      }
    }
    let r = e.target.closest("[data-remove]");
    if (r) {
      cart = cart.filter((x) => x.id !== r.dataset.remove);
      write(C, cart);
      renderCart();
    }
  });
  document.getElementById("openCart")?.addEventListener("click", showCart);
  document.getElementById("closeCart")?.addEventListener("click", closeCart);
  document.getElementById("cartDrawer")?.addEventListener("click", (e) => {
    if (e.target.id === "cartDrawer") closeCart();
  });
  document.getElementById("checkoutButton")?.addEventListener("click", () => {
    if (!cart.length) return;
    closeCart();
    document.getElementById("checkoutModal")?.classList.add("open");
  });
  document
    .getElementById("closeCheckout")
    ?.addEventListener("click", () =>
      document.getElementById("checkoutModal")?.classList.remove("open"),
    );
  document.getElementById("checkoutForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!e.target.reportValidity()) return;
    for (let i of cart) {
      let p = products.find((x) => x.id === i.id);
      if (!p || p.stock < i.qty)
        return notify("Stok berubah. Periksa keranjang.");
    }
    let d = Object.fromEntries(new FormData(e.target)),
      lines = cart.map((i) => {
        let p = products.find((x) => x.id === i.id);
        p.stock -= i.qty;
        return { id: p.id, name: p.name, price: p.price, qty: i.qty };
      }),
      total = lines.reduce((s, x) => s + x.price * x.qty, 0);
    orders.unshift({
      id: "VX" + Date.now().toString().slice(-8),
      customer: d.customer,
      phone: d.phone,
      address: d.address,
      payment: d.payment,
      date: new Date().toISOString(),
      items: lines,
      total,
    });
    write(K, products);
    write(O, orders);
    cart = [];
    write(C, cart);
    renderCart();
    renderProducts();
    renderAdmin();
    document.getElementById("checkoutModal").classList.remove("open");
    e.target.reset();
    notify("Pesanan berhasil dicatat. Terima kasih!");
  });
  document
    .getElementById("sortProducts")
    ?.addEventListener("change", renderProducts);
  document.getElementById("categoryFilters")?.addEventListener("click", (e) => {
    let b = e.target.closest("[data-filter]");
    if (!b) return;
    filter = b.dataset.filter;
    document
      .querySelectorAll("[data-filter]")
      .forEach((x) => x.classList.toggle("active", x === b));
    renderProducts();
  });
  document.getElementById("globalSearch")?.addEventListener("input", (e) => {
    query = e.target.value.toLowerCase().trim();
    if (
      !document.getElementById("productGrid") ||
      document.getElementById("productGrid").dataset.category
    ) {
      location.href = "index.html#catalog";
      return;
    }
    renderProducts();
  });
  if (window.jQuery) {
    $("#categoryFilters .filter-chip").on("click", function () {
      $("#productGrid")
        .stop(true, true)
        .css("opacity", 0.35)
        .animate({ opacity: 1 }, 320);
    });
    $(document).on("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        $("#globalSearch").trigger("focus");
      }
    });
  }
  function reveal() {
    let els = document.querySelectorAll(".reveal:not(.seen)");
    if (!("IntersectionObserver" in window)) {
      els.forEach((x) => x.classList.add("seen"));
      return;
    }
    let io = new IntersectionObserver(
      (es) =>
        es.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("seen");
            io.unobserve(en.target);
          }
        }),
      { threshold: 0.08 },
    );
    els.forEach((x) => io.observe(x));
  }
  document
    .querySelector(".mobile-menu")
    ?.addEventListener("click", () =>
      document.querySelector(".main-nav")?.classList.toggle("nav-open"),
    );
  function renderAdmin() {
    if (!document.getElementById("inventoryRows")) return;
    document.getElementById("metricProducts").textContent = products.length;
    document.getElementById("metricStock").textContent = products.reduce(
      (s, p) => s + p.stock,
      0,
    );
    document.getElementById("metricOrders").textContent = orders.length;
    document.getElementById("metricRevenue").textContent = money(
      orders.reduce((s, o) => s + o.total, 0),
    );
    let q = (document.getElementById("adminSearch")?.value || "").toLowerCase();
    document.getElementById("inventoryRows").innerHTML = products
      .filter((p) => (p.name + " " + p.category).toLowerCase().includes(q))
      .map(
        (p) =>
          `<tr><td><div class="table-product"><span>${esc(p.symbol)}</span><b>${esc(p.name)}</b></div></td><td>${esc(p.category)}</td><td>${money(p.price)}</td><td>${p.stock}</td><td><span class="status ${p.stock <= 5 ? "status-low" : "status-good"}">${p.stock <= 0 ? "Habis" : p.stock <= 5 ? "Menipis" : "Tersedia"}</span></td><td><button class="table-action" data-edit="${p.id}">Edit</button><button class="table-action danger" data-delete="${p.id}">Hapus</button></td></tr>`,
      )
      .join("");
    document.getElementById("transactionCount").textContent =
      orders.length + " transaksi";
    document.getElementById("emptyTransactions").style.display = orders.length
      ? "none"
      : "block";
    document.getElementById("transactionRows").innerHTML = orders
      .map(
        (o) =>
          `<tr><td><b>${o.id}</b></td><td>${esc(o.customer)}</td><td>${new Date(o.date).toLocaleDateString("id-ID")}</td><td>${o.items.reduce((s, i) => s + i.qty, 0)} item</td><td><b>${money(o.total)}</b></td><td>${esc(o.payment)}</td></tr>`,
      )
      .join("");
  }
  let modal = document.getElementById("productModal"),
    form = document.getElementById("productForm");
  function showForm(p = null) {
    if (!form) return;
    form.reset();
    form.elements.id.value = p?.id || "";
    if (p)
      ["name", "category", "price", "stock", "tag", "image"].forEach(
        (k) => (form.elements[k].value = p[k] ?? ""),
      );
    document.getElementById("productModalTitle").innerHTML = p
      ? "Edit <em>produk.</em>"
      : "Tambah <em>produk.</em>";
    updateImagePreview();
    modal.classList.add("open");
  }
  function updateImagePreview() {
    let input = form?.elements.image,
      preview = document.getElementById("productImagePreview"),
      img = document.getElementById("productImagePreviewImg");
    if (!input || !preview || !img) return;
    let path = input.value.trim();
    if (path) {
      img.src = path;
      preview.hidden = false;
      img.onerror = () => {
        preview.hidden = true;
      };
    } else {
      preview.hidden = true;
      img.removeAttribute("src");
    }
  }
  form?.elements.image?.addEventListener("input", updateImagePreview);
  document
    .getElementById("addProduct")
    ?.addEventListener("click", () => showForm());
  document
    .getElementById("addProductTop")
    ?.addEventListener("click", () => showForm());
  document
    .getElementById("closeProductModal")
    ?.addEventListener("click", () => modal.classList.remove("open"));
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.remove("open");
  });
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    let d = Object.fromEntries(new FormData(form));
    let item = {
      ...d,
      price: +d.price,
      stock: +d.stock,
      symbol:
        d.category === "Laptop" ? "▱" : d.category === "Smartphone" ? "▯" : "⌁",
      tone: "blue",
    };
    if (d.id) {
      let n = products.findIndex((p) => p.id === d.id);
      if (n > -1) products[n] = { ...products[n], ...item };
    } else {
      item.id = "V" + Date.now().toString().slice(-7);
      products.unshift(item);
    }
    write(K, products);
    modal.classList.remove("open");
    renderAdmin();
    renderProducts();
    notify("Data produk berhasil disimpan.");
  });
  document.getElementById("inventoryRows")?.addEventListener("click", (e) => {
    let ed = e.target.closest("[data-edit]"),
      del = e.target.closest("[data-delete]");
    if (ed) showForm(products.find((p) => p.id === ed.dataset.edit));
    if (del && confirm("Hapus produk ini dari katalog?")) {
      products = products.filter((p) => p.id !== del.dataset.delete);
      write(K, products);
      renderAdmin();
      renderProducts();
      notify("Produk dihapus.");
    }
  });
  document
    .getElementById("adminSearch")
    ?.addEventListener("input", renderAdmin);
  renderProducts();
  renderCart();
  renderAdmin();
  reveal();
})();

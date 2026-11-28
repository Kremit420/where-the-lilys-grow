/* Where the Lily's Grow: loads content/shop.json + content/products.json and builds each page. */
(function () {
  // The <head> of each page sets the theme before it paints. A browser can still hold a page saved before that
  // existed (GitHub Pages lets browsers keep pages 10 minutes), so set it here too: dark unless the visitor chose light.
  if (!document.documentElement.getAttribute("data-theme")) {
    var savedTheme = "dark";
    try { savedTheme = localStorage.getItem("theme") || "dark"; } catch (e) {}
    document.documentElement.setAttribute("data-theme", savedTheme);
  }
  var CATEGORIES = [
    { key: "shirts", name: "Shirts" },
    { key: "hoodies", name: "Hoodies & sweatshirts" },
    { key: "mugs", name: "Mugs" },
    { key: "cups", name: "Cups & tumblers" },
    { key: "plates", name: "License plates" },
    { key: "flags", name: "Flags" },
    { key: "keychains", name: "Key chains" },
    { key: "jewelry", name: "Jewelry" },
    { key: "memorial", name: "Memorial" },
    { key: "other", name: "Everything else" }
  ];
  var SEASONS = {
    christmas: "Christmas", valentines: "Valentine's Day", easter: "Easter", "mothers-day": "Mother's Day",
    "fourth-of-july": "Fourth of July", "back-to-school": "Back to school", fall: "Fall",
    halloween: "Halloween", thanksgiving: "Thanksgiving"
  };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function slug(s) {
    return String(s || "").toLowerCase().replace(/&/g, " and ").replace(/['’]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }
  function money(n) {
    n = Number(n) || 0;
    return "$" + (n % 1 === 0 ? n.toFixed(0) : n.toFixed(2));
  }
  function tel(phone) { return "tel:" + String(phone || "").replace(/[^0-9+]/g, ""); }
  function contactLines() {
    return asList(shop.contacts).filter(function (c) { return c && c.phone; }).map(function (c) {
      return esc(c.name) + ' <a href="' + tel(c.phone) + '">' + esc(c.phone) + "</a>";
    });
  }
  function catName(key) {
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].key === key) return CATEGORIES[i].name;
    return "Everything else";
  }
  function asList(v) { return Array.isArray(v) ? v.filter(function (x) { return x !== "" && x != null; }) : []; }

  // ---------- data ----------
  function load(path) {
    return fetch(path, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error(path + " " + r.status);
      return r.json();
    });
  }

  var shop, all, seasonKey, about, reviews = [];

  function prepare(p) {
    p.id = slug(p.name);
    p.photos = asList(p.photos);
    p.colors = asList(p.colors).filter(function (c) { return c && c.name; });
    p.sizes = asList(p.sizes);
    p.details = asList(p.details);
    p.price = Number(p.price) || 0;
    p.season = p.season && p.season !== "none" ? p.season : "";
    return p;
  }
  function visible(p) {
    if (p.hidden) return false;
    return !p.season || p.season === seasonKey;
  }

  // ---------- pictures ----------
  function picture(p, color, big) {
    var photo = color && color.photo ? color.photo : p.photos[0];
    if (photo) {
      return '<img src="' + esc(photo) + '" alt="' + esc(p.name + (color ? ", " + color.name : "")) + '"' +
        (big ? "" : ' loading="lazy"') + ">";
    }
    var hex = color && color.hex ? color.hex : (p.colors[0] && p.colors[0].hex) || "#FFFFFF";
    return Mock.render(p.mock, hex, p.name);
  }

  function card(p) {
    return '<a class="card" href="item.html?id=' + encodeURIComponent(p.id) + '">' +
      '<div class="card-pic">' + picture(p, p.colors[0]) + "</div>" +
      '<div class="card-text"><h3>' + esc(p.name) + "</h3>" +
      '<p class="card-price">' + money(p.price) + "</p>" +
      (p.season ? '<span class="tag tag-season">' + esc(SEASONS[p.season] || "Seasonal") + "</span>" : "") +
      "</div></a>";
  }

  // ---------- shared chrome ----------
  function chrome(page) {
    var links = [
      ["shop", "shop.html", "Shop"],
      ["about", "about.html", "About"],
      ["shipping", "shipping.html", "Shipping & returns"]
    ];
    var nav = links.map(function (l) {
      return '<a href="' + l[1] + '"' + (page === l[0] ? ' aria-current="page"' : "") + ">" + l[2] + "</a>";
    }).join("");
    if (seasonKey) {
      nav = '<a class="nav-season" href="shop.html?c=season">' + esc(SEASONS[seasonKey]) + "</a>" + nav;
    }
    var head = (shop.preview ? '<div class="preview-strip">Preview site. Items, prices and photos are placeholders.</div>' : "") +
      '<header class="site-head"><div class="wrap head-row">' +
      '<a class="brand" href="index.html" aria-label="' + esc(shop.name) + ', home">' + Mock.lily() + "<span>" + esc(shop.name) + "</span></a>" +
      '<nav class="site-nav" aria-label="Main">' + nav + "</nav>" +
      '<button type="button" class="theme-toggle" id="theme-toggle">' +
      '<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>' +
      '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>' +
      "</button></div></header>";
    $("#head").innerHTML = head;
    var toggle = $("#theme-toggle"), root = document.documentElement;
    function labelToggle() {
      var dark = root.getAttribute("data-theme") === "dark";
      toggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      toggle.title = dark ? "Light mode" : "Dark mode";
    }
    labelToggle();
    toggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
      labelToggle();
    });

    var social = [];
    if (shop.facebook) social.push('Facebook <a href="' + esc(shop.facebook) + '">' + esc(shop.facebookName || "page") + "</a>");
    if (shop.instagram) social.push('<a href="' + esc(shop.instagram) + '">Instagram</a>');
    $("#foot").innerHTML = '<footer class="site-foot"><div class="wrap foot-grid">' +
      '<div><p class="foot-brand">' + esc(shop.name) + "</p><p>Custom gifts for the whole family, made by hand.</p></div>" +
      '<div><p class="foot-head">Questions or custom orders</p>' +
      (contactLines().length ? "<p>" + contactLines().join("<br>") + "</p>" : "") +
      '<p><a href="mailto:' + esc(shop.email) + '">' + esc(shop.email) + "</a></p>" +
      (social.length ? "<p>" + social.join("<br>") + "</p>" : "") + "</div>" +
      '<div><p class="foot-head">Shop</p><p><a href="shop.html">All items</a><br><a href="shipping.html">Shipping & returns</a><br><a href="about.html">About us</a></p></div>' +
      '</div><div class="wrap foot-small">© ' + new Date().getFullYear() + " " + esc(shop.name) + ' <span class="foot-login"><a href="https://app.pagescms.org/" rel="nofollow">Shop login</a></span></div></footer>';
  }

  // ---------- pages ----------
  var pages = {};

  pages.home = function () {
    var items = all.filter(visible);
    var art = $("#hero-art");
    var pick = function (type) {
      for (var i = 0; i < items.length; i++) if (items[i].mock && items[i].mock.type === type && !items[i].photos.length) return items[i];
      return null;
    };
    var tee = pick("tee"), mug = pick("mug"), plate = pick("plate");
    art.innerHTML =
      '<div class="hero-pad"></div>' +
      '<svg class="hero-stem" viewBox="0 0 200 420" aria-hidden="true"><path pathLength="1" d="M120 420C116 330 72 300 86 220C96 160 132 130 118 70" fill="none" stroke="#4F7A5A" stroke-width="6" stroke-linecap="round"/>' +
      '<path pathLength="1" d="M92 300C54 292 30 262 26 226C62 232 86 258 92 300Z" fill="#7FA585"/><path pathLength="1" d="M104 196C140 182 166 152 170 118C136 128 110 156 104 196Z" fill="#7FA585"/></svg>' +
      '<div class="hero-bloom">' + Mock.lily("#E77A9B", "#8A6414") + "</div>" +
      (tee ? '<div class="hero-item hero-tee">' + Mock.render(tee.mock, "#FFFFFF", "") + "</div>" : "") +
      (mug ? '<div class="hero-item hero-mug">' + Mock.render(mug.mock, "#F1C9D0", "") + "</div>" : "") +
      (plate ? '<div class="hero-item hero-plate">' + Mock.render(plate.mock, "#FFFFFF", "") + "</div>" : "");

    var s = $("#season");
    var seasonal = items.filter(function (p) { return p.season; });
    if (seasonKey && seasonal.length) {
      var sz = shop.season || {};
      s.innerHTML = '<div class="wrap"><div class="season-head"><div><h2>' + esc(sz.title || SEASONS[seasonKey]) + "</h2>" +
        (sz.blurb ? "<p>" + esc(sz.blurb) + "</p>" : "") + "</div>" +
        (sz.note ? '<p class="season-note">' + esc(sz.note) + "</p>" : "") + "</div>" +
        '<div class="grid grid-season">' + seasonal.slice(0, 4).map(card).join("") + "</div>" +
        '<p><a class="btn btn-light" href="shop.html?c=season">See all ' + esc(SEASONS[seasonKey]) + " items</a></p></div>";
    } else {
      s.remove();
    }

    $("#cats").innerHTML = CATEGORIES.map(function (c) {
      var inCat = items.filter(function (p) { return p.category === c.key; });
      if (!inCat.length) return "";
      var p = inCat.filter(function (x) { return !x.season; })[0] || inCat[0];
      return '<a class="cat" href="shop.html?c=' + c.key + '"><div class="cat-pic">' + picture(p, p.colors[0]) + "</div>" +
        "<span>" + esc(c.name) + '</span><span class="cat-count">' + inCat.length + (inCat.length === 1 ? " item" : " items") + "</span></a>";
    }).join("");
    var tiles = $("#cats").children.length, cols = 4;
    if (tiles <= 5) cols = Math.max(tiles, 1);
    else if (tiles % 4 === 0) cols = 4;
    else if (tiles % 5 === 0) cols = 5;
    else if (tiles % 3 === 0) cols = 3;
    else cols = tiles % 4 >= tiles % 5 ? 4 : 5;
    $("#cats").style.setProperty("--cols", cols);

    var fav = items.filter(function (p) { return p.featured; });
    if (!fav.length) fav = items.filter(function (p) { return !p.season; });
    $("#favs").innerHTML = fav.slice(0, 4).map(card).join("");

    var fs = $("#free-ship");
    if (fs) fs.textContent = Number(shop.freeShippingOver) > 0
      ? "Shipping is a flat " + money(shop.shippingFlat) + ", and free on orders over " + money(shop.freeShippingOver) + "."
      : "Shipping is a flat " + money(shop.shippingFlat) + " per order.";
  };

  pages.shop = function () {
    var items = all.filter(visible);
    var params = new URLSearchParams(location.search);
    var current = params.get("c") || "all";
    var chips = [{ key: "all", name: "All" }];
    if (seasonKey && items.some(function (p) { return p.season; })) chips.push({ key: "season", name: SEASONS[seasonKey] });
    CATEGORIES.forEach(function (c) {
      if (items.some(function (p) { return p.category === c.key; })) chips.push(c);
    });
    if (!chips.some(function (c) { return c.key === current; })) current = "all";

    var bar = $("#filters"), grid = $("#shop-grid"), count = $("#shop-count"), title = $("#shop-title");
    function draw() {
      bar.innerHTML = chips.map(function (c) {
        return '<button type="button" class="chip" data-c="' + c.key + '" aria-pressed="' + (c.key === current) + '">' + esc(c.name) + "</button>";
      }).join("");
      var list = items.filter(function (p) {
        if (current === "all") return true;
        if (current === "season") return !!p.season;
        return p.category === current;
      });
      title.textContent = current === "all" ? "Shop everything" : current === "season" ? SEASONS[seasonKey] : catName(current);
      count.textContent = list.length + (list.length === 1 ? " item" : " items");
      grid.innerHTML = list.length ? list.map(card).join("")
        : '<p class="empty">Nothing here right now. New items are on the way, so check back soon.</p>';
    }
    bar.addEventListener("click", function (e) {
      var b = e.target.closest(".chip");
      if (!b) return;
      current = b.getAttribute("data-c");
      var url = current === "all" ? "shop.html" : "shop.html?c=" + current;
      history.replaceState(null, "", url);
      draw();
    });
    draw();
  };

  // ---------- reviews: only ones she has ticked "Show on the site" ----------
  function stars(n) {
    n = Math.max(0, Math.min(5, Math.round(Number(n) || 0)));
    return '<span class="stars" role="img" aria-label="' + n + ' out of 5 stars">' +
      '<span aria-hidden="true">' + "\u2605\u2605\u2605\u2605\u2605".slice(0, n) + '<span class="stars-off">' + "\u2605\u2605\u2605\u2605\u2605".slice(0, 5 - n) + "</span></span></span>";
  }
  function when(d) {
    var t = d ? new Date(String(d) + "T12:00:00") : null;
    return t && !isNaN(t) ? t.toLocaleDateString("en-US", { month: "long", year: "numeric" }) : "";
  }
  function drawReviews(p) {
    var box = $("#reviews");
    if (!box) return;
    var list = reviews.filter(function (r) { return r && r.show && r.text && slug(r.item) === p.id; })
      .sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); });
    var ask = "mailto:" + encodeURIComponent(shop.email) + "?subject=" + encodeURIComponent("Review: " + p.name) +
      "&body=" + encodeURIComponent("Item: " + p.name + "\nYour name, as you'd like it shown:\nStars (1 to 5):\nYour review:\n");
    var head = '<div class="reviews-head"><h2>Reviews</h2>';
    if (list.length) {
      var avg = list.reduce(function (s, r) { return s + (Number(r.rating) || 0); }, 0) / list.length;
      head += '<p class="reviews-sum">' + stars(avg) + " <strong>" + avg.toFixed(1) + "</strong> out of 5, from " +
        list.length + (list.length === 1 ? " review" : " reviews") + "</p>";
    }
    head += "</div>";
    var body = list.length
      ? '<ul class="review-list">' + list.map(function (r) {
          return '<li class="review">' + stars(r.rating) + "<p>" + esc(r.text).replace(/\n/g, "<br>") + "</p>" +
            '<p class="review-by">' + esc(r.name || "A happy customer") + (when(r.date) ? ", " + when(r.date) : "") + "</p></li>";
        }).join("") + "</ul>"
      : '<p class="reviews-empty">No reviews yet. Ordered this one? We would love to hear how you like it.</p>';
    box.innerHTML = '<div class="wrap">' + head + body +
      '<p><a class="btn btn-outline" href="' + ask + '">Leave a review</a></p>' +
      '<p class="fine">Reviews appear here once we have read them.</p></div>';
  }

  pages.item = function () {
    var id = new URLSearchParams(location.search).get("id");
    var p = all.filter(function (x) { return x.id === id; })[0];
    var root = $("#item");
    if (!p || p.hidden) {
      root.innerHTML = '<div class="wrap missing"><h1>That item isn\'t available</h1><p>It may have sold out or been taken down.</p>' +
        '<p><a class="btn" href="shop.html">Browse the shop</a></p></div>';
      return;
    }
    document.title = p.name + " | " + shop.name;
    var state = { color: p.colors[0] || null, size: p.sizes.length === 1 ? p.sizes[0] : "", photo: 0 };
    var offSeason = p.season && p.season !== seasonKey;

    function photoList() {
      var list = p.photos.slice();
      if (state.color && state.color.photo && list.indexOf(state.color.photo) === -1) list.unshift(state.color.photo);
      return list;
    }

    function buyLink() {
      var l = p.buyLink;
      if (!l || typeof l !== "string") return "";
      return /^https:\/\//.test(l.trim()) ? l.trim() : "";
    }

    function mailto() {
      var lines = ["Hi! I'd like to order:", "", p.name + " (" + money(p.price) + ")"];
      if (state.color) lines.push("Color: " + state.color.name);
      if (state.size) lines.push("Size: " + state.size);
      if (p.customText) lines.push(p.customText + ": ");
      lines.push("Quantity: 1", "", "My shipping address:", "");
      return "mailto:" + encodeURIComponent(shop.email) + "?subject=" + encodeURIComponent("Order: " + p.name) +
        "&body=" + encodeURIComponent(lines.join("\n"));
    }

    function draw() {
      var photos = photoList();
      var main = photos.length
        ? '<img src="' + esc(photos[Math.min(state.photo, photos.length - 1)]) + '" alt="' + esc(p.name) + '">'
        : picture(p, state.color, true);
      var thumbs = photos.length > 1 ? '<div class="thumbs">' + photos.map(function (src, i) {
        return '<button type="button" class="thumb" data-photo="' + i + '" aria-label="Photo ' + (i + 1) + '" aria-pressed="' + (i === state.photo) + '"><img src="' + esc(src) + '" alt=""></button>';
      }).join("") + "</div>" : "";

      var colors = p.colors.length > 1 ? '<fieldset class="opt"><legend>Color: <strong>' + esc(state.color.name) + "</strong></legend><div class=\"swatches\">" +
        p.colors.map(function (c, i) {
          var dot = c.hex ? ' style="--dot:' + esc(c.hex) + '"' : "";
          return '<button type="button" class="swatch' + (c.hex ? "" : " swatch-word") + '" data-color="' + i + '"' + dot +
            ' aria-pressed="' + (c === state.color) + '" aria-label="' + esc(c.name) + '">' + (c.hex ? "" : esc(c.name)) + "</button>";
        }).join("") + "</div></fieldset>" : (p.colors.length === 1 ? '<p class="opt-one">Color: ' + esc(p.colors[0].name) + "</p>" : "");

      var sizes = p.sizes.length > 1 ? '<fieldset class="opt"><legend>Size' + (state.size ? ": <strong>" + esc(state.size) + "</strong>" : "") + "</legend><div class=\"chips\">" +
        p.sizes.map(function (s) {
          return '<button type="button" class="chip" data-size="' + esc(s) + '" aria-pressed="' + (s === state.size) + '">' + esc(s) + "</button>";
        }).join("") + "</div></fieldset>" : (p.sizes.length === 1 ? '<p class="opt-one">Size: ' + esc(p.sizes[0]) + "</p>" : "");

      var link = buyLink();
      var buy;
      if (offSeason) {
        buy = '<p class="note">This is a ' + esc(SEASONS[p.season] || "seasonal") + " item and isn't for sale right now.</p>";
      } else if (link) {
        buy = '<a class="btn btn-buy" id="buy" href="' + esc(link) + '">Buy now, ' + money(p.price) + "</a>" +
          '<p class="fine">Secure checkout by Stripe. You\'ll confirm ' + (p.sizes.length > 1 || p.colors.length > 1 ? "your size and color, " : "") +
          (p.customText ? "your custom text, " : "") + "shipping address and payment on the next page.</p>";
      } else {
        buy = '<a class="btn btn-buy" id="buy" href="' + mailto() + '">Email to order</a>' +
          '<p class="fine">Online checkout is coming soon. This opens an email with your choices filled in, and we\'ll reply with payment details.' +
          (contactLines().length ? " You can also call or text " + contactLines().join(" or ") + "." : "") + "</p>";
      }

      root.innerHTML = '<div class="wrap">' +
        '<p class="crumbs"><a href="shop.html">Shop</a> / <a href="shop.html?c=' + esc(p.category) + '">' + esc(catName(p.category)) + "</a></p>" +
        '<div class="item-grid"><div class="gallery"><div class="gallery-main">' + main + "</div>" + thumbs + "</div>" +
        '<div class="item-info">' +
        (p.season ? '<span class="tag tag-season">' + esc(SEASONS[p.season] || "Seasonal") + "</span>" : "") +
        "<h1>" + esc(p.name) + "</h1>" +
        '<p class="item-price">' + money(p.price) + "</p>" +
        (p.description ? '<p class="item-desc">' + esc(p.description) + "</p>" : "") +
        colors + sizes +
        (p.customText ? '<p class="custom-note">Personalized: ' + esc(p.customText) + "</p>" : "") +
        '<div class="buy-box">' + buy + '<p class="size-warn" id="size-warn" hidden>Pick a size first.</p></div>' +
        (p.details.length ? '<ul class="details">' + p.details.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") + "</ul>" : "") +
        '<p class="ship-line">Made to order in ' + esc(shop.makeTime || "a few days") + '. <a href="shipping.html">Shipping & returns</a></p>' +
        "</div></div></div>";
    }

    root.addEventListener("click", function (e) {
      var t;
      if ((t = e.target.closest("[data-color]"))) { state.color = p.colors[+t.getAttribute("data-color")]; state.photo = 0; draw(); }
      else if ((t = e.target.closest("[data-size]"))) { state.size = t.getAttribute("data-size"); draw(); }
      else if ((t = e.target.closest("[data-photo]"))) { state.photo = +t.getAttribute("data-photo"); draw(); }
      else if ((t = e.target.closest("#buy")) && p.sizes.length > 1 && !state.size && !buyLink()) {
        e.preventDefault();
        $("#size-warn").hidden = false;
      }
    });
    draw();

    drawReviews(p);

    var more = all.filter(function (x) { return visible(x) && x.category === p.category && x.id !== p.id; }).slice(0, 4);
    var m = $("#more");
    if (more.length) {
      m.innerHTML = '<div class="wrap"><h2>More ' + esc(catName(p.category).toLowerCase()) + '</h2><div class="grid">' + more.map(card).join("") + "</div></div>";
    } else m.remove();
  };

  pages.shipping = function () {
    document.querySelectorAll("[data-fill]").forEach(function (el) {
      var k = el.getAttribute("data-fill");
      if (k === "flat") el.textContent = money(shop.shippingFlat);
      else if (k === "free") el.textContent = Number(shop.freeShippingOver) > 0 ? "Orders over " + money(shop.freeShippingOver) + " ship free." : "";
      else if (k === "make") el.textContent = shop.makeTime || "a few days";
      else if (k === "email") { el.textContent = shop.email; el.href = "mailto:" + shop.email; }
      else if (k === "contacts") { var c = contactLines(); if (c.length) el.innerHTML = " Or call or text " + c.join(" or ") + "."; }
    });
  };
  pages.about = function () {
    pages.shipping();
    var a = about || {};
    if (a.title) $("#story-title").textContent = a.title;
    if (a.photo) {
      $("#story-img").src = a.photo;
      $("#story-img").alt = a.photoAlt || "";
      $("#story-photo").hidden = false;
    }
    if (a.tagline) { $("#story-tagline").textContent = a.tagline; $("#story-tagline").hidden = false; }
    var paras = String(a.story || "").split(/\n\s*\n/).map(function (t) { return t.trim(); }).filter(Boolean);
    $("#story-text").innerHTML = paras.length
      ? paras.map(function (t) { return "<p>" + esc(t).replace(/\n/g, "<br>") + "</p>"; }).join("")
      : '<p class="placeholder-note">This is where your story goes: who Lily is, how the shop began, and what it means to your family. ' +
        "Write it in the shop login under About page, in your own words.</p>";
    $("#story-custom").textContent = a.customOrders || "We do custom orders.";
  };

  // ---------- boot ----------
  var page = document.body.getAttribute("data-page");
  Promise.all([load("content/shop.json"), load("content/products.json"),
    page === "about" ? load("content/about.json").catch(function () { return {}; }) : null,
    page === "item" ? load("content/reviews.json").catch(function () { return {}; }) : null]).then(function (r) {
    shop = r[0] || {};
    about = r[2] || {};
    reviews = asList((r[3] || {}).reviews);
    shop.name = shop.name || "Where the Lily's Grow";
    var key = shop.season && shop.season.key;
    seasonKey = key && key !== "off" && SEASONS[key] ? key : "";
    all = asList((r[1] || {}).products).map(prepare);
    chrome(page);
    if (pages[page]) pages[page]();
    document.body.classList.add("ready");
  }).catch(function (err) {
    console.error(err);
    var main = document.getElementById("main");
    if (main) main.insertAdjacentHTML("afterbegin", '<div class="wrap load-error"><p>The shop couldn\'t load its items. Refresh the page to try again.</p></div>');
  });
})();

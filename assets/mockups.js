/* Draws placeholder product pictures (shirt, hoodie, mug, tumbler, plate,
   necklace, earrings, ornament, tote bag) as SVG
   in the item's colour. Real photos replace these automatically. */
(function () {
  function luminance(hex) {
    var h = (hex || "#ffffff").replace("#", "");
    if (h.length === 3) h = h.split("").map(function (c) { return c + c; }).join("");
    var n = parseInt(h, 16);
    if (isNaN(n)) return 1;
    var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  }
  function shade(hex, amt) {
    var h = (hex || "#ffffff").replace("#", "");
    if (h.length === 3) h = h.split("").map(function (c) { return c + c; }).join("");
    var n = parseInt(h, 16);
    if (isNaN(n)) n = 0xffffff;
    var f = function (v) { return Math.max(0, Math.min(255, Math.round(v + amt * 255))); };
    var r = f((n >> 16) & 255), g = f((n >> 8) & 255), b = f(n & 255);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  function esc(s) {
    return String(s || "").replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  // A six-petal lily, centred on 0,0, about 120 units across at scale 1.
  function lily(x, y, s, petal, heart) {
    var petals = "";
    for (var i = 0; i < 6; i++) {
      var outer = i % 2 === 0;
      petals += '<path d="M0 0C' + (outer ? "13 -20 12 -46 0 -60C-12 -46 -13 -20" : "10 -16 9 -38 0 -50C-9 -38 -10 -16") +
        ' 0 0Z" fill="' + petal + '" opacity="' + (outer ? 1 : 0.82) + '" transform="rotate(' + (i * 60 + 30) + ')"/>';
    }
    var stamens = "";
    [-24, 0, 24].forEach(function (a) {
      stamens += '<g transform="rotate(' + a + ')"><line x1="0" y1="0" x2="0" y2="-30" stroke="' + heart +
        '" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="0" cy="-32" rx="3.4" ry="5" fill="' + heart + '"/></g>';
    });
    return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')">' + petals + stamens +
      '<circle r="6" fill="' + heart + '"/></g>';
  }

  function inks(color) {
    var dark = luminance(color) < 0.45;
    return {
      petal: dark ? "#F6D4DB" : "#D9577F",
      heart: dark ? "#F3C24B" : "#7A5A12",
      text: dark ? "#FFFFFF" : "#22352C",
      line: dark ? "rgba(255,255,255,.18)" : "rgba(34,53,44,.18)",
      edge: shade(color, -0.12)
    };
  }

  // Splits text longer than maxChars onto two lines at the space nearest the middle.
  function split(text, maxChars) {
    text = String(text || "");
    if (text.length <= maxChars || text.indexOf(" ") < 0) return [text];
    var mid = text.length / 2, best = -1;
    for (var i = 0; i < text.length; i++) {
      if (text[i] === " " && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
    }
    return [text.slice(0, best), text.slice(best + 1)];
  }

  function fitSize(text, base, maxChars) {
    var lines = split(text, maxChars);
    var n = Math.max.apply(null, lines.map(function (l) { return l.length; }));
    return n > maxChars ? Math.max(base * 0.5, base * maxChars / n) : base;
  }

  function word(text, x, y, size, fill, family, maxChars) {
    if (!text) return "";
    var lines = maxChars ? split(text, maxChars) : [String(text)];
    var lh = size * 1.1;
    var y0 = y - (lines.length - 1) * lh / 2;
    return '<text text-anchor="middle" font-family="' + (family || "Figtree, Arial, sans-serif") +
      '" font-weight="800" font-size="' + size + '" fill="' + fill + '">' +
      lines.map(function (l, i) { return '<tspan x="' + x + '" y="' + (y0 + i * lh) + '">' + esc(l) + "</tspan>"; }).join("") + "</text>";
  }

  var shapes = {
    tee: function (c, k, m) {
      return '<path d="M140 70 98 86 42 132 80 188 116 168 116 342H284V168L320 188 358 132 302 86 260 70C250 96 226 106 200 106S150 96 140 70Z" fill="' + c +
        '" stroke="' + k.edge + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M140 70C150 96 174 106 200 106S250 96 260 70" fill="none" stroke="' + k.edge + '" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M116 168 104 150M284 168 296 150" stroke="' + k.line + '" stroke-width="3"/>' +
        lily(200, 196, 0.74, k.petal, k.heart) + word(m.text, 200, 284, fitSize(m.text, 22, 13), k.text, null, 13);
    },
    hoodie: function (c, k, m) {
      return '<path d="M136 86 96 100 52 178 58 306H96L112 196 112 346H288L288 196 304 306H342L348 178 304 100 264 86Z" fill="' + c +
        '" stroke="' + k.edge + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M140 92C134 46 266 46 260 92C250 120 150 120 140 92Z" fill="' + k.edge + '"/>' +
        '<path d="M156 92C156 66 244 66 244 92C236 108 164 108 156 92Z" fill="' + shade(c, -0.22) + '"/>' +
        '<path d="M186 110 182 158M214 110 218 158" stroke="' + k.text + '" stroke-width="3" stroke-linecap="round" opacity=".55"/>' +
        '<path d="M146 270H254L268 320H132Z" fill="none" stroke="' + k.line + '" stroke-width="3"/>' +
        lily(200, 192, 0.6, k.petal, k.heart) + word(m.text, 200, 256, fitSize(m.text, 20, 13), k.text, null, 13);
    },
    crew: function (c, k, m) {
      return '<path d="M144 80 98 94 52 178 58 306H96L112 196 112 346H288L288 196 304 306H342L348 178 302 94 256 80C246 100 226 110 200 110S154 100 144 80Z" fill="' + c +
        '" stroke="' + k.edge + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M144 80C154 100 174 110 200 110S246 100 256 80" fill="none" stroke="' + k.edge + '" stroke-width="9" stroke-linecap="round"/>' +
        '<path d="M112 330H288" stroke="' + k.edge + '" stroke-width="8"/>' +
        lily(240, 156, 0.34, k.petal, k.heart) + word(m.text, 200, 230, fitSize(m.text, 20, 13), k.text, null, 13);
    },
    mug: function (c, k, m) {
      return '<path d="M276 160C338 160 338 276 276 276" fill="none" stroke="' + k.edge + '" stroke-width="26" stroke-linecap="round"/>' +
        '<path d="M276 160C338 160 338 276 276 276" fill="none" stroke="' + c + '" stroke-width="18" stroke-linecap="round"/>' +
        '<path d="M104 116H284V306C284 322 272 334 256 334H132C116 334 104 322 104 306Z" fill="' + c + '" stroke="' + k.edge + '" stroke-width="3"/>' +
        '<ellipse cx="194" cy="116" rx="90" ry="14" fill="' + shade(c, -0.18) + '" stroke="' + k.edge + '" stroke-width="3"/>' +
        lily(194, 210, 0.62, k.petal, k.heart) + word(m.text, 194, 290, fitSize(m.text, 19, 12), k.text, null, 12);
    },
    tumbler: function (c, k, m) {
      var s = m.small ? 0.82 : 1;
      return '<g transform="translate(200 210) scale(' + s + ') translate(-200 -210)">' +
        '<path d="M228 24 216 84" stroke="' + k.edge + '" stroke-width="10" stroke-linecap="round"/>' +
        '<rect x="130" y="70" width="140" height="30" rx="9" fill="' + shade(c, -0.2) + '" stroke="' + k.edge + '" stroke-width="3"/>' +
        '<path d="M138 100H262L246 350C245 360 238 366 228 366H172C162 366 155 360 154 350Z" fill="' + c + '" stroke="' + k.edge + '" stroke-width="3"/>' +
        '<path d="M152 130H248" stroke="' + k.line + '" stroke-width="3"/>' +
        lily(200, 214, 0.56, k.petal, k.heart) + word(m.text, 200, 292, fitSize(m.text, m.small ? 30 : 20, 8), k.text, null, 8) + "</g>";
    },
    plate: function (c, k, m) {
      var holes = [[86, 150], [314, 150], [86, 250], [314, 250]].map(function (p) {
        return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6" fill="' + shade(c, -0.25) + '"/>';
      }).join("");
      return '<g transform="rotate(-4 200 200)"><rect x="40" y="118" width="320" height="164" rx="16" fill="' + c + '" stroke="' + k.edge + '" stroke-width="3"/>' +
        '<rect x="52" y="130" width="296" height="140" rx="10" fill="none" stroke="#D9577F" stroke-width="3"/>' +
        holes +
        word("where the lily's grow", 200, 160, 15, "#D9577F") +
        lily(84, 216, 0.3, "#D9577F", "#7A5A12") +
        word(m.text, 222, 236, fitSize(m.text, 60, 5), "#22352C", "Figtree, Arial, sans-serif").replace("<text ", '<text letter-spacing="3" ') +
        "</g>";
    },
    necklace: function (c, k, m) {
      var metal = shade(c, -0.18);
      return '<path d="M92 24C92 176 156 206 200 206S308 176 308 24" fill="none" stroke="' + metal + '" stroke-width="5" stroke-dasharray="7 5" stroke-linecap="round"/>' +
        '<rect x="191" y="200" width="18" height="26" rx="7" fill="' + c + '" stroke="' + metal + '" stroke-width="3"/>' +
        '<circle cx="200" cy="282" r="62" fill="' + c + '" stroke="' + metal + '" stroke-width="4"/>' +
        '<circle cx="200" cy="282" r="47" fill="#FFFDF8"/>' +
        lily(200, 282, 0.6, "#D9577F", "#7A5A12") +
        word(m.text, 200, 378, 18, "#22352C", null, 24);
    },
    earrings: function (c, k, m) {
      return [138, 262].map(function (x) {
        return '<path d="M' + (x + 4) + " 96C" + (x - 26) + " 92 " + (x - 24) + " 44 " + x + " 44S" + (x + 22) + " 66 " + x + ' 74" fill="none" stroke="#C9A24A" stroke-width="5" stroke-linecap="round"/>' +
          '<line x1="' + x + '" y1="74" x2="' + x + '" y2="134" stroke="#C9A24A" stroke-width="4"/>' +
          '<circle cx="' + x + '" cy="134" r="7" fill="#C9A24A"/>' +
          '<path d="M' + x + " 140C" + (x + 54) + " 196 " + (x + 54) + " 300 " + x + " 300S" + (x - 54) + " 196 " + x + ' 140Z" fill="' + c + '" stroke="' + k.edge + '" stroke-width="3"/>' +
          lily(x, 236, 0.52, k.petal, k.heart);
      }).join("") + word(m.text, 200, 362, 18, "#22352C", null, 24);
    },
    ornament: function (c, k, m) {
      return '<path d="M200 22V64" stroke="#B03A64" stroke-width="4"/>' +
        '<circle cx="200" cy="74" r="12" fill="none" stroke="#C9A24A" stroke-width="5"/>' +
        '<rect x="174" y="84" width="52" height="26" rx="6" fill="#C9A24A"/>' +
        '<circle cx="200" cy="238" r="134" fill="' + c + '" stroke="' + k.edge + '" stroke-width="3"/>' +
        '<circle cx="200" cy="238" r="118" fill="none" stroke="' + k.line + '" stroke-width="3"/>' +
        lily(200, 192, 0.5, k.petal, k.heart) +
        word(m.text, 200, 284, fitSize(m.text, 30, 10), k.text, null, 10);
    },
    tote: function (c, k, m) {
      return '<path d="M146 150C146 52 254 52 254 150" fill="none" stroke="' + k.edge + '" stroke-width="14" stroke-linecap="round"/>' +
        '<path d="M146 150C146 52 254 52 254 150" fill="none" stroke="' + c + '" stroke-width="8" stroke-linecap="round"/>' +
        '<path d="M98 140H302L316 354H84Z" fill="' + c + '" stroke="' + k.edge + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M98 164H302" stroke="' + k.line + '" stroke-width="3"/>' +
        lily(200, 232, 0.66, k.petal, k.heart) +
        word(m.text, 200, 314, fitSize(m.text, 21, 13), k.text, null, 13);
    },
    flag: function (c, k, m) {
      return '<path d="M112 46V384M112 384 96 396M112 384 128 396" stroke="#7C7F7D" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M108 54H306" stroke="#7C7F7D" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M126 60H292V318L209 290 126 318Z" fill="' + c + '" stroke="' + k.edge + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M126 74H292" stroke="' + k.line + '" stroke-width="3"/>' +
        lily(209, 158, 0.66, k.petal, k.heart) +
        word(m.text, 209, 242, fitSize(m.text, 26, 10), k.text, null, 10);
    },
    keychain: function (c, k, m) {
      return '<circle cx="200" cy="78" r="40" fill="none" stroke="#AEB5BB" stroke-width="8"/>' +
        '<circle cx="200" cy="130" r="11" fill="none" stroke="#AEB5BB" stroke-width="6"/>' +
        '<rect x="118" y="142" width="164" height="216" rx="46" fill="' + c + '" stroke="' + k.edge + '" stroke-width="3"/>' +
        '<circle cx="200" cy="166" r="9" fill="#E7EFE6" stroke="' + k.edge + '" stroke-width="2"/>' +
        lily(200, 232, 0.56, k.petal, k.heart) +
        word(m.text, 200, 312, fitSize(m.text, 30, 7), k.text, null, 7);
    },
    sippy: function (c, k, m) {
      var handle = function (d) {
        return '<path d="' + d + '" fill="none" stroke="' + k.edge + '" stroke-width="22" stroke-linecap="round"/>' +
          '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="14" stroke-linecap="round"/>';
      };
      return handle("M150 184C96 184 96 268 150 268") + handle("M250 184C304 184 304 268 250 268") +
        '<path d="M178 112C180 70 220 70 222 112Z" fill="' + shade(c, -0.2) + '" stroke="' + k.edge + '" stroke-width="3"/>' +
        '<rect x="134" y="108" width="132" height="34" rx="12" fill="' + shade(c, -0.14) + '" stroke="' + k.edge + '" stroke-width="3"/>' +
        '<path d="M144 142H256L248 336C247 350 238 358 224 358H176C162 358 153 350 152 336Z" fill="' + c + '" stroke="' + k.edge + '" stroke-width="3"/>' +
        lily(200, 214, 0.5, k.petal, k.heart) +
        word(m.text, 200, 298, fitSize(m.text, 28, 7), k.text, null, 7);
    }
  };

  window.Mock = {
    render: function (mock, color, label) {
      mock = mock || {};
      var fn = shapes[mock.type] || shapes.tee;
      var c = color || "#FFFFFF";
      return '<svg class="mock" viewBox="0 0 400 400" role="img" aria-label="' + esc(label || "Placeholder picture") + '">' +
        fn(c, inks(c), mock) + "</svg>";
    },
    lily: function (petal, heart) {
      return '<svg viewBox="-64 -64 128 128" aria-hidden="true">' + lily(0, 0, 1, petal || "#D9577F", heart || "#7A5A12") + "</svg>";
    }
  };
})();

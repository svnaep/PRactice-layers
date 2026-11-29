(function () {
  var cs = new CSInterface();
  var statusEl = document.getElementById("statusText");
  var PREFS_KEY = "pl_prefs_v2";

  /* ── DEFAULT PREFS ── */
  var DEFAULTS = {
    surface:       "glass",
    theme:         "dark",
    accent:        "indigo",
    grad:          "default",
    customAccent:  null,
    customBg:      null,
    customSurface: null,
    compact:       false,
    desc:          true,
    rounded:       true,
    anim:          true,
    glow:          true,
    iconmode:      "emoji",
    activeCat:     "layer"
  };

  /* ── TOOL CATALOG ── */
  var TOOLS = {
    layer: {
      title: "Layer Tools",
      cls:   "c-layer",
      items: [
        { name:"Adjustment Layer", desc:"Non-destructive colour/fx layer", icon:"🎚", badge:"ADJ", action:"createAdjustment" },
        { name:"Null Object",      desc:"Invisible control / parent layer", icon:"⊕", badge:"NUL", action:"createNull" },
        { name:"Solid Layer",      desc:"New solid colour layer",           icon:"▬", badge:"SOL", action:"createSolid" },
        { name:"Shape Layer",      desc:"New vector shape layer",           icon:"◇", badge:"SHA", action:"createShape" },
        { name:"Text Layer",       desc:"New editable text layer",          icon:"T", badge:"TXT", action:"createText" }
      ]
    },
    "3d": {
      title: "3D Objects",
      cls:   "c-3d",
      items: [
        { name:"Camera",         desc:"Add a new camera to comp",    icon:"🎥", badge:"CAM", action:"createCamera" },
        { name:"Light",          desc:"Add a new light to comp",     icon:"💡", badge:"LGT", action:"createLight" },
        { name:"Freeze Frame",   desc:"Time-remap & hold at playhead", icon:"⏸", badge:"FRZ", action:"freezeFrame" },
        { name:"Fit to Comp",    desc:"Scale layer to fill comp",    icon:"⤢",  badge:"FIT", action:"fitToComp" }
      ]
    },
    fx: {
      title: "Quick Effects",
      cls:   "c-fx",
      items: [
        { name:"Fill",           desc:"Solid colour fill effect",         icon:"🎨", badge:"FILL", action:"fxFill" },
        { name:"Tint",           desc:"Two-colour tint effect",           icon:"🖌", badge:"TINT", action:"fxTint" },
        { name:"Gaussian Blur",  desc:"Blur effect (repeat edge fix)",    icon:"〰", badge:"BLUR", action:"fxBlur" },
        { name:"Hue / Saturation", desc:"Shift hue, sat, lightness",     icon:"🌈", badge:"HUE",  action:"fxHueSat" },
        { name:"Curves",         desc:"RGB / channel curves",             icon:"〜", badge:"CURV", action:"fxCurves" },
        { name:"Lumetri Color",  desc:"Full colour-grade suite",          icon:"🎞", badge:"LUM",  action:"fxLumetri" },
        { name:"Drop Shadow",    desc:"Classic drop shadow",              icon:"◼", badge:"DSH",  action:"fxDropShadow" },
        { name:"Motion Tile",    desc:"Mirror / tile edges",              icon:"⊞", badge:"MIR",  action:"fxMirror" }
      ]
    },
    time: {
      title: "Time & Sequence",
      cls:   "c-time",
      items: [
        { name:"Sequence Layers", desc:"Place layers end-to-end",          icon:"⏭", badge:"SEQ", action:"sequenceLayers" },
        { name:"Stagger Layers",  desc:"Offset each layer by N frames",    icon:"≋",  badge:"STG", action:"runStagger" },
        { name:"Reverse Order",   desc:"Flip layer stack order",           icon:"⇅",  badge:"REV", action:"reverseOrder" },
        { name:"Trim In",         desc:"Set in-point to playhead",         icon:"⬥",  badge:"IN",  action:"trimInToPlayhead" },
        { name:"Trim Out",        desc:"Set out-point to playhead",        icon:"⬦",  badge:"OUT", action:"trimOutToPlayhead" }
      ]
    },
    align: {
      title: "Align & Transform",
      cls:   "c-align",
      items: [
        { name:"Center Anchor",   desc:"Move anchor to layer centre",      icon:"⊙",  badge:"ANC", action:"centerAnchor" },
        { name:"Center in Comp",  desc:"Move layer to comp centre",        icon:"⊡",  badge:"CTR", action:"centerInComp" },
        { name:"Parent to Null",  desc:"Create null, parent selection",    icon:"⤴",  badge:"PNL", action:"parentToNull" },
        { name:"Unparent",        desc:"Remove parent from selection",     icon:"⤵",  badge:"UNP", action:"unparentSelected" },
        { name:"Precomp Each",    desc:"Pre-compose each layer separately",icon:"⧉",  badge:"PCE", action:"precompIndividual" },
        { name:"Batch Rename",    desc:"Rename selection with prefix",     icon:"✏",  badge:"REN", action:"runRename" }
      ]
    }
  };

  /* ── LOAD / SAVE PREFS ── */
  function loadPrefs() {
    try { return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(PREFS_KEY))); }
    catch (e) { return Object.assign({}, DEFAULTS); }
  }
  function savePrefs() {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) {}
  }

  var prefs = loadPrefs();

  /* ── APPLY PREFS ── */
  function applyPrefs() {
    document.body.setAttribute("data-surface",  prefs.surface);
    document.body.setAttribute("data-theme",    prefs.theme);
    document.body.setAttribute("data-accent",   prefs.accent);
    document.body.setAttribute("data-grad",     prefs.grad);
    document.body.setAttribute("data-iconmode", prefs.iconmode);
    document.body.classList.toggle("compact",  prefs.compact);
    document.body.classList.toggle("nodesc",   !prefs.desc);
    document.body.classList.toggle("sharp",    !prefs.rounded);
    document.body.classList.toggle("anim",     prefs.anim);
    document.body.classList.toggle("no-glow",  !prefs.glow);

    var rootStyle = document.documentElement.style;
    if (prefs.customAccent) {
      rootStyle.setProperty("--ac", prefs.customAccent);
    } else {
      rootStyle.removeProperty("--ac");
    }
    if (prefs.customBg) {
      rootStyle.setProperty("--bg", prefs.customBg);
    } else {
      rootStyle.removeProperty("--bg");
    }
    if (prefs.customSurface) {
      rootStyle.setProperty("--bg-deep", prefs.customSurface);
      rootStyle.setProperty("--surface", prefs.customSurface);
    } else {
      rootStyle.removeProperty("--bg-deep");
      rootStyle.removeProperty("--surface");
    }

    // sync style-tab toggles
    var cToggle = document.getElementById("compactToggle");
    var dToggle = document.getElementById("descToggle");
    var rToggle = document.getElementById("roundedToggle");
    var aToggle = document.getElementById("animToggle");
    var gToggle = document.getElementById("glowToggle");
    if (cToggle) cToggle.checked = prefs.compact;
    if (dToggle) dToggle.checked = prefs.desc;
    if (rToggle) rToggle.checked = prefs.rounded;
    if (aToggle) aToggle.checked = prefs.anim;
    if (gToggle) gToggle.checked = prefs.glow;

    // sync custom color inputs
    var caEl = document.getElementById("customAccent");
    var cbEl = document.getElementById("customBg");
    var csEl = document.getElementById("customSurface");
    var caHex = document.getElementById("customAccentHex");
    var cbHex = document.getElementById("customBgHex");
    var csHex = document.getElementById("customSurfaceHex");
    var acVal = prefs.customAccent || "#818cf8";
    var bgVal = prefs.customBg || "#0e1117";
    var sfVal = prefs.customSurface || "#080b12";
    if (caEl) caEl.value = acVal;
    if (cbEl) cbEl.value = bgVal;
    if (csEl) csEl.value = sfVal;
    if (caHex) caHex.textContent = acVal;
    if (cbHex) cbHex.textContent = bgVal;
    if (csHex) csHex.textContent = sfVal;

    // sync seg/swatch active states
    syncActive("[data-set-surface]",  "data-set-surface",  prefs.surface);
    syncActive("[data-set-theme]",    "data-set-theme",    prefs.theme);
    syncActive("[data-set-accent]",   "data-set-accent",   prefs.customAccent ? "" : prefs.accent);
    syncActive("[data-set-grad]",     "data-set-grad",     prefs.grad);
    syncActive("[data-set-iconmode]", "data-set-iconmode", prefs.iconmode);
  }

  function syncActive(selector, attr, value) {
    var els = document.querySelectorAll(selector);
    for (var i = 0; i < els.length; i++) {
      els[i].classList.toggle("active", els[i].getAttribute(attr) === value);
    }
  }

  applyPrefs();

  /* ── TAB SWITCHING ── */
  function switchView(id) {
    var views = document.querySelectorAll(".app-view");
    for (var i = 0; i < views.length; i++) {
      views[i].classList.toggle("active", views[i].id === "app-" + id);
    }
    // sync tab pills in both views
    var pills = document.querySelectorAll(".tab-pill[data-switch]");
    for (var j = 0; j < pills.length; j++) {
      pills[j].classList.toggle("active", pills[j].getAttribute("data-switch") === id);
    }
  }

  document.addEventListener("click", function (e) {
    var sw = e.target.closest("[data-switch]");
    if (sw) switchView(sw.getAttribute("data-switch"));
  });

  /* ── CATEGORY NAV ── */
  var catBtns = document.querySelectorAll(".cat-btn[data-cat]");

  function switchCat(cat) {
    prefs.activeCat = cat;
    savePrefs();
    for (var i = 0; i < catBtns.length; i++) {
      var active = catBtns[i].getAttribute("data-cat") === cat;
      catBtns[i].classList.toggle("active", active);
      // remove old c-* active class then re-add correct one
      if (active) {
        catBtns[i].className = catBtns[i].className.replace(/ active/g, "");
        catBtns[i].classList.add("active");
      } else {
        catBtns[i].classList.remove("active");
      }
    }
    renderTools(cat);
  }

  for (var i = 0; i < catBtns.length; i++) {
    catBtns[i].addEventListener("click", (function (btn) {
      return function () { switchCat(btn.getAttribute("data-cat")); };
    })(catBtns[i]));
  }

  /* ── RENDER TOOL LIST ── */
  function renderTools(cat, filter) {
    var cat_data = TOOLS[cat];
    if (!cat_data) return;
    var titleEl = document.getElementById("catTitle");
    if (titleEl) {
      titleEl.textContent = cat_data.title;
      titleEl.className = "section-title " + cat_data.cls;
    }
    var list = document.getElementById("toolList");
    if (!list) return;
    list.innerHTML = "";
    var items = cat_data.items;
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      if (filter && item.name.toLowerCase().indexOf(filter) === -1 &&
          item.badge.toLowerCase().indexOf(filter) === -1) continue;

      if (i > 0) {
        var sep = document.createElement("div");
        sep.className = "tool-row-sep";
        list.appendChild(sep);
      }

      var row = document.createElement("div");
      row.className = "tool-row " + cat_data.cls;
      row.setAttribute("data-action", item.action);
      row.innerHTML =
        '<div class="tool-icon-wrap ' + cat_data.cls + '">' + item.icon + '</div>' +
        '<div class="tool-info">' +
          '<div class="tool-name">' + item.name + '</div>' +
          '<div class="tool-desc">' + item.desc + '</div>' +
        '</div>' +
        '<span class="tool-badge ' + cat_data.cls + '">' + item.badge + '</span>';
      list.appendChild(row);
    }
  }

  renderTools(prefs.activeCat);

  /* ── SEARCH ── */
  var searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      var val = this.value.trim().toLowerCase();
      if (!val) { renderTools(prefs.activeCat); return; }
      // search across all categories
      var list = document.getElementById("toolList");
      if (!list) return;
      var titleEl = document.getElementById("catTitle");
      if (titleEl) { titleEl.textContent = "Search Results"; titleEl.className = "section-title"; }
      list.innerHTML = "";
      var first = true;
      var cats = Object.keys(TOOLS);
      for (var c = 0; c < cats.length; c++) {
        var cat_data = TOOLS[cats[c]];
        for (var t = 0; t < cat_data.items.length; t++) {
          var item = cat_data.items[t];
          if (item.name.toLowerCase().indexOf(val) === -1 &&
              item.badge.toLowerCase().indexOf(val) === -1 &&
              item.desc.toLowerCase().indexOf(val) === -1) continue;
          if (!first) {
            var sep = document.createElement("div");
            sep.className = "tool-row-sep";
            list.appendChild(sep);
          }
          first = false;
          var row = document.createElement("div");
          row.className = "tool-row " + cat_data.cls;
          row.setAttribute("data-action", item.action);
          row.innerHTML =
            '<div class="tool-icon-wrap ' + cat_data.cls + '">' + item.icon + '</div>' +
            '<div class="tool-info">' +
              '<div class="tool-name">' + item.name + '</div>' +
              '<div class="tool-desc">' + item.desc + '</div>' +
            '</div>' +
            '<span class="tool-badge ' + cat_data.cls + '">' + item.badge + '</span>';
          list.appendChild(row);
        }
      }
      if (first) {
        list.innerHTML = '<div style="padding:14px 10px;text-align:center;color:#2d3758;font-size:11px;font-family:monospace;">no results for "' + val + '"</div>';
      }
    });
  }

  /* ── ACTION DISPATCHER ── */
  function runAction(action) {
    var sc = "";
    if (action === "runStagger") {
      var frames = 5; // default
      sc = "PRacticeLayers.staggerLayers(" + frames + ")";
    } else if (action === "runRename") {
      sc = 'PRacticeLayers.batchRename("Layer_")';
    } else if (action === "setAnchor") {
      sc = 'PRacticeLayers.setAnchor("mc")';
    } else {
      sc = "PRacticeLayers." + action + "()";
    }
    setStatus("Running " + action + "…");
    cs.evalScript(sc, function (r) { setStatus(r || "Done"); });
  }

  function setStatus(msg) {
    if (statusEl) statusEl.textContent = msg;
  }

  /* ── DELEGATED CLICK HANDLER ── */
  document.addEventListener("click", function (e) {
    // anchor cells
    var ac = e.target.closest(".a-cell[data-anchor]");
    if (ac) {
      var cells = document.querySelectorAll(".a-cell");
      for (var i = 0; i < cells.length; i++) cells[i].classList.remove("on");
      ac.classList.add("on");
      var pos = ac.getAttribute("data-anchor");
      setStatus("Setting anchor: " + pos.toUpperCase());
      cs.evalScript('PRacticeLayers.setAnchor("' + pos + '")', function (r) { setStatus(r || "Done"); });
      return;
    }
    // tool rows
    var tr = e.target.closest(".tool-row[data-action]");
    if (tr) { runAction(tr.getAttribute("data-action")); return; }
    // strip pills
    var sp = e.target.closest(".strip-pill[data-action]");
    if (sp) { runAction(sp.getAttribute("data-action")); return; }
    // hero buttons
    var hb = e.target.closest(".hero-mini-btn[data-action]");
    if (hb) { runAction(hb.getAttribute("data-action")); return; }
  });

  /* ── STYLE TAB CONTROLS ── */
  function bindStyleControl(selector, attr, prefKey, onPick) {
    document.addEventListener("click", function (e) {
      var el = e.target.closest(selector + "[" + attr + "]");
      if (!el) return;
      prefs[prefKey] = el.getAttribute(attr);
      if (onPick) onPick();
      savePrefs(); applyPrefs();
    });
  }

  bindStyleControl("[data-set-surface]",  "data-set-surface",  "surface");
  bindStyleControl("[data-set-theme]",    "data-set-theme",    "theme", function () {
    prefs.customBg = null;
    prefs.customSurface = null;
  });
  bindStyleControl("[data-set-accent]",   "data-set-accent",   "accent", function () {
    prefs.customAccent = null;
  });
  bindStyleControl("[data-set-grad]",     "data-set-grad",     "grad");
  bindStyleControl("[data-set-iconmode]", "data-set-iconmode", "iconmode");

  function bindColorPicker(id, prefKey) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("input", function () {
      prefs[prefKey] = this.value;
      savePrefs(); applyPrefs();
    });
  }

  bindColorPicker("customAccent",  "customAccent");
  bindColorPicker("customBg",      "customBg");
  bindColorPicker("customSurface", "customSurface");

  function bindToggle(id, prefKey) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("change", function () {
      prefs[prefKey] = this.checked;
      savePrefs(); applyPrefs();
    });
  }

  bindToggle("compactToggle", "compact");
  bindToggle("descToggle",    "desc");
  bindToggle("roundedToggle", "rounded");
  bindToggle("animToggle",    "anim");
  bindToggle("glowToggle",    "glow");

  var resetBtn = document.getElementById("resetPrefs");
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      prefs = Object.assign({}, DEFAULTS);
      savePrefs(); applyPrefs();
      renderTools(prefs.activeCat);
      setStatus("Preferences reset to defaults.");
    });
  }

})();

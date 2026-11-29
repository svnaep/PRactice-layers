(function () {
  var csInterface = new CSInterface();
  var statusEl = document.getElementById("status");
  var PREFS_KEY = "practice_layers_prefs_v1";

  var defaults = {
    theme: "glass",
    accent: "purple",
    compact: false,
    rounded: true
  };

  function loadPrefs() {
    try {
      var raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return Object.assign({}, defaults);
      return Object.assign({}, defaults, JSON.parse(raw));
    } catch (e) {
      return Object.assign({}, defaults);
    }
  }

  function savePrefs(prefs) {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch (e) {}
  }

  function applyPrefs(prefs) {
    document.body.setAttribute("data-theme", prefs.theme);
    document.body.setAttribute("data-accent", prefs.accent);
    document.body.classList.toggle("compact", !!prefs.compact);
    document.body.classList.toggle("sharp", !prefs.rounded);

    var themeBtns = document.querySelectorAll("[data-set-theme]");
    for (var i = 0; i < themeBtns.length; i++) {
      themeBtns[i].classList.toggle("active", themeBtns[i].getAttribute("data-set-theme") === prefs.theme);
    }

    var swatches = document.querySelectorAll("[data-set-accent]");
    for (var j = 0; j < swatches.length; j++) {
      swatches[j].classList.toggle("active", swatches[j].getAttribute("data-set-accent") === prefs.accent);
    }

    document.getElementById("compactToggle").checked = !!prefs.compact;
    document.getElementById("radiusToggle").checked = !!prefs.rounded;
  }

  var prefs = loadPrefs();
  applyPrefs(prefs);

  // Tab switching
  var tabBtns = document.querySelectorAll(".tab[data-tab]");
  for (var t = 0; t < tabBtns.length; t++) {
    tabBtns[t].addEventListener("click", function () {
      var target = this.getAttribute("data-tab");
      for (var i = 0; i < tabBtns.length; i++) {
        var active = tabBtns[i].getAttribute("data-tab") === target;
        tabBtns[i].classList.toggle("active", active);
        tabBtns[i].setAttribute("aria-selected", active ? "true" : "false");
      }
      var contents = document.querySelectorAll(".tab-content");
      for (var j = 0; j < contents.length; j++) {
        contents[j].classList.toggle("active", contents[j].id === "tab-" + target);
      }
    });
  }

  // Customization controls
  var themeBtns = document.querySelectorAll("[data-set-theme]");
  for (var i = 0; i < themeBtns.length; i++) {
    themeBtns[i].addEventListener("click", function () {
      prefs.theme = this.getAttribute("data-set-theme");
      savePrefs(prefs);
      applyPrefs(prefs);
    });
  }

  var swatches = document.querySelectorAll("[data-set-accent]");
  for (var j = 0; j < swatches.length; j++) {
    swatches[j].addEventListener("click", function () {
      prefs.accent = this.getAttribute("data-set-accent");
      savePrefs(prefs);
      applyPrefs(prefs);
    });
  }

  document.getElementById("compactToggle").addEventListener("change", function () {
    prefs.compact = this.checked;
    savePrefs(prefs);
    applyPrefs(prefs);
  });

  document.getElementById("radiusToggle").addEventListener("change", function () {
    prefs.rounded = this.checked;
    savePrefs(prefs);
    applyPrefs(prefs);
  });

  document.getElementById("resetPrefs").addEventListener("click", function () {
    prefs = Object.assign({}, defaults);
    savePrefs(prefs);
    applyPrefs(prefs);
    statusEl.textContent = "Appearance reset to defaults.";
  });

  // ExtendScript calls
  function evalScript(scriptCall, label) {
    statusEl.textContent = "Running " + label + "...";
    csInterface.evalScript(scriptCall, function (result) {
      statusEl.textContent = result || "Done";
    });
  }

  var anchorBtns = document.querySelectorAll("[data-anchor]");
  for (var a = 0; a < anchorBtns.length; a++) {
    anchorBtns[a].addEventListener("click", function () {
      var pos = this.getAttribute("data-anchor");
      evalScript('PRacticeLayers.setAnchor("' + pos + '")', "Anchor " + pos.toUpperCase());
    });
  }

  var actionBtns = document.querySelectorAll("[data-action]");
  for (var k = 0; k < actionBtns.length; k++) {
    actionBtns[k].addEventListener("click", function () {
      var action = this.getAttribute("data-action");
      var scriptCall = "";
      if (action === "staggerLayers") {
        var frames = parseInt(document.getElementById("staggerFrames").value, 10) || 0;
        scriptCall = "PRacticeLayers.staggerLayers(" + frames + ")";
      } else if (action === "batchRename") {
        var prefix = document.getElementById("renamePrefix").value || "Layer_";
        var escaped = prefix.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
        scriptCall = 'PRacticeLayers.batchRename("' + escaped + '")';
      } else {
        scriptCall = "PRacticeLayers." + action + "()";
      }
      evalScript(scriptCall, action);
    });
  }
})();

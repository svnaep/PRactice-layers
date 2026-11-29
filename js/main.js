(function () {
  var csInterface = new CSInterface();
  var statusEl = document.getElementById("status");

  function setStatus(msg) {
    statusEl.textContent = msg;
  }

  function runAction(action) {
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

    setStatus("Running " + action + "...");
    csInterface.evalScript(scriptCall, function (result) {
      setStatus(result || "Done");
    });
  }

  var buttons = document.querySelectorAll("button[data-action]");
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("click", function () {
      runAction(this.getAttribute("data-action"));
    });
  }
})();

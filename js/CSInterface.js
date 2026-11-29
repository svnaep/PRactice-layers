/* Minimal CSInterface wrapper for Adobe CEP panels */
function CSInterface() {}

CSInterface.prototype.evalScript = function (script, callback) {
  if (window.__adobe_cep__) {
    window.__adobe_cep__.evalScript(script, callback);
  } else if (typeof callback === "function") {
    callback("CEP environment not detected (running in browser preview).");
  }
};

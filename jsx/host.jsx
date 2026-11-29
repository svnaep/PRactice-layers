var PRacticeLayers = (function () {
  function getActiveComp() {
    var comp = app.project.activeItem;
    if (!comp || !(comp instanceof CompItem)) {
      return null;
    }
    return comp;
  }

  function withCompUndo(name, requireSelection, fn) {
    var comp = getActiveComp();
    if (!comp) {
      return "Select an active composition.";
    }
    var layers = comp.selectedLayers;
    if (requireSelection && (!layers || layers.length === 0)) {
      return "Select at least one layer.";
    }
    app.beginUndoGroup("PRactice Layers: " + name);
    try {
      var msg = fn(comp, layers);
      return msg || "Done";
    } catch (e) {
      return "Error: " + e.toString();
    } finally {
      app.endUndoGroup();
    }
  }

  function placeAboveSelection(comp, newLayer, layers) {
    if (layers && layers.length > 0) {
      var topIndex = layers[0].index;
      for (var i = 1; i < layers.length; i++) {
        if (layers[i].index < topIndex) {
          topIndex = layers[i].index;
        }
      }
      newLayer.moveBefore(comp.layer(topIndex));
    }
  }

  function applyEffectToTarget(comp, layers, matchName, label, configureFn) {
    var targetLayers = layers;
    if (!targetLayers || targetLayers.length === 0) {
      var adj = comp.layers.addSolid([1, 1, 1], label + " Adj", comp.width, comp.height, comp.pixelAspect);
      adj.adjustmentLayer = true;
      targetLayers = [adj];
    }
    for (var i = 0; i < targetLayers.length; i++) {
      var fx = targetLayers[i].property("ADBE Effect Parade").addProperty(matchName);
      if (fx && configureFn) {
        configureFn(fx);
      }
    }
    return "Applied " + label + " to " + targetLayers.length + " layer(s).";
  }

  return {
    setAnchor: function (pos) {
      return withCompUndo("Anchor Point", true, function (comp, layers) {
        var rx = 0.5;
        var ry = 0.5;
        if (pos.charAt(0) === "t") ry = 0;
        else if (pos.charAt(0) === "b") ry = 1;
        if (pos.charAt(1) === "l") rx = 0;
        else if (pos.charAt(1) === "r") rx = 1;

        for (var i = 0; i < layers.length; i++) {
          var lyr = layers[i];
          var rect = lyr.sourceRectAtTime(comp.time, false);
          var newAnchor = [rect.left + rect.width * rx, rect.top + rect.height * ry];
          var oldAnchor = lyr.anchorPoint.value;
          var oldPos = lyr.position.value;
          var sc = lyr.scale.value;
          var dx = (newAnchor[0] - oldAnchor[0]) * (sc[0] / 100);
          var dy = (newAnchor[1] - oldAnchor[1]) * (sc[1] / 100);
          lyr.anchorPoint.setValue(newAnchor);
          lyr.position.setValue([oldPos[0] + dx, oldPos[1] + dy]);
        }
        return "Updated anchor (" + pos.toUpperCase() + ").";
      });
    },

    precompSelected: function () {
      return withCompUndo("Pre-Comp", true, function (comp, layers) {
        var indices = [];
        for (var i = 0; i < layers.length; i++) {
          indices.push(layers[i].index);
        }
        var name = layers.length === 1 ? layers[0].name + "_Precomp" : "Precomp_" + layers.length;
        comp.layers.precompose(indices, name, true);
        return "Precomposed " + layers.length + " layer(s).";
      });
    },

    centerInComp: function () {
      return withCompUndo("Center in Comp", true, function (comp, layers) {
        var cx = comp.width / 2;
        var cy = comp.height / 2;
        for (var i = 0; i < layers.length; i++) {
          layers[i].position.setValue([cx, cy]);
        }
        return "Centered " + layers.length + " layer(s).";
      });
    },

    saveFrame: function () {
      var comp = getActiveComp();
      if (!comp) return "Select an active composition.";
      var file = File.saveDialog("Save Frame as PNG", "PNG:*.png");
      if (!file) return "Save cancelled.";
      try {
        comp.saveFrameToPng(comp.time, file);
        return "Saved frame to " + file.name;
      } catch (e) {
        return "Error: " + e.toString();
      }
    },

    createAdjustment: function () {
      return withCompUndo("New Adjustment", false, function (comp, layers) {
        var lyr = comp.layers.addSolid([1, 1, 1], "Adjustment Layer", comp.width, comp.height, comp.pixelAspect);
        lyr.adjustmentLayer = true;
        placeAboveSelection(comp, lyr, layers);
        return "Created Adjustment Layer.";
      });
    },

    createNull: function () {
      return withCompUndo("New Null", false, function (comp, layers) {
        var nul = comp.layers.addNull();
        nul.name = "Null";
        placeAboveSelection(comp, nul, layers);
        return "Created Null.";
      });
    },

    createSolid: function () {
      return withCompUndo("New Solid", false, function (comp, layers) {
        var sol = comp.layers.addSolid([0.12, 0.12, 0.14], "Solid", comp.width, comp.height, comp.pixelAspect);
        placeAboveSelection(comp, sol, layers);
        return "Created Solid.";
      });
    },

    createShape: function () {
      return withCompUndo("New Shape", false, function (comp, layers) {
        var sha = comp.layers.addShape();
        sha.name = "Shape Layer";
        placeAboveSelection(comp, sha, layers);
        return "Created Shape Layer.";
      });
    },

    createText: function () {
      return withCompUndo("New Text", false, function (comp, layers) {
        var txt = comp.layers.addText("Text");
        placeAboveSelection(comp, txt, layers);
        return "Created Text Layer.";
      });
    },

    createCamera: function () {
      return withCompUndo("New Camera", false, function (comp, layers) {
        var cam = comp.layers.addCamera("Camera", [comp.width / 2, comp.height / 2]);
        placeAboveSelection(comp, cam, layers);
        return "Created Camera.";
      });
    },

    createLight: function () {
      return withCompUndo("New Light", false, function (comp, layers) {
        var lgt = comp.layers.addLight("Light", [comp.width / 2, comp.height / 2]);
        placeAboveSelection(comp, lgt, layers);
        return "Created Light.";
      });
    },

    freezeFrame: function () {
      return withCompUndo("Freeze Frame", true, function (comp, layers) {
        var count = 0;
        for (var i = 0; i < layers.length; i++) {
          var lyr = layers[i];
          if (lyr.canSetTimeRemapEnabled) {
            lyr.timeRemapEnabled = true;
            var tr = lyr.property("ADBE Time Remapping");
            var val = tr.valueAtTime(comp.time, false);
            while (tr.numKeys > 0) {
              tr.removeKey(1);
            }
            tr.setValueAtTime(comp.time, val);
            tr.setInterpolationTypeAtKey(1, KeyframeInterpolationType.HOLD);
            count++;
          }
        }
        return count > 0 ? "Froze " + count + " layer(s)." : "Selected layers cannot be time-remapped.";
      });
    },

    fitToComp: function () {
      return withCompUndo("Fit to Comp", true, function (comp, layers) {
        for (var i = 0; i < layers.length; i++) {
          var lyr = layers[i];
          var rect = lyr.sourceRectAtTime(comp.time, false);
          if (rect.width > 0 && rect.height > 0) {
            var sx = (comp.width / rect.width) * 100;
            var sy = (comp.height / rect.height) * 100;
            var s = Math.min(sx, sy);
            lyr.scale.setValue([s, s]);
            lyr.position.setValue([comp.width / 2, comp.height / 2]);
          }
        }
        return "Fitted " + layers.length + " layer(s) to comp.";
      });
    },

    fxDropShadow: function () {
      return withCompUndo("Drop Shadow", false, function (comp, layers) {
        return applyEffectToTarget(comp, layers, "ADBE Drop Shadow", "Drop Shadow");
      });
    },

    fxMirror: function () {
      return withCompUndo("Motion Tile", false, function (comp, layers) {
        return applyEffectToTarget(comp, layers, "ADBE Tile", "Motion Tile", function (fx) {
          var mirrorProp = fx.property("ADBE Tile-0006");
          if (mirrorProp) mirrorProp.setValue(1);
        });
      });
    },

    fxHueSat: function () {
      return withCompUndo("Hue/Saturation", false, function (comp, layers) {
        return applyEffectToTarget(comp, layers, "ADBE HUE SATURATION", "Hue/Saturation");
      });
    },

    fxFill: function () {
      return withCompUndo("Fill", false, function (comp, layers) {
        return applyEffectToTarget(comp, layers, "ADBE Fill", "Fill");
      });
    },

    fxTint: function () {
      return withCompUndo("Tint", false, function (comp, layers) {
        return applyEffectToTarget(comp, layers, "ADBE Tint", "Tint");
      });
    },

    fxBlur: function () {
      return withCompUndo("Gaussian Blur", false, function (comp, layers) {
        return applyEffectToTarget(comp, layers, "ADBE Gaussian Blur 2", "Gaussian Blur");
      });
    },

    fxLumetri: function () {
      return withCompUndo("Lumetri Color", false, function (comp, layers) {
        return applyEffectToTarget(comp, layers, "ADBE Lumetri", "Lumetri Color");
      });
    },

    fxCurves: function () {
      return withCompUndo("Curves", false, function (comp, layers) {
        return applyEffectToTarget(comp, layers, "ADBE CurvesCustom", "Curves");
      });
    },

    sequenceLayers: function () {
      return withCompUndo("Sequence Layers", true, function (comp, layers) {
        var cursor = comp.time;
        for (var i = 0; i < layers.length; i++) {
          var lyr = layers[i];
          var dur = lyr.outPoint - lyr.inPoint;
          lyr.startTime = cursor - (lyr.inPoint - lyr.startTime);
          cursor += dur;
        }
        return "Sequenced " + layers.length + " layers.";
      });
    },

    staggerLayers: function (frames) {
      return withCompUndo("Stagger Layers", true, function (comp, layers) {
        var offset = (frames || 0) * comp.frameDuration;
        var baseTime = layers[0].startTime;
        for (var i = 0; i < layers.length; i++) {
          layers[i].startTime = baseTime + i * offset;
        }
        return "Staggered " + layers.length + " layers by " + frames + "f.";
      });
    },

    reverseOrder: function () {
      return withCompUndo("Reverse Order", true, function (comp, layers) {
        var indices = [];
        for (var i = 0; i < layers.length; i++) {
          indices.push(layers[i].index);
        }
        indices.sort(function (a, b) { return a - b; });
        for (var j = 0; j < Math.floor(layers.length / 2); j++) {
          var top = comp.layer(indices[j]);
          var bottom = comp.layer(indices[layers.length - 1 - j]);
          top.moveAfter(bottom);
        }
        return "Reversed " + layers.length + " layers.";
      });
    },

    batchRename: function (prefix) {
      return withCompUndo("Batch Rename", true, function (comp, layers) {
        for (var i = 0; i < layers.length; i++) {
          var num = (i + 1 < 10 ? "0" : "") + (i + 1);
          layers[i].name = prefix + num;
        }
        return "Renamed " + layers.length + " layers.";
      });
    }
  };
})();

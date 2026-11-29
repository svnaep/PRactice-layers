var PRacticeLayers = (function () {
  function getActiveComp() {
    var comp = app.project.activeItem;
    if (!comp || !(comp instanceof CompItem)) {
      return null;
    }
    return comp;
  }

  function withUndo(name, fn) {
    var comp = getActiveComp();
    if (!comp) {
      return "Select an active composition.";
    }
    var layers = comp.selectedLayers;
    if (!layers || layers.length === 0) {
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

  return {
    sequenceLayers: function () {
      return withUndo("Sequence Layers", function (comp, layers) {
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
      return withUndo("Stagger Layers", function (comp, layers) {
        var offset = (frames || 0) * comp.frameDuration;
        var baseTime = layers[0].startTime;
        for (var i = 0; i < layers.length; i++) {
          layers[i].startTime = baseTime + i * offset;
        }
        return "Staggered " + layers.length + " layers by " + frames + "f.";
      });
    },

    reverseOrder: function () {
      return withUndo("Reverse Order", function (comp, layers) {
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

    parentToNull: function () {
      return withUndo("Parent to Null", function (comp, layers) {
        var nullLayer = comp.layers.addNull();
        nullLayer.name = "PRactice_Null";
        for (var i = 0; i < layers.length; i++) {
          layers[i].parent = nullLayer;
        }
        return "Parented " + layers.length + " layers to Null.";
      });
    },

    unparentSelected: function () {
      return withUndo("Unparent", function (comp, layers) {
        for (var i = 0; i < layers.length; i++) {
          layers[i].parent = null;
        }
        return "Unparented " + layers.length + " layers.";
      });
    },

    centerAnchor: function () {
      return withUndo("Center Anchor", function (comp, layers) {
        for (var i = 0; i < layers.length; i++) {
          var lyr = layers[i];
          var rect = lyr.sourceRectAtTime(comp.time, false);
          var newAnchor = [rect.left + rect.width / 2, rect.top + rect.height / 2];
          var oldAnchor = lyr.anchorPoint.value;
          var oldPos = lyr.position.value;
          lyr.anchorPoint.setValue(newAnchor);
          lyr.position.setValue([
            oldPos[0] + (newAnchor[0] - oldAnchor[0]),
            oldPos[1] + (newAnchor[1] - oldAnchor[1])
          ]);
        }
        return "Centered anchor on " + layers.length + " layers.";
      });
    },

    centerInComp: function () {
      return withUndo("Center in Comp", function (comp, layers) {
        var cx = comp.width / 2;
        var cy = comp.height / 2;
        for (var i = 0; i < layers.length; i++) {
          layers[i].position.setValue([cx, cy]);
        }
        return "Centered " + layers.length + " layers in comp.";
      });
    },

    trimInToPlayhead: function () {
      return withUndo("Trim In", function (comp, layers) {
        for (var i = 0; i < layers.length; i++) {
          layers[i].inPoint = comp.time;
        }
        return "Trimmed In points.";
      });
    },

    trimOutToPlayhead: function () {
      return withUndo("Trim Out", function (comp, layers) {
        for (var i = 0; i < layers.length; i++) {
          layers[i].outPoint = comp.time;
        }
        return "Trimmed Out points.";
      });
    },

    precompIndividual: function () {
      return withUndo("Precomp Each", function (comp, layers) {
        var count = 0;
        for (var i = 0; i < layers.length; i++) {
          var lyr = layers[i];
          comp.layers.precompose([lyr.index], lyr.name + "_Precomp", true);
          count++;
        }
        return "Precomposed " + count + " layers.";
      });
    },

    batchRename: function (prefix) {
      return withUndo("Batch Rename", function (comp, layers) {
        for (var i = 0; i < layers.length; i++) {
          var num = (i + 1 < 10 ? "0" : "") + (i + 1);
          layers[i].name = prefix + num;
        }
        return "Renamed " + layers.length + " layers.";
      });
    }
  };
})();

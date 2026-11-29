#!/bin/bash
set -e

EXT_NAME="PRactice-layers"
DEST_DIR="$HOME/Library/Application Support/Adobe/CEP/extensions/$EXT_NAME"

echo "Removing PRactice Layers from \"$DEST_DIR\"..."
if [ -d "$DEST_DIR" ]; then
  rm -rf "$DEST_DIR"
  echo "Uninstalled successfully."
else
  echo "Extension is not currently installed."
fi
echo ""
read -p "Press Enter to close..."

#!/bin/bash
set -e

echo "============================================"
echo "  PRactice Layers - macOS Installer"
echo "============================================"
echo ""

EXT_NAME="PRactice-layers"
SRC_DIR="$(cd "$(dirname "$0")" && pwd)"
DEST_DIR="$HOME/Library/Application Support/Adobe/CEP/extensions/$EXT_NAME"

echo "[1/3] Enabling Adobe CEP PlayerDebugMode..."
for ver in 9 10 11 12; do
  defaults write "com.adobe.CSXS.$ver" PlayerDebugMode 1
done

echo "[2/3] Installing extension to \"$DEST_DIR\"..."
rm -rf "$DEST_DIR"
mkdir -p "$DEST_DIR"

cp -R "$SRC_DIR/CSXS" "$DEST_DIR/"
cp -R "$SRC_DIR/css" "$DEST_DIR/"
cp -R "$SRC_DIR/js" "$DEST_DIR/"
cp -R "$SRC_DIR/jsx" "$DEST_DIR/"
cp "$SRC_DIR/index.html" "$DEST_DIR/"

echo "[3/3] Done!"
echo ""
echo "Restart After Effects and open:"
echo "  Window > Extensions > PRactice Layers"
echo ""
read -p "Press Enter to close..."

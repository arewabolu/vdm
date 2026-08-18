#!/bin/bash
# This script converts SVG icons to PNG using rsvg-convert or Inkscape
# Install librsvg2-bin or inkscape if needed

if command -v rsvg-convert &> /dev/null; then
    rsvg-convert -w 16 -h 16 icons/icon16.svg -o icons/icon16.png
    rsvg-convert -w 48 -h 48 icons/icon48.svg -o icons/icon48.png
    rsvg-convert -w 128 -h 128 icons/icon128.svg -o icons/icon128.png
    echo "Converted SVG to PNG using rsvg-convert"
elif command -v inkscape &> /dev/null; then
    inkscape --export-width=16 --export-height=16 --export-filename=icons/icon16.png icons/icon16.svg
    inkscape --export-width=48 --export-height=48 --export-filename=icons/icon48.png icons/icon48.svg
    inkscape --export-width=128 --export-height=128 --export-filename=icons/icon128.png icons/icon128.svg
    echo "Converted SVG to PNG using inkscape"
else
    echo "No converter found. Please install librsvg2-bin or inkscape."
    echo "Or use an online SVG to PNG converter."
fi

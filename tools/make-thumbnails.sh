#!/usr/bin/env bash
set -euo pipefail

if [[ $# != 1 || ! -d $1 ]]; then
    echo "Usage: $0 photos/YEAR" >&2
    exit 1
fi

shopt -s nullglob
photos=("$1"/*_img.[jJ][pP][gG])
if (( ${#photos[@]} == 0 )); then
    echo "No *_img.jpg or *_img.JPG files found in $1" >&2
    exit 1
fi

for photo in "${photos[@]}"; do
    thumb="${photo%_img.*}_thu.${photo##*.}"
    magick "$photo" -auto-orient -thumbnail '450x450>' -strip -quality 90 "$thumb"
    echo "$thumb"
done

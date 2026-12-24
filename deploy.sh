#!/usr/bin/env bash
set -eu

cd "$(dirname "$0")"
mkdir -p docs
cp index.html favicon.svg favicon.ico apple-touch-icon.png CNAME docs/
cp -R assets photos docs/

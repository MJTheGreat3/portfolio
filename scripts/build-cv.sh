#!/usr/bin/env bash
# Compiles cv/resume.tex to public/cv.pdf. Needs tectonic (brew install tectonic).
set -euo pipefail
cd "$(dirname "$0")/.."
tectonic --outdir cv cv/resume.tex
cp cv/resume.pdf public/cv.pdf
rm -f cv/resume.pdf

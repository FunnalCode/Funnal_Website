#!/bin/bash
# Run from the repo root
npx --yes esbuild portal/portal.js --minify --charset=utf8 --outfile=portal/portal.min.js --log-level=error
npx --yes esbuild portal/portal.css --minify --bundle --charset=utf8 --external:*.woff2 --outfile=portal/portal.min.css --log-level=error

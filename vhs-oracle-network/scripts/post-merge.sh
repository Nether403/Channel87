#!/bin/bash
set -e

# Post-merge setup for VHS·ORACLE.
# Re-syncs npm dependencies after a merge so the dev workflow boots cleanly.
# Idempotent and non-interactive.

if [ -f package-lock.json ]; then
  npm ci --no-audit --no-fund --prefer-offline
else
  npm install --no-audit --no-fund --prefer-offline
fi

#!/bin/bash

# ImagineCreator Project Cleanup Script
# Removes build artifacts, temporary files, and outdated configurations

set -e

echo "🧹 Starting ImagineCreator project cleanup..."

# Remove build artifacts
echo "📦 Cleaning build artifacts..."
rm -rf dist/
rm -rf coverage/
rm -rf .nx/cache/
rm -f **/*.tsbuildinfo
rm -rf tmp/

# Remove node_modules logs
echo "📝 Cleaning dependency logs..."
find . -name "npm-debug.log*" -delete 2>/dev/null || true
find . -name "yarn-debug.log*" -delete 2>/dev/null || true
find . -name "yarn-error.log*" -delete 2>/dev/null || true

# Remove OS-specific files
echo "🖥️  Cleaning OS-specific files..."
find . -name ".DS_Store" -delete 2>/dev/null || true
find . -name "Thumbs.db" -delete 2>/dev/null || true

# Remove editor temp files
echo "✏️  Cleaning editor temporary files..."
find . -name "*.swp" -delete 2>/dev/null || true
find . -name "*.swo" -delete 2>/dev/null || true
find . -name "*~" -delete 2>/dev/null || true

# Clean test coverage and artifacts
echo "🧪 Cleaning test artifacts..."
rm -rf apps/*/coverage/
rm -rf backend/coverage/

echo "✅ Cleanup completed!"
echo ""
echo "Clean project structure:"
echo "├── apps/                   # Frontend applications"
echo "├── backend/               # Monolithic backend"
echo "├── docs/                  # Documentation"
echo "├── infrastructure/        # Docker configs"
echo "└── scripts/              # Utility scripts"
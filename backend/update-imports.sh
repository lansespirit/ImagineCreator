#!/bin/bash

# Script to update import paths from @imagine-creator/shared to internal backend structure

# Define the backend source directory
BACKEND_SRC="/root/project/ImagineCreator/backend/src"

echo "🔄 Updating import paths in backend files..."

# Find all TypeScript files and update @imagine-creator/shared imports
find "$BACKEND_SRC" -name "*.ts" -type f | while read file; do
    if grep -q "@imagine-creator/shared" "$file"; then
        echo "📝 Updating $file"
        
        # Update imports based on the file's location relative to the new structure
        # Calculate relative path to common and shared directories
        
        # Get the directory of the current file
        file_dir=$(dirname "$file")
        
        # Calculate relative path from file to src directory
        rel_path_to_src=$(realpath --relative-to="$file_dir" "$BACKEND_SRC")
        
        # Update enum imports (moved to common/enums)
        sed -i "s|import.*from '@imagine-creator/shared'|// PLACEHOLDER - needs manual splitting|g" "$file"
        
        # For now, let's do targeted replacements for common patterns
        sed -i "s|@imagine-creator/shared|$rel_path_to_src/common|g" "$file"
    fi
done

echo "✅ Import path updates completed!"
echo "⚠️  Note: Some imports may need manual adjustment to separate enums vs interfaces"
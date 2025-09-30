import { getMetadataArgsStorage } from 'typeorm';
import { ENTITY_SCHEMA_MAP } from './entity-schemas';

/**
 * Apply schema defaults to all loaded entities when schema is not explicitly set.
 * This keeps entities lean while ensuring alignment with migration-created schemas.
 */
export function applyEntitySchemas(): void {
  const storage = getMetadataArgsStorage();

  for (const table of storage.tables) {
    // target name works for classes; fall back to constructor name when available
    const targetName = typeof table.target === 'function' ? table.target.name : table.target as any;
    if (!table.schema && targetName && ENTITY_SCHEMA_MAP[targetName]) {
      table.schema = ENTITY_SCHEMA_MAP[targetName];
    }
  }
}


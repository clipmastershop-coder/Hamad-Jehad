// Finds Playwright in the skill, the project or a global install. A plain ES import ignores
// NODE_PATH, so upstream reported "not installed" right after a green preflight.
import { createRequire } from 'node:module';
export const loadPlaywright = () => createRequire(import.meta.url)('playwright');

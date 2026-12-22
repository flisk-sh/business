#!/usr/bin/env bun
// Turns a fresh copy of the template into a portal:
//   bun run setup "Flisk Business" business
// It writes the name and the address, and removes the examples. The sample screens stay, to be changed into real ones.
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

/** Leaves out the lines from "// examples:start" to "// examples:end". */
function keep() {
  let isExample = false;
  return (line: string) => {
    if (line.includes('// examples:start')) isExample = true;
    const kept = !isExample;
    if (line.includes('// examples:end')) isExample = false;
    return kept;
  };
}

/** Pure: the text of one file for the new portal. */
export function rename(text: string, name: string, slug: string): string {
  return text
    .split('\n').filter(keep()).join('\n')
    .replaceAll('flisk-sh/portal-template/blob/main/PRIVACY.md', `flisk-sh/${slug}/blob/main/PRIVACY.md`)
    .replaceAll('github.com/flisk-sh/portal-template', `github.com/flisk-sh/${slug}`)
    .replaceAll('portal-template.flisk.si', `${slug}.flisk.si`)
    .replaceAll('flisk-portal-template', `flisk-${slug}`)
    .replaceAll("'portal-template'", `'${slug}'`)
    .replaceAll('"name": "portal-template"', `"name": "flisk-${slug}"`)
    .replaceAll('Portal template', name);
}
const FILES = ['portal.config.tsx', 'wrangler.toml', 'index.html', 'worker/index.ts', 'package.json', 'PRIVACY.md', 'SECURITY.md', 'public/.well-known/security.txt'];

if (import.meta.main) {
  const [name, slug] = process.argv.slice(2);
  if (!name || !slug || !/^[a-z][a-z0-9-]*$/.test(slug)) {
    console.error('Usage: bun run setup "Flisk Business" business');
    process.exit(1);
  }
  for (const f of FILES) if (existsSync(f)) writeFileSync(f, rename(readFileSync(f, 'utf8'), name, slug));
  // Icons that only the examples used.
  const config = readFileSync('portal.config.tsx', 'utf8');
  const body = config.split('\n').filter((l) => !l.startsWith('import ')).join('\n');
  writeFileSync('portal.config.tsx', config.replace(/^import \{([^}]*)\} from '(@heroicons[^']*)';\n/gm, (_, names: string, from: string) => {
    const used = names.split(',').map((n) => n.trim()).filter((n) => new RegExp(`\\b${n.split(' as ').at(-1)}\\b`).test(body));
    return used.length ? `import { ${used.join(', ')} } from '${from}';\n` : '';
  }));
  // The template's own decisions and picture stay with the template.
  for (const gone of ['src/examples', 'docs/adr', 'docs/home.png']) rmSync(gone, { recursive: true, force: true });
  writeFileSync('README.md', `# ${name}\n\n${slug}.flisk.si. Made from [flisk-sh/portal-template](https://github.com/flisk-sh/portal-template): read its README for how a portal works.\n\n\`\`\`bash\nbun install\nbun run dev\n\`\`\`\n`);
  console.log(`${name} is ready: ${slug}.flisk.si. Next: bun run check`);
}

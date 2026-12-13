import fs from 'node:fs';
import path from 'node:path';

export function loadEnvFile(envPath: string, env: Record<string, string | undefined> = process.env): string[] {
  if (!fs.existsSync(envPath)) return [];
  const loaded: string[] = [];
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    if (!line || line.trim().startsWith('#') || !line.includes('=')) continue;
    const parts = line.split('=');
    const key = parts[0];
    if (key && !(key in env)) {
      env[key] = parts.slice(1).join('=');
      loaded.push(key);
    }
  }
  return loaded;
}

export function loadOperationsEnv(root = process.cwd(), env: Record<string, string | undefined> = process.env): string[] {
  return [
    ...loadEnvFile(path.resolve(root, '.env'), env),
    ...loadEnvFile(path.resolve(root, '.env.operations'), env)
  ];
}

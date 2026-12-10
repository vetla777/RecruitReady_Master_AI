import fs from 'fs';
import os from 'os';
import path from 'path';

const memoryFallback = new Map<string, string>();
let resolvedDataDir: string | null = null;

function isDirWritable(dirPath: string): boolean {
  try {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
    const probe = path.join(dirPath, `.write_test_${process.pid}_${Date.now()}`);
    fs.writeFileSync(probe, 'ok', 'utf-8');
    fs.unlinkSync(probe);
    return true;
  } catch {
    return false;
  }
}

export function getWritableDataDir(): string {
  if (resolvedDataDir) return resolvedDataDir;

  const localDataDir = path.resolve(process.cwd(), 'data');
  if (isDirWritable(localDataDir)) {
    resolvedDataDir = localDataDir;
    return resolvedDataDir;
  }

  const tmpDataDir = path.join(os.tmpdir(), 'staffcraft-academy-data');
  if (isDirWritable(tmpDataDir)) {
    resolvedDataDir = tmpDataDir;
    return resolvedDataDir;
  }

  resolvedDataDir = tmpDataDir;
  return resolvedDataDir;
}

export function readJsonStorage<T>(filePath: string, fallback: T): T {
  const mem = memoryFallback.get(filePath);
  if (mem !== undefined) {
    try {
      return JSON.parse(mem) as T;
    } catch {
      return fallback;
    }
  }
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJsonStorage(filePath: string, data: unknown): void {
  const serialized = JSON.stringify(data, null, 2);
  memoryFallback.set(filePath, serialized);
  try {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(filePath, serialized, 'utf-8');
  } catch {
    // Kept safely in memoryFallback if filesystem is read-only
  }
}

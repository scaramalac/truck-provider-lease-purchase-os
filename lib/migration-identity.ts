export function databaseUrlUsername(rawUrl: string | undefined) {
  if (!rawUrl) return null;
  try {
    const username = new URL(rawUrl).username;
    return username ? decodeURIComponent(username) : null;
  } catch {
    return null;
  }
}

export function databaseUrlsUseDistinctRoles(migrationUrl: string | undefined, runtimeUrl: string | undefined) {
  const migrationUsername = databaseUrlUsername(migrationUrl);
  const runtimeUsername = databaseUrlUsername(runtimeUrl);
  return Boolean(migrationUsername && runtimeUsername && migrationUsername !== runtimeUsername);
}


export function databaseUrlDatabaseName(rawUrl: string | undefined) {
  if (!rawUrl) return null;
  try {
    const database = new URL(rawUrl).pathname.replace(/^\//, '');
    return database ? decodeURIComponent(database) : null;
  } catch {
    return null;
  }
}

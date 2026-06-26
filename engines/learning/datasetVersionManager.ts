export function nextDatasetVersion(currentVersion = "v1.0.0-mvp") {
  const match = currentVersion.match(/v(\d+)\.(\d+)\.(\d+)/);
  if (!match) return "v1.1.0-learning";
  const major = Number(match[1]);
  const minor = Number(match[2]) + 1;
  return `v${major}.${minor}.0-learning`;
}

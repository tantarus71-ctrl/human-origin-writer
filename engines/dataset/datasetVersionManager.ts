export const DEFAULT_DATASET_VERSION = "v1.0.0-mvp";

export function resolveDatasetVersion(version?: string) {
  return version?.trim() || DEFAULT_DATASET_VERSION;
}

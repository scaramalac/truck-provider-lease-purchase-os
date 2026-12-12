output "environment_contract" {
  description = "Provider-neutral environment contract consumed by future hosting, database, storage, monitoring, and deployment modules."
  value       = local.environment_contract
}

output "labels" {
  description = "Labels/tags future provider resources should apply where supported."
  value       = local.environment_labels
}

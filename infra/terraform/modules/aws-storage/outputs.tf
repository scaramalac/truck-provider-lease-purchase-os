output "documents_bucket_name" { value = aws_s3_bucket.documents.bucket }
output "documents_bucket_arn" { value = aws_s3_bucket.documents.arn }
output "tfstate_bucket_name" { value = aws_s3_bucket.tfstate.bucket }

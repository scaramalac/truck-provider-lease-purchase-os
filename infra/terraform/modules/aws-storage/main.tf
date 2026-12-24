resource "aws_s3_bucket" "documents" {
  bucket              = "${var.name_prefix}-${var.environment}-documents"
  object_lock_enabled = true
  force_destroy       = false # deletion is never silent on a legal-evidence store
  tags                = merge(var.labels, { Name = "${var.name_prefix}-documents" })
}

resource "aws_s3_bucket_versioning" "documents" {
  bucket = aws_s3_bucket.documents.id
  versioning_configuration { status = "Enabled" }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "documents" {
  bucket = aws_s3_bucket.documents.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm     = "aws:kms"
      kms_master_key_id = var.documents_kms_key_arn
    }
    bucket_key_enabled = true
  }
}

resource "aws_s3_bucket_public_access_block" "documents" {
  bucket                  = aws_s3_bucket.documents.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# object lock: ENABLED at bucket level with NO default retention rule.
# R5-1 adjudication (2026-12-23): bucket-wide default compliance retention would make
# uncommitted-object cleanup architecturally impossible (orphans immutable for a year,
# undeletable by any principal including root). Retention is therefore set PER-OBJECT
# at commit time by the storage adapter (see docs/PHASE13_S3_STORAGE_ADAPTER.md):
# objects written uncommitted carry no retention (deletable within the commit window);
# the commit transition sets compliance-mode retention on the object — retention is
# part of commit semantics. An object is not evidence until its metadata commits.
# object_lock_enabled on the bucket remains required for per-object retention to be settable.
resource "aws_s3_bucket_object_lock_configuration" "documents" {
  bucket = aws_s3_bucket.documents.id
  # no default rule — per-object retention only, per R5-1 adjudication
}

resource "aws_s3_bucket_lifecycle_configuration" "documents" {
  bucket = aws_s3_bucket.documents.id
  rule {
    id     = "archive-noncurrent"
    status = "Enabled"
    filter {}
    noncurrent_version_transition {
      noncurrent_days = 90
      storage_class   = "GLACIER_IR"
    }
  }
  rule {
    id     = "abort-incomplete-uploads"
    status = "Enabled"
    filter {}
    abort_incomplete_multipart_upload { days_after_initiation = 7 }
  }
}

# tfstate bucket — versioning + encryption, no object lock (state must be replaceable)
resource "aws_s3_bucket" "tfstate" {
  bucket        = "${var.name_prefix}-${var.environment}-tfstate"
  force_destroy = false
  tags          = merge(var.labels, { Name = "${var.name_prefix}-tfstate" })
}

resource "aws_s3_bucket_versioning" "tfstate" {
  bucket = aws_s3_bucket.tfstate.id
  versioning_configuration { status = "Enabled" }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "tfstate" {
  bucket = aws_s3_bucket.tfstate.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm     = "aws:kms"
      kms_master_key_id = var.documents_kms_key_arn
    }
    bucket_key_enabled = true
  }
}

resource "aws_s3_bucket_public_access_block" "tfstate" {
  bucket                  = aws_s3_bucket.tfstate.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

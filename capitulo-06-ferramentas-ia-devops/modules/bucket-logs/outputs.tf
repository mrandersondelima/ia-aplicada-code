# modules/bucket-logs/outputs.tf
output "arn" { value = aws_s3_bucket.this.arn }

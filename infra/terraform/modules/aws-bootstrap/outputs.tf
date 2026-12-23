output "deploy_role_arn" { value = aws_iam_role.deploy.arn }
output "oidc_provider_arn" { value = aws_iam_openid_connect_provider.github.arn }
output "terraform_apply_role_arn" { value = aws_iam_role.terraform_apply.arn }

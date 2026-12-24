# Bootstrap — applied FIRST, once, by owner or temporary bootstrap credential.
# Creates the OIDC trust + deploy role that all later CI/CD uses.
# After this exists, the temporary bootstrap credential is DELETED (owner checklist step 4).

# github actions oidc provider — one per aws account
resource "aws_iam_openid_connect_provider" "github" {
  url             = "https://token.actions.githubusercontent.com"
  client_id_list  = ["sts.amazonaws.com"]
  thumbprint_list = ["6938fd4d98bab03faadb97b34396831e3780aea1"]
  tags            = merge(var.labels, { Name = "${var.name_prefix}-github-oidc" })
}

# deploy role — assumable ONLY by github actions runs from the exact repository,
# further constrained to the environments that exist as github environments
data "aws_iam_policy_document" "deploy_assume" {
  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]
    principals {
      type        = "Federated"
      identifiers = [aws_iam_openid_connect_provider.github.arn]
    }
    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }
    condition {
      test     = "StringLike"
      variable = "token.actions.githubusercontent.com:sub"
      values   = ["repo:${var.github_repo}:environment:*"]
    }
  }
}

resource "aws_iam_role" "deploy" {
  name               = "${var.name_prefix}-github-deploy"
  assume_role_policy = data.aws_iam_policy_document.deploy_assume.json
  tags               = merge(var.labels, { Name = "${var.name_prefix}-github-deploy" })
}

# deploy permissions — ecr push + ecs service update + taskdef register.
# deliberately narrow: no iam, no secrets read beyond runtime injection,
# no rds access, no s3 documents access.
resource "aws_iam_role_policy" "deploy" {
  name = "${var.name_prefix}-github-deploy-policy"
  role = aws_iam_role.deploy.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid      = "ecr-auth"
        Effect   = "Allow"
        Action   = ["ecr:GetAuthorizationToken"]
        Resource = "*"
      },
      {
        Sid    = "ecr-push"
        Effect = "Allow"
        Action = [
          "ecr:BatchCheckLayerAvailability", "ecr:CompleteLayerUpload",
          "ecr:InitiateLayerUpload", "ecr:PutImage", "ecr:UploadLayerPart",
          "ecr:DescribeImages", "ecr:BatchGetImage"
        ]
        # OIDC-S3 repair: explicit per-environment enumeration — never a bare wildcard.
        # post-PAPER-2 resources are lpos-<env>-* shaped; a lpos-* pattern is simultaneously
        # fail-closed where exact match is required and over-broad where it does match.
        Resource = length(var.ecr_repository_arns) > 0 ? var.ecr_repository_arns : [
          for env in var.deploy_environments : "arn:aws:ecr:*:*:repository/${var.name_prefix}-${env}-*"
        ]
      },
      {
        Sid    = "ecs-service-update"
        Effect = "Allow"
        Action = [
          "ecs:UpdateService", "ecs:DescribeServices",
          "ecs:ListTasks", "ecs:DescribeTasks"
        ]
        # arman R2: these actions DO support resource-level scoping — narrowed per review
        Resource = flatten([
          for env in var.deploy_environments : [
            "arn:aws:ecs:*:*:service/${var.name_prefix}-${env}-cluster/*",
            "arn:aws:ecs:*:*:cluster/${var.name_prefix}-${env}-cluster",
            "arn:aws:ecs:*:*:task/${var.name_prefix}-${env}-cluster/*",
            "arn:aws:ecs:*:*:container-instance/${var.name_prefix}-${env}-cluster/*"
          ]
        ])
      },
      {
        Sid    = "ecs-taskdef-register"
        Effect = "Allow"
        Action = [
          "ecs:RegisterTaskDefinition", "ecs:DescribeTaskDefinition"
        ]
        Resource = "*"
        # RegisterTaskDefinition genuinely lacks resource-level scoping;
        # compensating control is cloudtrail audit of the deploy role's use
      },
      {
        Sid    = "pass-execution-roles"
        Effect = "Allow"
        Action = ["iam:PassRole"]
        Resource = [
          for env in var.deploy_environments : "arn:aws:iam::*:role/${var.name_prefix}-${env}-ecs-*"
        ]
        Condition = {
          StringEquals = { "iam:PassedToService" = "ecs-tasks.amazonaws.com" }
        }
      }
    ]
  })
}

# terraform-state role — used by CI applies later; created here so its existence
# is bootstrap-governed. deliberately separate from deploy role: applying
# infrastructure and deploying application are different authorities.
resource "aws_iam_role" "terraform_apply" {
  name               = "${var.name_prefix}-terraform-apply"
  assume_role_policy = data.aws_iam_policy_document.deploy_assume.json
  tags               = merge(var.labels, { Name = "${var.name_prefix}-terraform-apply" })
}

# NOTE: terraform_apply permissions intentionally NOT written yet —
# least-privilege scoping of a terraform apply role is a design exercise of its own
# (needs the full resource inventory). placeholder role exists with zero permissions;
# it can do nothing until explicitly scoped. honest classification: Designed.

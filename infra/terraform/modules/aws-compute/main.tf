resource "aws_ecr_repository" "app" {
  name                 = "${var.name_prefix}-app"
  image_tag_mutability = "IMMUTABLE"
  image_scanning_configuration { scan_on_push = true }
  encryption_configuration { encryption_type = "KMS" }
  tags = merge(var.labels, { Name = "${var.name_prefix}-app-ecr" })
}

resource "aws_ecr_lifecycle_policy" "app" {
  repository = aws_ecr_repository.app.name
  policy = jsonencode({
    rules = [{
      rulePriority = 1
      description  = "retain last 20 images"
      selection = {
        tagStatus   = "any"
        countType   = "imageCountMoreThan"
        countNumber = 20
      }
      action = { type = "expire" }
    }]
  })
}

# D-1 repair (2026-12-23): migration execution infrastructure. The migration image
# (Dockerfile `migration` stage) exists for controlled one-off execution — never in the
# serving container, never at startup. Distinct repo keeps lifecycle policies clean and
# the immutability boundary per-image-class.
resource "aws_ecr_repository" "migration" {
  name                 = "${var.name_prefix}-migration"
  image_tag_mutability = "IMMUTABLE"
  image_scanning_configuration { scan_on_push = true }
  encryption_configuration { encryption_type = "KMS" }
  tags = merge(var.labels, { Name = "${var.name_prefix}-migration-ecr" })
}

resource "aws_ecr_lifecycle_policy" "migration" {
  repository = aws_ecr_repository.migration.name
  policy = jsonencode({
    rules = [{
      rulePriority = 1
      description  = "retain last 10 migration images"
      selection = {
        tagStatus   = "any"
        countType   = "imageCountMoreThan"
        countNumber = 10
      }
      action = { type = "expire" }
    }]
  })
}

resource "aws_cloudwatch_log_group" "migration" {
  name              = "/ecs/${var.name_prefix}-migration"
  retention_in_days = var.log_retention_days
  tags              = merge(var.labels, { Name = "${var.name_prefix}-migration-logs" })
}

resource "aws_cloudwatch_log_group" "app" {
  name              = "/ecs/${var.name_prefix}-app"
  retention_in_days = var.log_retention_days
  tags              = merge(var.labels, { Name = "${var.name_prefix}-app-logs" })
}

resource "aws_ecs_cluster" "this" {
  name = "${var.name_prefix}-cluster"
  setting {
    name  = "containerInsights"
    value = "enabled"
  }
  tags = merge(var.labels, { Name = "${var.name_prefix}-cluster" })
}

# --- IAM: execution role (pull image, write logs, read secrets) vs task role (app runtime) ---
data "aws_iam_policy_document" "ecs_tasks_assume" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["ecs-tasks.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "execution" {
  name               = "${var.name_prefix}-ecs-execution"
  assume_role_policy = data.aws_iam_policy_document.ecs_tasks_assume.json
  tags               = var.labels
}

resource "aws_iam_role_policy_attachment" "execution_managed" {
  role       = aws_iam_role.execution.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

resource "aws_iam_role_policy" "execution_secrets" {
  name = "${var.name_prefix}-execution-secrets"
  role = aws_iam_role.execution.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Action = ["secretsmanager:GetSecretValue"]
      # arman R3: scoped to exactly the injection inventory, not all secrets —
      # widens only as bindings are added, never forward-broadening
      Resource = values(var.secret_env_bindings)
    }]
  })
}

resource "aws_iam_role" "task" {
  name               = "${var.name_prefix}-ecs-task"
  assume_role_policy = data.aws_iam_policy_document.ecs_tasks_assume.json
  tags               = var.labels
}

# task role: runtime access — s3 documents bucket + secrets the app itself reads at runtime.
# Object-level permissions wired in the storage module; this role carries identity only.
resource "aws_iam_role_policy" "task_runtime" {
  name = "${var.name_prefix}-task-runtime"
  role = aws_iam_role.task.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = ["secretsmanager:GetSecretValue"]
      Resource = [var.db_secret_arn]
    }]
  })
}

resource "aws_lb" "this" {
  name                       = "${var.name_prefix}-alb"
  internal                   = false
  load_balancer_type         = "application"
  security_groups            = [var.alb_sg_id]
  subnets                    = var.public_subnet_ids
  drop_invalid_header_fields = true
  tags                       = merge(var.labels, { Name = "${var.name_prefix}-alb" })
}

resource "aws_lb_target_group" "app" {
  name        = "${var.name_prefix}-app-tg"
  port        = var.app_port
  protocol    = "HTTP"
  vpc_id      = var.vpc_id
  target_type = "ip"
  health_check {
    path                = "/api/health"
    healthy_threshold   = 2
    unhealthy_threshold = 3
    interval            = 30
    timeout             = 5
  }
  deregistration_delay = 30
  tags                 = merge(var.labels, { Name = "${var.name_prefix}-app-tg" })
}

# WS1-C2: port-80 edge — permanent redirect to HTTPS once the certificate exists.
# Complements the bootstrap listener: exactly one of the two exists at any time
# (mutually exclusive on certificate_arn presence).
resource "aws_lb_listener" "http_redirect" {
  count             = var.certificate_arn != "" ? 1 : 0
  load_balancer_arn = aws_lb.this.arn
  port              = 80
  protocol          = "HTTP"
  default_action {
    type = "redirect"
    redirect {
      port        = "443"
      protocol    = "HTTPS"
      status_code = "HTTP_301"
    }
  }
}

resource "aws_lb_listener" "https" {
  count             = var.certificate_arn != "" ? 1 : 0
  load_balancer_arn = aws_lb.this.arn
  port              = 443
  protocol          = "HTTPS"
  ssl_policy        = "ELBSecurityPolicy-TLS13-1-2-2021-06"
  certificate_arn   = var.certificate_arn
  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.app.arn
  }
}

# bootstrap listener — removed once cert validated; returns 503 honestly rather than serving insecure traffic
resource "aws_lb_listener" "bootstrap_fixed_response" {
  count             = var.certificate_arn == "" ? 1 : 0
  load_balancer_arn = aws_lb.this.arn
  port              = 443
  # ALB listeners support only HTTP/HTTPS — TCP is NLB-only and would fail at apply time.
  # HTTP on 443 is valid for an ALB and correctly refuses to serve real traffic pre-cert.
  protocol = "HTTP"
  default_action {
    type = "fixed-response"
    fixed_response {
      content_type = "text/plain"
      status_code  = "503"
      message_body = "certificate validation pending"
    }
  }
}

resource "aws_ecs_task_definition" "app" {
  family                   = "${var.name_prefix}-app"
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"
  cpu                      = var.task_cpu
  memory                   = var.task_memory
  execution_role_arn       = aws_iam_role.execution.arn
  task_role_arn            = aws_iam_role.task.arn

  container_definitions = jsonencode([{
    name      = "app"
    image     = "${aws_ecr_repository.app.repository_url}:${var.image_tag}"
    essential = true
    portMappings = [{
      containerPort = var.app_port
      protocol      = "tcp"
    }]
    environment = [
      { name = "NODE_ENV", value = "production" },
      { name = "PORT", value = tostring(var.app_port) },
      { name = "APP_ENV", value = var.environment }
    ]
    secrets = [for env_name, arn in var.secret_env_bindings : { name = env_name, valueFrom = arn }]
    logConfiguration = {
      logDriver = "awslogs"
      options = {
        awslogs-group         = aws_cloudwatch_log_group.app.name
        awslogs-region        = var.aws_region
        awslogs-stream-prefix = "app"
      }
    }
    # readonly root filesystem — app writes nowhere local by design (stateless)
    readonlyRootFilesystem = true
  }])

  tags = merge(var.labels, { Name = "${var.name_prefix}-app-taskdef" })
}

resource "aws_ecs_service" "app" {
  name            = "${var.name_prefix}-app"
  cluster         = aws_ecs_cluster.this.id
  task_definition = aws_ecs_task_definition.app.arn
  desired_count   = var.desired_count
  launch_type     = "FARGATE"

  network_configuration {
    subnets          = var.app_subnet_ids
    security_groups  = [var.app_sg_id]
    assign_public_ip = false
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.app.arn
    container_name   = "app"
    container_port   = var.app_port
  }

  deployment_circuit_breaker {
    enable   = true
    rollback = true
  }

  depends_on = [aws_lb_target_group.app]
  tags       = merge(var.labels, { Name = "${var.name_prefix}-app-service" })
}

# --- migration execution path (D-1) ---
# R-D1-1 repair: the migration task gets its OWN execution role. sharing the app
# execution role would put the migration_owner credential inside the app role's
# secret scope — breaking at IAM level the credential isolation the migration path
# exists to enforce. The isolation invariant is directional: migration_owner never
# enters the app plane. Actor-lane runtime credentials are admitted here (only) because
# the controlled provisioning and runtime-privilege verification procedures execute in
# this plane and must connect as each lane — least-privilege identities inside the
# more-controlled plane, never the reverse.
resource "aws_iam_role" "migration_execution" {
  name               = "${var.name_prefix}-migration-execution"
  assume_role_policy = data.aws_iam_policy_document.ecs_tasks_assume.json
  tags               = var.labels
}

resource "aws_iam_role_policy_attachment" "migration_execution_managed" {
  role       = aws_iam_role.migration_execution.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

resource "aws_iam_role_policy" "migration_execution_secrets" {
  name = "${var.name_prefix}-migration-execution-secrets"
  role = aws_iam_role.migration_execution.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = ["secretsmanager:GetSecretValue"]
      # migration owner credential plus the actor-lane runtime credentials the
      # provisioning/privilege-verification procedures connect as. The isolation
      # control this role exists for is directional and unchanged: the migration_owner
      # credential never enters the APP plane's secret scope. Lane credentials here
      # are least-privilege runtime roles inside the more-controlled plane, not the
      # reverse — no custody weakening.
      Resource = concat([var.migration_secret_arn], values(var.migration_lane_secret_bindings))
    }]
  })
}

# task role carries identity only: migrations talk exclusively to postgres over the
# network; no AWS API access is required or granted. secret injection is execution-role
# work, not task-role work.
resource "aws_iam_role" "migration_task" {
  name               = "${var.name_prefix}-migration-task"
  assume_role_policy = data.aws_iam_policy_document.ecs_tasks_assume.json
  tags               = var.labels
}

# one-off task definition — NO service. execution is a controlled `aws ecs run-task`
# per the bootstrap runbook; the task never runs as part of the serving fleet.
resource "aws_ecs_task_definition" "migration" {
  family                   = "${var.name_prefix}-migration"
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"
  cpu                      = var.task_cpu
  memory                   = var.task_memory
  execution_role_arn       = aws_iam_role.migration_execution.arn
  task_role_arn            = aws_iam_role.migration_task.arn

  container_definitions = jsonencode([{
    name      = "migration"
    image     = "${aws_ecr_repository.migration.repository_url}:${var.image_tag}"
    essential = true
    environment = [
      { name = "NODE_ENV", value = "production" },
      { name = "APP_ENV", value = var.environment }
    ]
    # migration_owner credentials plus the actor-lane credentials needed by the
    # controlled provisioning/privilege-verification procedures — never the app-runtime
    # serving credential. the Dockerfile migration stage default entrypoint is the
    # controlled migration runner.
    secrets = concat(
      [{ name = "MIGRATION_DATABASE_URL", valueFrom = var.migration_secret_arn }],
      [for env_name, arn in var.migration_lane_secret_bindings : { name = env_name, valueFrom = arn }]
    )
    logConfiguration = {
      logDriver = "awslogs"
      options = {
        awslogs-group         = aws_cloudwatch_log_group.migration.name
        awslogs-region        = var.aws_region
        awslogs-stream-prefix = "migration"
      }
    }
    readonlyRootFilesystem = true
  }])

  tags = merge(var.labels, { Name = "${var.name_prefix}-migration-taskdef" })
}

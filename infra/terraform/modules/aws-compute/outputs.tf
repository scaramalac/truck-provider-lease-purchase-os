output "ecr_repository_url" { value = aws_ecr_repository.app.repository_url }
output "alb_dns_name" { value = aws_lb.this.dns_name }
output "ecs_cluster_name" { value = aws_ecs_cluster.this.name }
output "ecs_service_name" { value = aws_ecs_service.app.name }
output "task_role_arn" { value = aws_iam_role.task.arn }
output "log_group_name" { value = aws_cloudwatch_log_group.app.name }
output "alb_arn_suffix" { value = aws_lb.this.arn_suffix }

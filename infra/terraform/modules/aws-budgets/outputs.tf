output "budget_names" { value = [for b in aws_budgets_budget.monthly_total : b.name] }

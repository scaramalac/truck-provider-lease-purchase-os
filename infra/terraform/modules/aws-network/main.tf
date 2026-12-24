resource "aws_vpc" "this" {
  cidr_block           = var.vpc_cidr
  enable_dns_support   = true
  enable_dns_hostnames = true
  tags                 = merge(var.labels, { Name = "${var.name_prefix}-vpc" })
}

resource "aws_internet_gateway" "this" {
  vpc_id = aws_vpc.this.id
  tags   = merge(var.labels, { Name = "${var.name_prefix}-igw" })
}

# --- subnets: public (ALB/NAT), private app (ECS), data (RDS, no internet route) ---
resource "aws_subnet" "public" {
  count             = length(var.azs)
  vpc_id            = aws_vpc.this.id
  availability_zone = var.azs[count.index]
  cidr_block        = cidrsubnet(var.vpc_cidr, 8, count.index + 1)
  tags              = merge(var.labels, { Name = "${var.name_prefix}-public-${var.azs[count.index]}", tier = "public" })
}

resource "aws_subnet" "app" {
  count             = length(var.azs)
  vpc_id            = aws_vpc.this.id
  availability_zone = var.azs[count.index]
  cidr_block        = cidrsubnet(var.vpc_cidr, 8, count.index + 11)
  tags              = merge(var.labels, { Name = "${var.name_prefix}-app-${var.azs[count.index]}", tier = "private-app" })
}

resource "aws_subnet" "data" {
  count             = length(var.azs)
  vpc_id            = aws_vpc.this.id
  availability_zone = var.azs[count.index]
  cidr_block        = cidrsubnet(var.vpc_cidr, 8, count.index + 21)
  tags              = merge(var.labels, { Name = "${var.name_prefix}-data-${var.azs[count.index]}", tier = "data" })
}

# --- public routing ---
resource "aws_route_table" "public" {
  vpc_id = aws_vpc.this.id
  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.this.id
  }
  tags = merge(var.labels, { Name = "${var.name_prefix}-rt-public" })
}

resource "aws_route_table_association" "public" {
  count          = length(var.azs)
  subnet_id      = aws_subnet.public[count.index].id
  route_table_id = aws_route_table.public.id
}

# --- NAT: single at pilot (documented cost deviation) or per-AZ ---
resource "aws_eip" "nat" {
  count  = var.single_nat ? 1 : length(var.azs)
  domain = "vpc"
  tags   = merge(var.labels, { Name = "${var.name_prefix}-nat-eip-${count.index}" })
}

resource "aws_nat_gateway" "this" {
  count         = var.single_nat ? 1 : length(var.azs)
  allocation_id = aws_eip.nat[count.index].id
  subnet_id     = aws_subnet.public[count.index].id
  tags          = merge(var.labels, { Name = "${var.name_prefix}-nat-${count.index}" })
}

resource "aws_route_table" "app" {
  count  = length(var.azs)
  vpc_id = aws_vpc.this.id
  route {
    cidr_block     = "0.0.0.0/0"
    nat_gateway_id = var.single_nat ? aws_nat_gateway.this[0].id : aws_nat_gateway.this[count.index].id
  }
  tags = merge(var.labels, { Name = "${var.name_prefix}-rt-app-${count.index}" })
}

resource "aws_route_table_association" "app" {
  count          = length(var.azs)
  subnet_id      = aws_subnet.app[count.index].id
  route_table_id = aws_route_table.app[count.index].id
}

# WS1-N2: S3 gateway endpoint — zero cost, strictly dominant. ECR image layers are
# S3-backed, so every image pull traverses this path; gateway endpoints carry no
# hourly charge and no data-processing charge, unlike the NAT path they bypass.
resource "aws_vpc_endpoint" "s3" {
  vpc_id            = aws_vpc.this.id
  service_name      = "com.amazonaws.${var.aws_region}.s3"
  vpc_endpoint_type = "Gateway"
  route_table_ids   = aws_route_table.app[*].id
  tags              = merge(var.labels, { Name = "${var.name_prefix}-vpce-s3" })
}

# --- data subnets: NO route to internet at all ---
resource "aws_route_table" "data" {
  vpc_id = aws_vpc.this.id
  tags   = merge(var.labels, { Name = "${var.name_prefix}-rt-data-no-egress" })
}

resource "aws_route_table_association" "data" {
  count          = length(var.azs)
  subnet_id      = aws_subnet.data[count.index].id
  route_table_id = aws_route_table.data.id
}

# --- security groups: least privilege chain alb -> app -> db ---
# rules are separate resources to avoid circular references between groups
resource "aws_security_group" "alb" {
  name        = "${var.name_prefix}-alb-sg"
  vpc_id      = aws_vpc.this.id
  description = "inbound 443 from internet, outbound to app only"
  tags        = merge(var.labels, { Name = "${var.name_prefix}-alb-sg" })
}

resource "aws_security_group" "app" {
  name        = "${var.name_prefix}-app-sg"
  vpc_id      = aws_vpc.this.id
  description = "inbound app port from ALB, outbound db+https egress"
  tags        = merge(var.labels, { Name = "${var.name_prefix}-app-sg" })
}

resource "aws_security_group" "db" {
  name        = "${var.name_prefix}-db-sg"
  vpc_id      = aws_vpc.this.id
  description = "inbound 5432 from app only, no egress"
  tags        = merge(var.labels, { Name = "${var.name_prefix}-db-sg" })
}

resource "aws_security_group_rule" "alb_ingress_https" {
  type              = "ingress"
  security_group_id = aws_security_group.alb.id
  from_port         = 443
  to_port           = 443
  protocol          = "tcp"
  cidr_blocks       = ["0.0.0.0/0"]
}

# WS1-C2a: port-80 ingress — REQUIRED complement to the C2 redirect listener.
# Surface is honest: port 80 serves only a bare redirect post-cert — never application traffic.
resource "aws_security_group_rule" "alb_ingress_http" {
  type              = "ingress"
  security_group_id = aws_security_group.alb.id
  from_port         = 80
  to_port           = 80
  protocol          = "tcp"
  cidr_blocks       = ["0.0.0.0/0"]
}

resource "aws_security_group_rule" "alb_egress_app" {
  type                     = "egress"
  security_group_id        = aws_security_group.alb.id
  from_port                = var.app_port
  to_port                  = var.app_port
  protocol                 = "tcp"
  source_security_group_id = aws_security_group.app.id
}

resource "aws_security_group_rule" "app_ingress_alb" {
  type                     = "ingress"
  security_group_id        = aws_security_group.app.id
  from_port                = var.app_port
  to_port                  = var.app_port
  protocol                 = "tcp"
  source_security_group_id = aws_security_group.alb.id
}

resource "aws_security_group_rule" "app_egress_db" {
  type                     = "egress"
  security_group_id        = aws_security_group.app.id
  from_port                = 5432
  to_port                  = 5432
  protocol                 = "tcp"
  source_security_group_id = aws_security_group.db.id
  description              = "postgres to data tier"
}

resource "aws_security_group_rule" "app_egress_https" {
  type              = "egress"
  security_group_id = aws_security_group.app.id
  from_port         = 443
  to_port           = 443
  protocol          = "tcp"
  cidr_blocks       = ["0.0.0.0/0"]
  description       = "https egress via NAT: ecr, secrets manager, aws apis"
}

resource "aws_security_group_rule" "db_ingress_app" {
  type                     = "ingress"
  security_group_id        = aws_security_group.db.id
  from_port                = 5432
  to_port                  = 5432
  protocol                 = "tcp"
  source_security_group_id = aws_security_group.app.id
}

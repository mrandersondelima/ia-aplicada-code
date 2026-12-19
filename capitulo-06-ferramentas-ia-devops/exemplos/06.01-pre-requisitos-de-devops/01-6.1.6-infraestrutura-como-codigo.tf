variable "nome" { type = string }

resource "aws_s3_bucket" "logs" {
  bucket = "${var.nome}-logs"
  tags   = { owner = "plataforma", env = "dev" }
}

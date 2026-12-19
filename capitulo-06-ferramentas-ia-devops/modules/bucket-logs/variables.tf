# modules/bucket-logs/variables.tf
variable "nome"      { type = string }
variable "retencao"  {
  type    = number
  default = 90
  validation {
    condition     = var.retencao >= 1 && var.retencao <= 3650
    error_message = "retencao deve estar entre 1 e 3650 dias."
  }
}
variable "tags" {
  type = map(string)
  validation {
    condition     = contains(keys(var.tags), "owner") && contains(keys(var.tags), "env")
    error_message = "tags devem incluir owner e env."
  }
}

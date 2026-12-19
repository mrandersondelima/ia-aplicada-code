package terraform.governanca
import rego.v1

# 1) tags obrigatórias em buckets criados
deny contains msg if {
  some r in input.resource_changes
  r.type == "aws_s3_bucket"
  "create" in r.change.actions
  not r.change.after.tags.owner
  msg := sprintf("%s: tag owner ausente", [r.address])
}

# 2) SSH aberto para o mundo
deny contains msg if {
  some r in input.resource_changes
  r.type == "aws_security_group"
  some regra in r.change.after.ingress
  regra.from_port <= 22
  regra.to_port >= 22
  "0.0.0.0/0" in regra.cidr_blocks
  msg := sprintf("%s: porta 22 aberta para 0.0.0.0/0", [r.address])
}
opa eval --format pretty -i plano.json -d politicas/ "data.terraform.governanca.deny"
# ou: conftest test plano.json -p politicas/

// src/achados.ts
export interface Achado {
  ferramenta: 'trivy' | 'checkov' | 'gitleaks' | 'snyk';
  id: string;                    // CVE-..., CKV_AWS_..., regra do gitleaks
  severidade: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  recurso: string;               // pacote@versão, arquivo:linha, recurso Terraform
  titulo: string;
  correcao?: string;             // versão corrigida, quando existe
}

export function deTrivy(json: any): Achado[] {
  const out: Achado[] = [];
  for (const r of json.Results ?? []) {
    for (const v of r.Vulnerabilities ?? [])
      out.push({ ferramenta: 'trivy', id: v.VulnerabilityID, severidade: v.Severity, recurso: `${v.PkgName}@${v.InstalledVersion} (${r.Target})`, titulo: v.Title ?? v.VulnerabilityID, correcao: v.FixedVersion });
    for (const m of r.Misconfigurations ?? [])
      out.push({ ferramenta: 'trivy', id: m.ID, severidade: m.Severity, recurso: r.Target, titulo: m.Title, correcao: m.Resolution });
    for (const s of r.Secrets ?? [])
      out.push({ ferramenta: 'trivy', id: s.RuleID, severidade: s.Severity, recurso: `${r.Target}:${s.StartLine}`, titulo: s.Title });
  }
  return out;
}

export function deCheckov(json: any): Achado[] {
  const blocos = Array.isArray(json) ? json : [json];
  return blocos.flatMap(b => (b.results?.failed_checks ?? []).map((c: any) => ({
    ferramenta: 'checkov' as const, id: c.check_id, severidade: (c.severity ?? 'MEDIUM').toUpperCase() as Achado['severidade'],
    recurso: `${c.resource} (${c.file_path}:${c.file_line_range?.[0]})`, titulo: c.check_name, correcao: c.guideline
  })));
}

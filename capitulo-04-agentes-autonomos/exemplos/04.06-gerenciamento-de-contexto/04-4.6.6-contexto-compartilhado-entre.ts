export interface Quadro {
  objetivo: string;
  fatos: Array<{ texto: string; fonte: string; por: string }>;   // quem registrou e de onde veio
  decisoes: string[];
  artefatos: Record<string, string>;
}

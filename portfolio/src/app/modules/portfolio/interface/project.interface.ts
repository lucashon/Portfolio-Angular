export interface IProjectSpec {
  label: string; // ex.: Arquitetura, Banco, Testes
  value: string;
}

export interface IProject {
  title: string;
  repo: string; // nome do repositório no GitHub
  tech: string; // ícone do devicon da tecnologia principal (ex.: 'java/java-original.svg') ou URL/asset
  cover?: string; // print real do projeto (800x500); sem print, a capa usa o ícone de `tech`
  description: string;
  context: string; // categoria: Full stack, Front-end, Banco de dados...
  tags: string[];
  demo?: string; // link do projeto publicado
  figma?: string; // link do arquivo/protótipo no Figma (projetos de UX/UI)
  year?: string;
  status?: string; // Concluído, Em desenvolvimento...
  highlights?: string[]; // pontos fortes, um por linha
  specs?: IProjectSpec[]; // ficha técnica
}

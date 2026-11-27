export interface IProject {
  title: string;
  repo: string; // nome do repositório no GitHub
  tech: string; // ícone do devicon da tecnologia principal (ex.: 'java/java-original.svg')
  cover?: string; // print do projeto em public/assets/projects (800x500)
  description: string;
  context: string; // onde foi feito: SENAI, IFAL, pessoal...
  tags: string[];
  demo?: string; // link do projeto publicado
}

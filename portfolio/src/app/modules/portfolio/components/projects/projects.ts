import { Component, signal } from '@angular/core';

// interface
import { IProject } from '../../interface/project.interface';
import { Carousel } from '../../directives/carousel';


@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [Carousel],
  templateUrl: './projects.html',
  styleUrl: './projects.css',
})
export class Projects {
  // tecnologias levantadas do package.json / pom.xml / .csproj de cada repositório
  public arrayProjects = signal<IProject[]>([
    {
      title: 'Inclusion Map',
      repo: 'InclusionMap',
      tech: 'assets/icons/nodejs.svg',
      context: 'Full stack',
      description:
        'Plataforma open-source para prefeituras mapearem as demandas de Pessoas com Deficiência. Cadastro de cidadãos com upload de fotos, login com senha criptografada, painel administrativo com filtros e ambiente pronto para subir com Docker.',
      tags: ['Node.js', 'Express', 'Arquitetura MVC', 'Handlebars', 'Sequelize', 'MySQL 8', 'Sessões', 'bcrypt', 'Helmet', 'Multer', 'Bootstrap 5', 'Docker Compose', 'Git'],
    },
    {
      title: 'PDOF · Acessibilidade Urbana',
      repo: 'PDOF-oracle-Database',
      tech: 'oracle/oracle-original.svg',
      context: 'Banco de dados',
      description:
        'Banco de dados Oracle para registrar barreiras de acessibilidade nas cidades: modelagem conceitual, lógica e física, volumetria, segurança por papéis, tablespaces e plano de recuperação de desastres testado.',
      tags: ['Oracle 21c', 'SQL', 'PL/SQL', 'Triggers', 'Sequences', 'Views', 'Tablespaces', 'Roles', 'Data Modeler', 'LGPD', 'Git'],
    },
    {
      title: 'ComodatoHub',
      repo: 'ComodatoHUB',
      tech: 'java/java-original.svg',
      context: 'Programação Orientada a Objetos',
      description:
        'Sistema de empréstimo de equipamentos corporativos com regras de negócio, histórico e perfis. Arquitetura em camadas (View → BO → DAO), interface web e console sobre as mesmas regras e 35 testes unitários.',
      tags: ['Java 17', 'Maven', 'POO', 'BO / VO / DAO', 'JDBC', 'SQLite', 'JUnit 5', 'Singleton', 'Factory', 'HttpServer', 'Git'],
    },
    {
      title: 'Controle Financeiro',
      repo: 'C-',
      tech: 'dot-net/dot-net-original.svg',
      cover: 'assets/projects/financeiro.webp',
      context: 'Full stack',
      description:
        'Gestão de finanças domésticas com API REST em ASP.NET Core e SPA em React. Exclusão em cascata, regra de idade para receitas, formulários validados com Zod e dashboard com saldo em tempo real.',
      tags: ['.NET 8', 'C#', 'ASP.NET Core', 'Entity Framework', 'Persistência JSON', 'Swagger', 'React', 'TypeScript', 'Vite', 'Axios', 'React Hook Form', 'Zod', 'ESLint', 'Git'],
    },
    {
      title: 'Clone do Twitter',
      repo: 'Projetotwitter',
      tech: 'javascript/javascript-original.svg',
      context: 'Front-end',
      description:
        'Recriação da interface do Twitter com feed renderizado dinamicamente, curtidas, barra lateral e modo escuro, com toda a lógica em JavaScript puro.',
      tags: ['JavaScript', 'Manipulação do DOM', 'HTML5', 'CSS3', 'Bootstrap 5', 'Bootstrap Icons', 'Git'],
    },
    {
      title: 'Clube Página 82',
      repo: 'club_page_82',
      tech: 'react/react-original.svg',
      context: 'Front-end',
      description:
        'Plataforma para amantes de livros com login, cadastro, biblioteca, detalhes do livro, comunidade, eventos e perfil, tudo com animações fluidas entre as telas.',
      tags: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS 4', 'Motion', 'React Router', 'Lucide', 'Git'],
    },
    {
      title: 'InstaCats',
      repo: 'insta-Cats',
      tech: 'express/express-original.svg',
      cover: 'assets/projects/instacats.webp',
      context: 'Back-end MVC',
      description:
        'Um Instagram só para gatos: cadastro e login com senha criptografada, sessões de usuário e publicações, numa arquitetura MVC com renderização no servidor.',
      tags: ['Node.js', 'Express', 'Arquitetura MVC', 'Handlebars', 'Sequelize', 'MySQL', 'Sessões', 'bcrypt', 'Git'],
    },
    {
      title: 'Pensador',
      repo: 'Pensador',
      tech: 'assets/icons/nodejs.svg',
      context: 'Back-end MVC',
      description:
        'Rede para compartilhar pensamentos, inspirada no Twitter: autenticação com sessões, mensagens de feedback, painel do usuário e CRUD de publicações.',
      tags: ['Node.js', 'Express', 'Arquitetura MVC', 'Handlebars', 'Sequelize', 'MySQL', 'Sessões', 'bcrypt', 'Flash messages', 'Git'],
    },
    {
      title: 'Padrões de Projeto',
      repo: 'Design-Patterns',
      tech: 'java/java-original.svg',
      context: 'Programação Orientada a Objetos',
      description:
        'Refatoração de sete desafios aplicando padrões do GoF, cada um com sua classe Main para demonstrar o antes e o depois.',
      tags: ['Java', 'Strategy', 'Singleton', 'Factory Method', 'Abstract Factory', 'Adapter', 'Observer', 'Decorator', 'Git'],
    },
    {
      title: 'Projeto Card',
      repo: 'projetoCard',
      tech: 'css3/css3-original.svg',
      cover: 'assets/projects/projetocard.webp',
      context: 'CSS',
      description:
        'Estudo focado em CSS: card de perfil com foto, tipografia e botão de curtir, construído do zero e publicado no GitHub Pages.',
      tags: ['HTML5', 'CSS3', 'JavaScript', 'GitHub Pages', 'Git'],
      demo: 'https://lucashon.github.io/projetoCard/',
    },
  ]);

  public github(repo: string) {
    return `https://github.com/lucashon/${repo}`;
  }

  public devicon(path: string) {
    if (path.startsWith('assets/')) return path; // ícone local
    return `https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/${path}`;
  }

  // guarda a posição do mouse no card para o brilho seguir o cursor
  public spotlight(event: PointerEvent) {
    const card = event.currentTarget as HTMLElement;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--x', `${event.clientX - rect.left}px`);
    card.style.setProperty('--y', `${event.clientY - rect.top}px`);
  }
}

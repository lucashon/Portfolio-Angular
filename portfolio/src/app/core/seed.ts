import { IContent } from '../modules/portfolio/interface/content.interface';

const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/';

/**
 * Versão das imagens de assets/. Até 21/12/2026 o site mandava o navegador guardar
 * essas imagens por 7 dias; mudar o número força quem já visitou a baixar de novo.
 * Troque (3, 4…) só se uma imagem for substituída mantendo o mesmo nome.
 */
const ASSET_VERSION = '2';

/** Endereço de uma imagem: em assets/ ganha ?v=… para escapar de cache antigo. */
export function assetUrl(path?: string): string {
  if (!path) return '';
  return path.startsWith('assets/') ? `${path}${path.includes('?') ? '&' : '?'}v=${ASSET_VERSION}` : path;
}

/** Aceita caminho curto do devicon ('java/java-original.svg'), asset local ou URL completa. */
export function resolveIcon(path: string): string {
  if (!path) return '';
  if (/^(https?:|assets\/|data:|\/)/.test(path)) return path;
  return DEVICON + path;
}

/**
 * Novidades do código que devem aparecer mesmo com o banco já preenchido.
 * Ao carregar, cada item é acrescentado se ainda não estiver no banco; quando a
 * seção for salva no admin, ele passa a ficar gravado lá.
 * Para remover um destes itens de vez, tire-o também desta lista (senão ele volta).
 */
export const ADDITIONS = {
  /** repositórios de projetos do SEED (entram na mesma posição que têm no SEED) */
  projects: ['redesign-detran-al'],
  /** itens de conhecimento, pelo título do grupo */
  skills: [{ group: 'DevOps, testes e ferramentas', item: { src: 'figma/figma-original.svg', alt: 'Figma (UX/UI)' } }],
  /** palavras que giram no topo ("construindo com …") */
  typed: ['Figma'],
};

/**
 * Conteúdo padrão do site. É usado quando o Supabase ainda não foi configurado
 * ou quando uma seção ainda não foi salva pelo painel admin.
 */
export const SEED: IContent = {
  profile: {
    name: 'Lucas Honório',
    role: 'Desenvolvedor Full Stack',
    typed: ['APIs REST', 'Node.js', 'NestJS', 'Angular', 'React', 'Laravel', '.NET', 'Figma'],
    bio: `Desenvolvedor full stack com foco em back-end e integrações: construo e consumo APIs REST, cuido de fluxos de dados
e já participei da migração de produtos para a nuvem (GCP). Cursando o 4º período de Sistemas de Informação no IFAL e
técnico em Informática para Internet pelo SESI SENAI, com um carinho especial por projetos de acessibilidade e impacto social.`,
    location: 'Maceió, Alagoas · Brasil',
    avatar: 'assets/perfil.webp',
    cv: 'cv.pdf',
    linkedin: 'https://www.linkedin.com/in/lucas-honorio-40a624295/',
    contacts: [
      { label: 'WhatsApp', value: '(82) 98834-3201', href: 'https://wa.me/5582988343201', icon: 'assets/icons/whatsapp.svg' },
      { label: 'E-mail', value: 'lucas.honorio2916@gmail.com', href: 'mailto:lucas.honorio2916@gmail.com', icon: 'assets/icons/mail.svg' },
      { label: 'Instagram', value: '@llucashon', href: 'https://instagram.com/llucashon', icon: 'assets/icons/instagram.svg' },
      { label: 'GitHub', value: 'github.com/lucashon', href: 'https://github.com/lucashon', icon: 'assets/icons/github.svg' },
    ],
  },

  skills: [
    {
      title: 'Front-end',
      items: [
        { src: 'angular/angular-original.svg', alt: 'Angular' },
        { src: 'react/react-original.svg', alt: 'React' },
        { src: 'typescript/typescript-original.svg', alt: 'TypeScript' },
        { src: 'javascript/javascript-original.svg', alt: 'JavaScript' },
        { src: 'tailwindcss/tailwindcss-original.svg', alt: 'Tailwind CSS' },
        { src: 'sass/sass-original.svg', alt: 'Sass' },
      ],
    },
    {
      title: 'Back-end e APIs',
      items: [
        { src: 'assets/icons/nodejs.svg', alt: 'Node.js' },
        { src: 'nestjs/nestjs-original.svg', alt: 'NestJS' },
        { src: 'laravel/laravel-original.svg', alt: 'PHP / Laravel' },
        { src: 'csharp/csharp-original.svg', alt: 'C# / .NET' },
        { src: 'java/java-original.svg', alt: 'Java' },
        { src: 'json/json-original.svg', alt: 'REST, SOAP e Webhooks' },
      ],
    },
    {
      title: 'Dados e nuvem',
      items: [
        { src: 'oracle/oracle-original.svg', alt: 'Oracle' },
        { src: 'mysql/mysql-original.svg', alt: 'MySQL' },
        { src: 'postgresql/postgresql-original.svg', alt: 'PostgreSQL' },
        { src: 'sequelize/sequelize-original.svg', alt: 'Sequelize (ORM)' },
        { src: 'googlecloud/googlecloud-original.svg', alt: 'Google Cloud (GCP)' },
      ],
    },
    {
      title: 'DevOps, testes e ferramentas',
      items: [
        { src: 'docker/docker-original.svg', alt: 'Docker' },
        { src: 'git/git-original.svg', alt: 'Git e GitHub' },
        { src: 'jest/jest-plain.svg', alt: 'Jest' },
        { src: 'jasmine/jasmine-original.svg', alt: 'Jasmine' },
        { src: 'postman/postman-original.svg', alt: 'Postman / Insomnia' },
        { src: 'linux/linux-original.svg', alt: 'Linux' },
        { src: 'figma/figma-original.svg', alt: 'Figma (UX/UI)' },
      ],
    },
  ],

  experiences: [
    {
      title: 'Desenvolvedor Web Full Stack / Back-end',
      place: 'SENAI',
      period: 'Atual',
      current: true,
      text: `Desenvolvimento e manutenção de aplicações web integradas via <b>APIs REST</b>, com endpoints em <b>Node.js</b>, <b>NestJS</b> e <b>MySQL</b> (Sequelize). Participei da <b>migração em massa de produtos para o Google Cloud (GCP)</b> garantindo a integridade dos dados, escrevo <b>testes unitários e de integração</b> (Jest, Jasmine, PHP/Laravel), investigo e resolvo problemas em produção e produzo documentação técnica, em time ágil com <b>Scrum</b>.`,
    },
    {
      title: 'Estagiário em Desenvolvimento',
      place: 'SENAI',
      period: 'Estágio',
      text: `Primeiro contato profissional com desenvolvimento web: manutenção de aplicações, criação de telas responsivas e integração com APIs REST.`,
    },
    {
      title: 'Analista de TI',
      place: '1º Cartório de Casamentos e Notas de Maceió',
      period: '6 meses · CLT',
      text: `Automação de rotinas, atualização e administração de bases de dados e apoio aos <b>processos administrativos</b> do cartório.`,
    },
  ],

  education: [
    {
      title: 'Bacharelado em Sistemas de Informação',
      place: 'IFAL',
      period: 'Cursando · 4º período',
      current: true,
      text: `Projetos acadêmicos em Programação Orientada a Objetos (<b>Java</b>), <b>padrões de projeto</b> e administração de banco de dados <b>Oracle</b>.`,
    },
    {
      title: 'Técnico em Informática para Internet',
      place: 'SESI SENAI',
      period: '2022 – 2023',
      text: `Formação técnica em <b>desenvolvimento web full stack</b>: HTML, CSS, JavaScript, Node.js, bancos de dados e versionamento com Git.`,
    },
  ],

  // tecnologias levantadas do package.json / pom.xml / .csproj de cada repositório
  projects: [
    {
      title: 'Inclusion Map',
      repo: 'InclusionMap',
      tech: 'assets/icons/nodejs.svg',
      cover: 'assets/projects/inclusionmap.webp',
      context: 'Full stack',
      description:
        'Plataforma open-source para prefeituras mapearem as demandas de Pessoas com Deficiência. Cadastro de cidadãos com upload de fotos, login com senha criptografada, painel administrativo com filtros e ambiente pronto para subir com Docker.',
      tags: ['Node.js', 'Express', 'Arquitetura MVC', 'Handlebars', 'Sequelize', 'MySQL 8', 'Sessões', 'bcrypt', 'Helmet', 'Multer', 'Bootstrap 5', 'Docker Compose', 'Git'],
      year: '2026',
      status: 'Em desenvolvimento',
      specs: [
        { label: 'Arquitetura', value: 'MVC com renderização no servidor' },
        { label: 'Banco', value: 'MySQL 8 via Sequelize' },
        { label: 'Segurança', value: 'bcrypt, sessões e Helmet' },
        { label: 'Infra', value: 'Docker Compose' },
        { label: 'Normas', value: 'ABNT NBR 9050 e Lei Brasileira de Inclusão' },
      ],
      highlights: [
        'Registro da barreira em 3 etapas, com foto opcional',
        'Número de protocolo para o cidadão acompanhar o andamento',
        'Painel da prefeitura agrupa os registros por bairro e tipo',
        'Dados pessoais visíveis só para o cidadão e a prefeitura',
      ],
    },
    {
      title: 'Redesign Detran-AL',
      repo: 'redesign-detran-al',
      tech: 'figma/figma-original.svg',
      cover: 'assets/projects/detran.webp',
      figma: 'https://www.figma.com/design/N6ZzrnTeH0xgkDufw7qkE3/NOVO-DETRAN',
      context: 'UX/UI',
      year: '2026',
      status: 'Conceitual · não oficial',
      description:
        'Redesign conceitual (não oficial) do site do Detran de Alagoas, pensado a partir da situação do cidadão e não dos menus. Três personas com fluxos completos de antes e depois: transferência e vistoria de veículo, renovação da CNH e a primeira habilitação pelo celular.',
      tags: ['Figma', 'Personas', 'Fluxos de usuário', 'Prototipagem', 'Componentes', 'Acessibilidade', 'Mobile first'],
      specs: [
        { label: 'Ferramenta', value: 'Figma, com componentes e auto layout' },
        { label: 'Método', value: 'Personas e fluxos de antes e depois' },
        { label: 'Escopo', value: 'Página inicial e 3 fluxos completos (15 telas)' },
        { label: 'Plataformas', value: 'Desktop e celular' },
        { label: 'Acessibilidade', value: 'Alto contraste, ajuste de fonte e Libras' },
      ],
      highlights: [
        'Página inicial organizada pela situação da pessoa, com busca e atalhos',
        'Selos "100% online" e "Etapa presencial" antes de começar cada serviço',
        'Renovação da CNH: de 8 campos para só confirmar o CEP, com dados do gov.br',
        'Etapas visíveis e um quadro "Quanto vou gastar?" na 1ª CNH',
      ],
    },
    {
      title: 'PDOF · Acessibilidade Urbana',
      repo: 'PDOF-oracle-Database',
      tech: 'oracle/oracle-original.svg',
      cover: 'assets/projects/pdof.webp',
      context: 'Banco de dados',
      description:
        'Banco de dados Oracle para registrar barreiras de acessibilidade nas cidades: modelagem conceitual, lógica e física, volumetria, segurança por papéis, tablespaces e plano de recuperação de desastres testado.',
      tags: ['Oracle 21c', 'SQL', 'PL/SQL', 'Triggers', 'Sequences', 'Views', 'Tablespaces', 'Roles', 'Data Modeler', 'LGPD', 'Git'],
      specs: [
        { label: 'SGBD', value: 'Oracle 21c' },
        { label: 'Modelagem', value: 'Conceitual, lógica e física' },
        { label: 'Segurança', value: 'Roles e adequação à LGPD' },
        { label: 'Recuperação', value: 'Plano de desastre testado' },
      ],
    },
    {
      title: 'ComodatoHub',
      repo: 'PROJETO_COMODATOHUB',
      tech: 'java/java-original.svg',
      cover: 'assets/projects/comodatohub.webp',
      context: 'Programação Orientada a Objetos',
      year: '2026',
      status: 'Concluído',
      description:
        'Plataforma de empréstimo solidário entre vizinhos: quem tem um objeto parado (ferramentas, livros, cadeira de rodas) empresta para quem precisa. Os interessados são ordenados por reputação, o dono aceita um pedido e só então o endereço é revelado. Interface web e console sobre as mesmas regras.',
      tags: ['Java 17', 'Maven', 'POO', 'View / BO / VO / DAO', 'JDBC', 'SQLite', 'JUnit 5', 'Singleton', 'Factory', 'HttpServer', 'HTML', 'CSS', 'Git'],
      specs: [
        { label: 'Arquitetura', value: 'Camadas View → BO → DAO (só o DAO tem SQL)' },
        { label: 'Banco', value: 'SQLite via JDBC (troca para MySQL só no DAO)' },
        { label: 'Testes', value: '36 testes com JUnit 5 em banco em memória' },
        { label: 'Regras', value: '12 regras de negócio com exceções próprias' },
        { label: 'Interfaces', value: 'Web (HttpServer do Java) e console' },
        { label: 'Equipe', value: 'Projeto em trio · IFAL' },
      ],
      highlights: [
        'Reputação de 0 a 5: média das notas, com desconto por atraso e avaria',
        'Ao aceitar um pedido, os demais são recusados automaticamente',
        'Endereço e telefone do dono só aparecem após o aceite (privacidade)',
        'Prazo e limite de pedidos variam por categoria e perfil (polimorfismo)',
      ],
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
      specs: [
        { label: 'API', value: 'REST em ASP.NET Core (.NET 8)' },
        { label: 'Front-end', value: 'SPA em React + Vite' },
        { label: 'Validação', value: 'React Hook Form + Zod' },
        { label: 'Docs', value: 'Swagger' },
      ],
    },
    {
      title: 'Clone do X (Twitter)',
      repo: 'Projetotwitter',
      tech: 'javascript/javascript-original.svg',
      cover: 'assets/projects/twitter.webp',
      context: 'Front-end',
      year: '2026',
      status: 'Concluído',
      description:
        'Clone do X feito como SPA em JavaScript puro, sem back-end: login e cadastro, feed com abas, posts com imagem e emojis, curtidas, reposts, respostas, perfil, seguidores, busca por #hashtags, notificações, mensagens diretas e tema claro e escuro. Os dados ficam num banco local no navegador.',
      tags: ['JavaScript', 'SPA', 'Rotas por hash', 'localStorage', 'Web Crypto', 'Bootstrap 5', 'HTML5', 'CSS3', 'Responsivo', 'Git'],
      specs: [
        { label: 'Arquitetura', value: 'SPA com rotas por hash (#/home, #/profile…)' },
        { label: 'Dados', value: 'Banco local em localStorage, com backup e restauração' },
        { label: 'Segurança', value: 'Senha com hash SHA-256 + salt' },
        { label: 'Organização', value: 'db, components, views e app em módulos separados' },
      ],
      highlights: [
        'Mensagens diretas entre contas e notificações de interações',
        'Busca por posts, pessoas e #hashtags com assuntos do momento',
        'Tema claro e escuro e navegação inferior no celular',
      ],
    },
    {
      title: 'Clube Página 82',
      repo: 'club_page_82',
      tech: 'react/react-original.svg',
      cover: 'assets/projects/clubepagina82.webp',
      context: 'Front-end',
      description:
        'Plataforma para amantes de livros com login, cadastro, biblioteca, detalhes do livro, comunidade, eventos e perfil, tudo com animações fluidas entre as telas.',
      tags: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS 4', 'Motion', 'React Router', 'Lucide', 'Git'],
    },
    {
      title: 'InstaCats',
      repo: 'insta-Cats',
      tech: 'assets/icons/nodejs.svg',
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
  ],
};

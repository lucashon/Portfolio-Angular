import { Component, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

interface ITimelineItem {
  title: string;
  place: string;
  period: string;
  text: string;
  open?: boolean;
}

@Component({
  selector: 'app-experiences',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './experiences.html',
  styleUrl: './experiences.css',
})
export class Experiences {
  // TODO: completar os períodos com mês/ano
  public arrayExperiences = signal<ITimelineItem[]>([
    {
      title: 'Desenvolvedor Full Stack',
      place: 'SENAI',
      period: 'atual',
      text: `Desenvolvimento e sustentação de <b>produtos educacionais e industriais</b> em times ágeis com
        <b>Scrum</b>. Trabalho com bancos <b>MySQL</b> e <b>PostgreSQL</b>, atendimento a chamados técnicos,
        manutenção evolutiva e iniciativas de <b>inovação</b>, sempre com foco em manutenibilidade.`,
      open: true,
    },
    {
      title: 'Estagiário em Desenvolvimento',
      place: 'SENAI',
      period: 'estágio',
      text: `Primeiro contato profissional com desenvolvimento web: manutenção de aplicações, criação de telas
        responsivas e integração com APIs REST.`,
    },
    {
      title: 'Analista de TI',
      place: '1º Cartório de Casamentos e Notas de Maceió',
      period: '6 meses · CLT',
      text: `Automação de rotinas, atualização e administração de bases de dados e apoio aos
        <b>processos administrativos</b> do cartório.`,
    },
  ]);

  public arrayEducation = signal<ITimelineItem[]>([
    {
      title: 'Bacharelado em Sistemas de Informação',
      place: 'IFAL',
      period: 'cursando · 4º período',
      text: `Projetos acadêmicos em Programação Orientada a Objetos (<b>Java</b>), <b>padrões de projeto</b>
        e administração de banco de dados <b>Oracle</b>.`,
      open: true,
    },
    {
      title: 'Técnico em Informática para Internet',
      place: 'SESI SENAI',
      period: 'concluído',
      text: `Formação técnica em <b>desenvolvimento web full stack</b>: HTML, CSS, JavaScript, Node.js,
        bancos de dados e versionamento com Git.`,
      open: true,
    },
  ]);
}

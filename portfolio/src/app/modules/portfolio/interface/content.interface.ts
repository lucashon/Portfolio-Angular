import { IKnowledge } from './knowledge.interface';
import { IProject } from './project.interface';

export interface IContact {
  label: string;
  value: string;
  href: string;
  icon: string;
}

export interface IProfile {
  name: string;
  role: string;
  company: string;
  typed: string[]; // palavras que o hero "digita" em sequência
  bio: string;
  location: string;
  avatar: string;
  cv: string;
  linkedin: string;
  contacts: IContact[];
}

export interface ITimelineItem {
  title: string;
  place: string;
  period: string;
  text: string; // aceita <b>negrito</b>
  current?: boolean; // em andamento: destaca o período em verde
}

export interface IKnowledgeGroup {
  title: string;
  items: IKnowledge[];
}

/** Cada chave vira uma linha da tabela `content` no Supabase. */
export interface IContent {
  profile: IProfile;
  skills: IKnowledgeGroup[];
  experiences: ITimelineItem[];
  education: ITimelineItem[];
  projects: IProject[];
}

export type ContentKey = keyof IContent;

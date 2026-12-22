import { Injectable, computed, inject, signal } from '@angular/core';
import { ContentKey, IContent } from '../modules/portfolio/interface/content.interface';
import { ADDITIONS, SEED } from './seed';
import { SupabaseService } from './supabase.service';

/**
 * Fonte única do conteúdo do portfólio.
 * Tabela `content` no Supabase: uma linha por seção (id = 'profile', 'projects'...),
 * com o conteúdo inteiro em `data` (jsonb). Seção ausente = usa o SEED.
 */
@Injectable({ providedIn: 'root' })
export class ContentService {
  private supabase = inject(SupabaseService);

  public content = signal<IContent>(structuredClone(SEED));
  public source = signal<'seed' | 'supabase'>('seed');
  /** Seções que ainda não existem no banco (o site usa o seed para elas). */
  public missing = signal<ContentKey[]>([]);

  public profile = computed(() => this.content().profile);
  public skills = computed(() => this.content().skills);
  public experiences = computed(() => this.content().experiences);
  public education = computed(() => this.content().education);
  public projects = computed(() => this.content().projects);

  /**
   * Carrega do Supabase. Se demorar mais que `timeoutMs`, o site abre com o SEED,
   * mas os dados do banco são aplicados assim que chegarem (rede lenta no celular
   * não pode deixar o conteúdo antigo na tela).
   */
  public async load(timeoutMs = 3000): Promise<void> {
    const timeout = new Promise<void>((resolve) => setTimeout(resolve, timeoutMs));
    const fetch = this.fetchAndApply().catch((e) => console.warn('[content] usando dados locais:', e));
    await Promise.race([fetch, timeout]);
  }

  private async fetchAndApply(): Promise<void> {
    const client = await this.supabase.client();
    if (!client) return;

    const result = await client.from('content').select('id, data');
    if (result.error || !result.data) {
      if (result.error) console.warn('[content] usando dados locais:', result.error.message);
      return;
    }

    const next = structuredClone(SEED);
    const saved = new Set<string>();
    for (const row of result.data as { id: ContentKey; data: unknown }[]) {
      if (row.id in next && row.data) {
        (next as unknown as Record<string, unknown>)[row.id] = row.data;
        saved.add(row.id);
      }
    }
    applyAdditions(next, saved);
    this.content.set(next);
    this.source.set(saved.size ? 'supabase' : 'seed');
    this.missing.set((Object.keys(SEED) as ContentKey[]).filter((k) => !saved.has(k)));
  }

  /** Salva uma seção inteira (upsert). Exige usuário admin pelas políticas RLS. */
  public async save<K extends ContentKey>(key: K, data: IContent[K]): Promise<void> {
    const client = await this.supabase.client();
    if (!client) throw new Error('Supabase não configurado.');

    const { error } = await client
      .from('content')
      .upsert({ id: key, data, updated_at: new Date().toISOString() });
    if (error) throw new Error(friendlyError(error.message));

    this.content.update((c) => ({ ...c, [key]: structuredClone(data) }));
    this.missing.update((list) => list.filter((k) => k !== key));
    this.source.set('supabase');
  }
}

/** Acrescenta ao conteúdo vindo do banco as novidades do código que ainda não estão lá. */
function applyAdditions(c: IContent, saved: Set<string>) {
  if (saved.has('projects')) {
    const repos = new Set(c.projects.map((p) => p.repo.toLowerCase()));
    for (const repo of ADDITIONS.projects) {
      const project = SEED.projects.find((p) => p.repo === repo);
      if (!project || repos.has(repo.toLowerCase())) continue;
      c.projects.splice(Math.min(SEED.projects.indexOf(project), c.projects.length), 0, structuredClone(project));
    }
  }

  if (saved.has('skills')) {
    for (const { group, item } of ADDITIONS.skills) {
      const target = c.skills.find((g) => g.title === group);
      if (!target) c.skills.push({ title: group, items: [structuredClone(item)] });
      else if (!target.items.some((i) => i.alt === item.alt)) target.items.push(structuredClone(item));
    }
  }

  if (saved.has('profile')) {
    for (const word of ADDITIONS.typed) if (!c.profile.typed.includes(word)) c.profile.typed.push(word);
  }
}

/** Traduz as mensagens técnicas mais comuns do Supabase. */
function friendlyError(message: string): string {
  if (/row-level security|permission denied/i.test(message)) return 'Sem permissão. Saia e entre de novo como administrador.';
  if (/jwt expired|invalid jwt/i.test(message)) return 'Sua sessão expirou. Faça login novamente.';
  if (/failed to fetch|network/i.test(message)) return 'Sem conexão com o servidor. Verifique sua internet.';
  return message;
}

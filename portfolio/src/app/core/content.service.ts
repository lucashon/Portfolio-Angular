import { Injectable, computed, inject, signal } from '@angular/core';
import { ContentKey, IContent } from '../modules/portfolio/interface/content.interface';
import { SEED } from './seed';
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

  public profile = computed(() => this.content().profile);
  public skills = computed(() => this.content().skills);
  public experiences = computed(() => this.content().experiences);
  public education = computed(() => this.content().education);
  public projects = computed(() => this.content().projects);

  /** Carrega do Supabase; em caso de erro ou demora, segue com o SEED. */
  public async load(timeoutMs = 3000): Promise<void> {
    const client = await this.supabase.client();
    if (!client) return;

    const query = client.from('content').select('id, data');
    const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs));
    const result = await Promise.race([query, timeout]);

    if (!result || result.error || !result.data) {
      if (result?.error) console.warn('[content] usando dados locais:', result.error.message);
      return;
    }

    const next = structuredClone(SEED);
    for (const row of result.data as { id: ContentKey; data: unknown }[]) {
      if (row.id in next && row.data) (next as unknown as Record<string, unknown>)[row.id] = row.data;
    }
    this.content.set(next);
    this.source.set('supabase');
  }

  /** Salva uma seção inteira (upsert). Exige usuário admin pelas políticas RLS. */
  public async save<K extends ContentKey>(key: K, data: IContent[K]): Promise<void> {
    const client = await this.supabase.client();
    if (!client) throw new Error('Supabase não configurado.');

    const { error } = await client
      .from('content')
      .upsert({ id: key, data, updated_at: new Date().toISOString() });
    if (error) throw new Error(error.message);

    this.content.update((c) => ({ ...c, [key]: structuredClone(data) }));
  }
}

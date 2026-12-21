import { Injectable, computed, signal } from '@angular/core';
import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';

/**
 * Cliente do Supabase carregado sob demanda (import dinâmico), para não pesar
 * no bundle inicial do site público.
 */
@Injectable({ providedIn: 'root' })
export class SupabaseService {
  public readonly configured = !!(environment.supabaseUrl && environment.supabaseAnonKey);

  public session = signal<Session | null>(null);
  public isLoggedIn = computed(() => !!this.session());

  private clientPromise?: Promise<SupabaseClient | null>;

  public client(): Promise<SupabaseClient | null> {
    if (!this.configured) return Promise.resolve(null);

    this.clientPromise ??= import('@supabase/supabase-js').then(({ createClient }) => {
      const client = createClient(environment.supabaseUrl, environment.supabaseAnonKey);
      client.auth.getSession().then(({ data }) => this.session.set(data.session));
      client.auth.onAuthStateChange((_event, session) => this.session.set(session));
      return client;
    });

    return this.clientPromise;
  }

  public async currentSession(): Promise<Session | null> {
    const client = await this.client();
    if (!client) return null;
    const { data } = await client.auth.getSession();
    this.session.set(data.session);
    return data.session;
  }

  /** Entra com e-mail ou com o nome de usuário do admin (resolvido no banco). */
  public async signIn(login: string, password: string) {
    const client = await this.client();
    if (!client) throw new Error('Supabase não configurado (src/environments/environment.ts).');

    let email = login.trim();
    if (!email.includes('@')) {
      const { data } = await client.rpc('login_email', { p_username: email });
      if (!data) throw new Error('Usuário ou senha incorretos.');
      email = data as string;
    }

    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw new Error(this.translate(error.message));
  }

  public async signOut() {
    const client = await this.client();
    await client?.auth.signOut();
    this.session.set(null);
  }

  /** O usuário logado está na tabela `admins`? */
  public async isAdmin(): Promise<boolean> {
    const client = await this.client();
    const session = await this.currentSession();
    if (!client || !session) return false;
    const { data } = await client.from('admins').select('user_id').eq('user_id', session.user.id).maybeSingle();
    return !!data;
  }

  /** Sobe uma imagem/arquivo no bucket público e devolve a URL. */
  public async upload(file: File, folder: string): Promise<string> {
    const client = await this.client();
    if (!client) throw new Error('Supabase não configurado.');
    const ext = file.name.split('.').pop()?.toLowerCase() || 'bin';
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const bucket = client.storage.from(environment.storageBucket);
    const { error } = await bucket.upload(path, file, { cacheControl: '31536000', upsert: false });
    if (error) throw new Error(error.message);
    return bucket.getPublicUrl(path).data.publicUrl;
  }

  private translate(message: string) {
    if (/invalid login credentials/i.test(message)) return 'Usuário ou senha incorretos.';
    if (/email not confirmed/i.test(message)) return 'Confirme o e-mail antes de entrar.';
    return message;
  }
}

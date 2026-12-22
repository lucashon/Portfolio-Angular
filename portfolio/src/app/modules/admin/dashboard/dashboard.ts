import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ContentService } from '../../../core/content.service';
import { SupabaseService } from '../../../core/supabase.service';
import { ToastService } from '../../../core/toast.service';
import { ContentKey } from '../../portfolio/interface/content.interface';
import { ProfileEditor } from '../editors/profile-editor';
import { ProjectsEditor } from '../editors/projects-editor';
import { SkillsEditor } from '../editors/skills-editor';
import { TimelineEditor } from '../editors/timeline-editor';

type Tab = 'profile' | 'projects' | 'experiences' | 'education' | 'skills';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, ProfileEditor, ProjectsEditor, TimelineEditor, SkillsEditor],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private supabase = inject(SupabaseService);
  private router = inject(Router);
  public content = inject(ContentService);
  private toast = inject(ToastService);

  public email = () => this.supabase.session()?.user.email ?? '';

  public tabs: { id: Tab; label: string; icon: string }[] = [
    { id: 'profile', label: 'Perfil', icon: 'person' },
    { id: 'projects', label: 'Projetos', icon: 'folder' },
    { id: 'experiences', label: 'Experiência', icon: 'work' },
    { id: 'education', label: 'Formação', icon: 'school' },
    { id: 'skills', label: 'Conhecimentos', icon: 'code' },
  ];
  public tab = signal<Tab>('projects');
  public publishing = signal(false);

  public count(id: Tab): number | null {
    const data = this.content.content()[id as ContentKey];
    return Array.isArray(data) ? data.length : null;
  }

  /**
   * Primeira configuração: grava no Supabase todas as seções que ainda
   * estão usando os dados locais (seed).
   */
  public async publishAll() {
    const missing = this.content.missing();
    if (!confirm(`Publicar no banco as seções que ainda não estão lá (${missing.length})?`)) return;
    this.publishing.set(true);
    try {
      const c = this.content.content();
      for (const key of missing) await this.content.save(key, c[key]);
      await this.content.load();
      this.toast.success('Tudo publicado', 'O site agora lê o conteúdo do banco.');
    } catch (e) {
      this.toast.error('Erro ao publicar', (e as Error).message);
    } finally {
      this.publishing.set(false);
    }
  }

  public async logout() {
    await this.supabase.signOut();
    await this.router.navigateByUrl('/admin/login');
  }
}

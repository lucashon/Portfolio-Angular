import { Component, computed, inject, signal } from '@angular/core';
import { ContentService } from '../../../../core/content.service';
import { assetUrl, resolveIcon } from '../../../../core/seed';
import { IProject } from '../../interface/project.interface';
import { ProjectDetail } from '../project-detail/project-detail';

const INITIAL = 6;
const VISIBLE_TAGS = 4;

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [ProjectDetail],
  templateUrl: './projects.html',
  styleUrl: './projects.css',
  host: { id: 'projetos' },
})
export class Projects {
  private all = inject(ContentService).projects;

  public filter = signal('Todos');
  public expanded = signal(false);
  public selected = signal<number | null>(null); // índice em `filtered`
  public readonly visibleTags = VISIBLE_TAGS;
  public icon = resolveIcon;
  public asset = assetUrl;

  /** Abas de filtro, com a contagem de cada categoria. */
  public categories = computed(() => {
    const counts = new Map<string, number>();
    for (const p of this.all()) counts.set(p.context, (counts.get(p.context) ?? 0) + 1);
    return [{ name: 'Todos', count: this.all().length }, ...[...counts].map(([name, count]) => ({ name, count }))];
  });

  public filtered = computed(() => {
    const f = this.filter();
    return f === 'Todos' ? this.all() : this.all().filter((p) => p.context === f);
  });

  public visible = computed(() => (this.expanded() ? this.filtered() : this.filtered().slice(0, INITIAL)));
  public hidden = computed(() => this.filtered().length - this.visible().length);

  public selectedProject = computed(() => {
    const i = this.selected();
    return i === null ? null : (this.filtered()[i] ?? null);
  });

  public setFilter(name: string) {
    this.filter.set(name);
    this.expanded.set(false);
  }

  public open(project: IProject) {
    this.selected.set(this.filtered().indexOf(project));
  }

  /** Navega entre projetos dentro do modal, dando a volta no fim da lista. */
  public step(direction: 1 | -1) {
    const total = this.filtered().length;
    this.selected.update((i) => (i === null ? null : (i + direction + total) % total));
  }

  public github(repo: string) {
    return `https://github.com/lucashon/${repo}`;
  }

  /** Luz que acompanha o cursor dentro do card. */
  public spot(event: PointerEvent) {
    const el = event.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--x', `${event.clientX - rect.left}px`);
    el.style.setProperty('--y', `${event.clientY - rect.top}px`);
  }
}

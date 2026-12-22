import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { resolveIcon } from '../../../core/seed';
import { IProject, IProjectSpec } from '../../portfolio/interface/project.interface';
import { EditorBase } from '../shared/editor-base';
import { SaveBar } from '../shared/save-bar';
import { UploadField } from '../shared/upload-field';

@Component({
  selector: 'adm-projects-editor',
  imports: [FormsModule, SaveBar, UploadField],
  templateUrl: './projects-editor.html',
  styleUrl: './projects-editor.css',
})
export class ProjectsEditor extends EditorBase<'projects'> {
  protected readonly key = 'projects';
  public selected = signal(0);
  public icon = resolveIcon;

  constructor() {
    super();
    this.init();
  }

  /** Seleciona o projeto; no celular (lista em cima do formulário) rola até o formulário. */
  public pick(i: number) {
    this.selected.set(i);
    if (window.matchMedia('(max-width: 900px)').matches) {
      setTimeout(() => document.getElementById('adm-project-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
  }

  public get current(): IProject | undefined {
    return this.draft[this.selected()];
  }

  public add() {
    this.draft.unshift({
      title: 'Novo projeto',
      repo: '',
      tech: '',
      context: 'Full stack',
      description: '',
      tags: [],
    });
    this.selected.set(0);
  }

  public remove(i: number) {
    if (!confirm(`Remover o projeto "${this.draft[i].title}"?`)) return;
    this.draft.splice(i, 1);
    this.selected.set(Math.max(0, Math.min(this.selected(), this.draft.length - 1)));
  }

  public reorder(i: number, direction: -1 | 1) {
    this.move(this.draft, i, direction);
    if (this.selected() === i) this.selected.set(i + direction);
    else if (this.selected() === i + direction) this.selected.set(i);
  }

  /** Categorias já usadas, para sugerir no campo. */
  public get categories(): string[] {
    return [...new Set(this.draft.map((p) => p.context).filter(Boolean))];
  }

  // ---- conversões texto ⇄ listas (aplicadas ao sair do campo) ----

  public tagsText(p: IProject) {
    return p.tags.join(', ');
  }
  public setTags(p: IProject, value: string) {
    p.tags = value.split(',').map((s) => s.trim()).filter(Boolean);
  }

  public linesText(list?: string[]) {
    return (list ?? []).join('\n');
  }
  public setHighlights(p: IProject, value: string) {
    const lines = value.split('\n').map((s) => s.trim()).filter(Boolean);
    if (lines.length) p.highlights = lines;
    else delete p.highlights;
  }

  public specsText(p: IProject) {
    return (p.specs ?? []).map((s) => `${s.label}: ${s.value}`).join('\n');
  }
  public setSpecs(p: IProject, value: string) {
    const specs: IProjectSpec[] = value
      .split('\n')
      .map((line) => {
        const at = line.indexOf(':');
        return at < 0 ? null : { label: line.slice(0, at).trim(), value: line.slice(at + 1).trim() };
      })
      .filter((s): s is IProjectSpec => !!s && !!s.label && !!s.value);
    if (specs.length) p.specs = specs;
    else delete p.specs;
  }

  /** Campos opcionais vazios saem do objeto, para o JSON ficar limpo. */
  public setOptional(p: IProject, field: 'cover' | 'demo' | 'figma' | 'year' | 'status', value: string) {
    if (value.trim()) p[field] = value.trim();
    else delete p[field];
  }
}

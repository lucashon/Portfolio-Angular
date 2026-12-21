import { Component, inject } from '@angular/core';
import { ContentService } from '../../../../core/content.service';
import { resolveIcon } from '../../../../core/seed';

@Component({
  selector: 'app-knowledge',
  standalone: true,
  templateUrl: './knowledge.html',
  styleUrl: './knowledge.css',
  host: { id: 'stack' },
})
export class Knowledge {
  public groups = inject(ContentService).skills;
  public icon = resolveIcon;
}

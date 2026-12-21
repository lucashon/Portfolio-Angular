import { Component, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ContentService } from '../../../../core/content.service';

@Component({
  selector: 'app-experiences',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './experiences.html',
  styleUrl: './experiences.css',
  host: { id: 'trajetoria' },
})
export class Experiences {
  private content = inject(ContentService);
  public arrayExperiences = this.content.experiences;
  public arrayEducation = this.content.education;
}

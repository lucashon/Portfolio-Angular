import { Component, inject } from '@angular/core';
import { Navbar } from '../../components/navbar/navbar';
import { Header } from '../../components/header/header';
import { Knowledge } from '../../components/knowledge/knowledge';
import { Experiences } from '../../components/experiences/experiences';
import { Projects } from '../../components/projects/projects';
import { ContentService } from '../../../../core/content.service';

@Component({
  selector: 'app-home',
  imports: [Navbar, Header, Knowledge, Experiences, Projects],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  public year = new Date().getFullYear();
  public profile = inject(ContentService).profile;

  public email = () => this.profile().contacts.find((c) => c.href.startsWith('mailto:'));
}

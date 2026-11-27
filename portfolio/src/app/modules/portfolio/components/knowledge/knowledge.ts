import { Component, signal } from '@angular/core';

// interface
import { IKnowledge } from '../../interface/knowledge.interface';
import { Carousel } from '../../directives/carousel';

const devicon = (path: string) => `https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/${path}`;

@Component({
  selector: 'app-knowledge',
  standalone: true,
  imports: [Carousel],
  templateUrl: './knowledge.html',
  styleUrl: './knowledge.css',
})
export class Knowledge {
  public arrayKnowledge = signal<IKnowledge[]>([
    { src: devicon('angular/angular-original.svg'), alt: 'Angular' },
    { src: devicon('react/react-original.svg'), alt: 'React' },
    { src: devicon('typescript/typescript-original.svg'), alt: 'TypeScript' },
    { src: devicon('javascript/javascript-original.svg'), alt: 'JavaScript' },
    { src: 'assets/icons/nodejs.svg', alt: 'Node.js' },
    { src: devicon('nestjs/nestjs-original.svg'), alt: 'NestJS' },
    { src: devicon('csharp/csharp-original.svg'), alt: 'C# / .NET' },
    { src: devicon('java/java-original.svg'), alt: 'Java' },
    { src: devicon('oracle/oracle-original.svg'), alt: 'Oracle' },
    { src: devicon('mysql/mysql-original.svg'), alt: 'MySQL' },
    { src: devicon('postgresql/postgresql-original.svg'), alt: 'PostgreSQL' },
    { src: devicon('docker/docker-original.svg'), alt: 'Docker' },
    { src: devicon('tailwindcss/tailwindcss-original.svg'), alt: 'Tailwind' },
    { src: devicon('sass/sass-original.svg'), alt: 'Sass' },
    { src: devicon('git/git-original.svg'), alt: 'Git' },
    { src: devicon('linux/linux-original.svg'), alt: 'Linux' },
  ]);
}

import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  // foto do GitHub; se falhar, volta para a imagem local
  public avatar = signal('https://github.com/lucashon.png?size=600');

  public contacts = [
    {
      label: 'WhatsApp',
      value: '(82) 98834-3201',
      href: 'https://wa.me/5582988343201',
      icon: 'assets/icons/whatsapp.svg',
    },
    {
      label: 'E-mail',
      value: 'lucas.honorio2916@gmail.com',
      href: 'mailto:lucas.honorio2916@gmail.com',
      icon: 'assets/icons/mail.svg',
    },
    {
      label: 'Instagram',
      value: '@llucashon',
      href: 'https://instagram.com/llucashon',
      icon: 'assets/icons/instagram.svg',
    },
    {
      label: 'GitHub',
      value: 'github.com/lucashon',
      href: 'https://github.com/lucashon',
      icon: 'assets/icons/github.svg',
    },
  ];

  public onAvatarError() {
    this.avatar.set('assets/perfil.png');
  }
}

import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SupabaseService } from '../../../core/supabase.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private supabase = inject(SupabaseService);
  private router = inject(Router);

  public configured = this.supabase.configured;
  public email = '';
  public password = '';
  public loading = signal(false);
  public error = signal('');

  public async submit() {
    this.loading.set(true);
    this.error.set('');
    try {
      await this.supabase.signIn(this.email.trim(), this.password);
      if (!(await this.supabase.isAdmin())) {
        await this.supabase.signOut();
        throw new Error('Este usuário não tem permissão de administrador.');
      }
      await this.router.navigateByUrl('/admin');
    } catch (e) {
      this.error.set((e as Error).message);
    } finally {
      this.loading.set(false);
    }
  }
}

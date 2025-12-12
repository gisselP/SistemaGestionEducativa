import { Component, OnInit, signal, inject, computed, HostListener } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.css'
})
export class LayoutComponent {
  private authService = inject(AuthService);

  sidebarCollapsed = signal(false);
  currentUser = this.authService.currentUser;
  userRole = computed(() => this.currentUser()?.role || '');
  userName = computed(() => {
    const user = this.currentUser();
    return user ? `${user.nombre} ${user.apellido}` : '';
  });

  ngOnInit(): void {
    this.checkScreenSize();
  }

  @HostListener('window:resize')
  onResize(): void {
    this.checkScreenSize();
  }

  private checkScreenSize(): void {
    const width = window.innerWidth;
    if (width >= 992) {
      this.sidebarCollapsed.set(false);
    } else {
      this.sidebarCollapsed.set(true);
    }
  }

  toggleSidebar(): void {
    this.sidebarCollapsed.update(v => !v);
  }

  logout(): void {
    this.authService.logout();
  }

  isAdmin(): boolean {
    return this.userRole() === 'admin';
  }

  isProfesor(): boolean {
    return this.userRole() === 'profesor';
  }
}
/**
 * Theme service
 * Manages dark/light mode and theme preferences
 */
import { Injectable, signal, effect, Renderer2, RendererFactory2 } from '@angular/core';
import { StorageService } from './storage.service';

export type ThemeMode = 'dark' | 'light';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private renderer: Renderer2;
  private readonly mode = signal<ThemeMode>('light');

  readonly themeMode = this.mode.asReadonly();
  readonly isDark = () => this.mode() === 'dark';

  constructor(
    private storage: StorageService,
    rendererFactory: RendererFactory2,
  ) {
    this.renderer = rendererFactory.createRenderer(null, null);
    this.initTheme();
  }

  /** Toggle between dark and light mode */
  toggleTheme(): void {
    const newMode = this.mode() === 'dark' ? 'light' : 'dark';
    this.setTheme(newMode);
  }

  /** Set a specific theme */
  setTheme(mode: ThemeMode): void {
    this.mode.set(mode);
    this.storage.saveThemeMode(mode);
    this.applyTheme(mode);
  }

  /** Initialize theme from storage or system preference */
  private initTheme(): void {
    const saved = this.storage.getThemeMode();
    if (saved) {
      this.mode.set(saved);
      this.applyTheme(saved);
    } else if (typeof window !== 'undefined') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const initial = prefersDark ? 'dark' : 'light';
      this.mode.set(initial);
      this.applyTheme(initial);
    }
  }

  /** Apply theme class to document */
  private applyTheme(mode: ThemeMode): void {
    if (typeof document !== 'undefined') {
      const body = document.body;
      if (mode === 'dark') {
        body.classList.add('dark-theme');
        body.classList.remove('light-theme');
      } else {
        body.classList.add('light-theme');
        body.classList.remove('dark-theme');
      }
    }
  }
}

/**
 * Local storage service for auto-save and draft persistence
 */
import { Injectable, signal } from '@angular/core';
import { Resume } from '../models/resume.model';

const STORAGE_KEYS = {
  RESUME_DRAFT: 'arb_resume_draft',
  RESUMES: 'arb_resumes',
  AUTH_TOKEN: 'arb_auth_token',
  REFRESH_TOKEN: 'arb_refresh_token',
  USER: 'arb_user',
  THEME_MODE: 'arb_theme_mode',
} as const;

@Injectable({ providedIn: 'root' })
export class StorageService {
  /** Save resume draft for auto-save */
  saveDraft(resume: Resume): void {
    this.setItem(STORAGE_KEYS.RESUME_DRAFT + '_' + resume.id, resume);
  }

  /** Retrieve saved draft */
  getDraft(resumeId: string): Resume | null {
    return this.getItem<Resume>(STORAGE_KEYS.RESUME_DRAFT + '_' + resumeId);
  }

  /** Remove a draft */
  removeDraft(resumeId: string): void {
    this.removeItem(STORAGE_KEYS.RESUME_DRAFT + '_' + resumeId);
  }

  /** Save all user resumes */
  saveResumes(resumes: Resume[]): void {
    this.setItem(STORAGE_KEYS.RESUMES, resumes);
  }

  /** Get all saved resumes */
  getResumes(): Resume[] {
    return this.getItem<Resume[]>(STORAGE_KEYS.RESUMES) ?? [];
  }

  /** Save auth tokens */
  saveTokens(token: string, refreshToken: string): void {
    this.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
    this.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
  }

  getToken(): string | null {
    return this.getItem<string>(STORAGE_KEYS.AUTH_TOKEN);
  }

  getRefreshToken(): string | null {
    return this.getItem<string>(STORAGE_KEYS.REFRESH_TOKEN);
  }

  clearTokens(): void {
    this.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    this.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
  }

  /** Save/get user data */
  saveUser(user: unknown): void {
    this.setItem(STORAGE_KEYS.USER, user);
  }

  getUser<T>(): T | null {
    return this.getItem<T>(STORAGE_KEYS.USER);
  }

  /** Theme mode */
  saveThemeMode(mode: 'dark' | 'light'): void {
    this.setItem(STORAGE_KEYS.THEME_MODE, mode);
  }

  getThemeMode(): 'dark' | 'light' {
    return this.getItem<'dark' | 'light'>(STORAGE_KEYS.THEME_MODE) ?? 'light';
  }

  /** Generic storage helpers */
  private setItem(key: string, value: unknown): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(key, JSON.stringify(value));
      }
    } catch (e) {
      console.warn('Storage write failed:', e);
    }
  }

  private getItem<T>(key: string): T | null {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = localStorage.getItem(key);
        return raw ? (JSON.parse(raw) as T) : null;
      }
    } catch (e) {
      console.warn('Storage read failed:', e);
    }
    return null;
  }

  private removeItem(key: string): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.removeItem(key);
      }
    } catch {
      // silent fail
    }
  }

  /** Clear all app data */
  clearAll(): void {
    Object.values(STORAGE_KEYS).forEach((key) => this.removeItem(key));
  }
}

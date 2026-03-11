/**
 * Resume service
 * Manages CRUD operations for resumes with local storage fallback
 */
import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, delay, tap } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';
import {
  Resume,
  ResumeTemplate,
  ResumeTheme,
  ResumeSection,
  createBlankResume,
} from '../models/resume.model';
import { StorageService } from './storage.service';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ResumeService {
  /** All user resumes */
  private readonly resumeList = signal<Resume[]>([]);

  /** Currently active resume being edited */
  private readonly activeResume = signal<Resume | null>(null);

  /** Auto-save timer reference */
  private autoSaveTimer: ReturnType<typeof setTimeout> | null = null;

  /** Public signals */
  readonly resumes = this.resumeList.asReadonly();
  readonly currentResume = this.activeResume.asReadonly();
  readonly resumeCount = computed(() => this.resumeList().length);

  constructor(
    private http: HttpClient,
    private storage: StorageService,
    private auth: AuthService,
  ) {
    this.loadResumes();
  }

  /** Load all resumes for the current user */
  loadResumes(): void {
    const saved = this.storage.getResumes();
    this.resumeList.set(saved);
  }

  /** Create a new blank resume */
  createResume(title?: string): Resume {
    const userId = this.auth.user()?.id ?? 'local-user';
    const resume = createBlankResume(userId);
    resume.id = uuidv4();
    resume.title = title ?? 'Untitled Resume';

    const list = [...this.resumeList(), resume];
    this.resumeList.set(list);
    this.storage.saveResumes(list);
    this.setActiveResume(resume);
    return resume;
  }

  /** Set the currently active resume for editing */
  setActiveResume(resume: Resume): void {
    this.activeResume.set({ ...resume });
  }

  /** Load a resume by ID */
  loadResumeById(id: string): Resume | null {
    // Check for draft first
    const draft = this.storage.getDraft(id);
    if (draft) {
      this.activeResume.set(draft);
      return draft;
    }

    const resume = this.resumeList().find((r) => r.id === id) ?? null;
    if (resume) {
      this.activeResume.set({ ...resume });
    }
    return resume;
  }

  /** Update the active resume (triggers auto-save) */
  updateResume(updates: Partial<Resume>): void {
    const current = this.activeResume();
    if (!current) return;

    const updated: Resume = {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString(),
      version: current.version + 1,
    };

    this.activeResume.set(updated);
    this.scheduleAutoSave(updated);
  }

  /** Save resume to persistent storage */
  saveResume(resume?: Resume): void {
    const toSave = resume ?? this.activeResume();
    if (!toSave) return;

    const list = this.resumeList();
    const idx = list.findIndex((r) => r.id === toSave.id);

    const updated = idx >= 0 ? list.map((r, i) => (i === idx ? toSave : r)) : [...list, toSave];

    this.resumeList.set(updated);
    this.storage.saveResumes(updated);
    this.storage.removeDraft(toSave.id);
  }

  /** Duplicate an existing resume */
  duplicateResume(resumeId: string): Resume | null {
    const original = this.resumeList().find((r) => r.id === resumeId);
    if (!original) return null;

    const duplicate: Resume = {
      ...structuredClone(original),
      id: uuidv4(),
      title: `${original.title} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: 1,
      downloads: 0,
    };

    const list = [...this.resumeList(), duplicate];
    this.resumeList.set(list);
    this.storage.saveResumes(list);
    return duplicate;
  }

  /** Delete a resume */
  deleteResume(resumeId: string): void {
    const list = this.resumeList().filter((r) => r.id !== resumeId);
    this.resumeList.set(list);
    this.storage.saveResumes(list);
    this.storage.removeDraft(resumeId);

    if (this.activeResume()?.id === resumeId) {
      this.activeResume.set(null);
    }
  }

  /** Change the active template */
  setTemplate(template: ResumeTemplate): void {
    this.updateResume({ template });
  }

  /** Update theme settings */
  updateTheme(theme: Partial<ResumeTheme>): void {
    const current = this.activeResume();
    if (!current) return;
    this.updateResume({ theme: { ...current.theme, ...theme } });
  }

  /** Update section ordering */
  updateSections(sections: ResumeSection[]): void {
    this.updateResume({ sections });
  }

  /** Track download count */
  incrementDownloads(resumeId: string): void {
    const list = this.resumeList().map((r) =>
      r.id === resumeId ? { ...r, downloads: r.downloads + 1 } : r,
    );
    this.resumeList.set(list);
    this.storage.saveResumes(list);
  }

  /** Auto-save debounced to avoid excessive writes */
  private scheduleAutoSave(resume: Resume): void {
    if (this.autoSaveTimer) {
      clearTimeout(this.autoSaveTimer);
    }

    this.autoSaveTimer = setTimeout(() => {
      this.storage.saveDraft(resume);
    }, 1500);
  }
}

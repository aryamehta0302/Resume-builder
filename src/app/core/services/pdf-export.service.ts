/**
 * PDF Export service
 * Handles generating PDF files from resume preview
 */
import { Injectable, signal } from '@angular/core';
import { Resume } from '../models/resume.model';

@Injectable({ providedIn: 'root' })
export class PdfExportService {
  private readonly exporting = signal(false);
  readonly isExporting = this.exporting.asReadonly();

  /** Export resume preview element to PDF */
  async exportToPdf(elementId: string, filename: string): Promise<void> {
    this.exporting.set(true);

    try {
      // Dynamic import to avoid SSR issues
      const html2pdf = (await import('html2pdf.js')).default;

      const element = document.getElementById(elementId);
      if (!element) {
        throw new Error('Resume preview element not found');
      }

      const options = {
        margin: 0,
        filename: `${filename}.pdf`,
        image: { type: 'jpeg' as const, quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          letterRendering: true,
        },
        jsPDF: {
          unit: 'mm',
          format: 'a4',
          orientation: 'portrait' as const,
        },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
      };

      await html2pdf().set(options).from(element).save();
    } catch (error) {
      console.error('PDF export failed:', error);
      throw error;
    } finally {
      this.exporting.set(false);
    }
  }

  /** Open print dialog */
  printResume(elementId: string): void {
    const element = document.getElementById(elementId);
    if (!element) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Resume</title>
          <style>
            @page { margin: 0; size: A4; }
            body { margin: 0; padding: 20mm; font-family: 'Inter', sans-serif; }
            * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          </style>
        </head>
        <body>${element.innerHTML}</body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 500);
  }
}

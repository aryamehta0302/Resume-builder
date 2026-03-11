import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-ai-button',
  standalone: true,
  imports: [MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatTooltipModule],
  templateUrl: './ai-button.html',
  styleUrl: './ai-button.scss',
})
export class AiButtonComponent {
  readonly label = input('Improve with AI');
  readonly loading = input(false);
  readonly disabled = input(false);
  readonly tooltip = input('Use AI to enhance this content');

  readonly clicked = output<void>();

  onClick(): void {
    if (!this.loading() && !this.disabled()) {
      this.clicked.emit();
    }
  }
}

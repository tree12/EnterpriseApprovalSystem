import { ChangeDetectionStrategy, Component, ElementRef, ViewChild, inject, input, output, signal } from '@angular/core';
import { DatePipe } from '@angular/common';

import { Attachment } from '@core/models/approval-request.models';
import { NotificationService } from '@core/notification/notification.service';

// List of attachments with an optional upload button.
// Client-side validation (≤10MB, PDF/JPG/PNG) mirrors the server's limits.

const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

@Component({
  selector: 'app-attachment-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe],
  templateUrl: './attachment-list.component.html'
})
export class AttachmentListComponent {
  readonly attachments = input.required<Attachment[]>();
  readonly allowUpload = input<boolean>(false);

  readonly fileSelected = output<File>();

  protected readonly isUploading = signal(false);
  protected readonly acceptAttribute = ACCEPTED_TYPES.join(',');

  private readonly notify = inject(NotificationService);

  @ViewChild('fileInput') private fileInput?: ElementRef<HTMLInputElement>;

  /** Parent calls this after the upload completes/fails to reset the spinner. */
  reset(): void {
    this.isUploading.set(false);
    if (this.fileInput) this.fileInput.nativeElement.value = '';
  }

  protected onFileChosen(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      this.notify.error('Unsupported file type — only PDF / JPG / PNG are allowed');
      this.reset();
      return;
    }
    if (file.size > MAX_BYTES) {
      this.notify.error('File exceeds the 10MB limit');
      this.reset();
      return;
    }

    this.isUploading.set(true);
    this.fileSelected.emit(file);
  }

  protected formatSize(bytes: number): string {
    if (bytes < 1024)         return `${bytes} B`;
    if (bytes < 1024 * 1024)  return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
}

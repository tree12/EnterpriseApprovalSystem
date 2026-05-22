import { ChangeDetectionStrategy, Component, ElementRef, ViewChild, inject, input, output, signal } from '@angular/core';
import { DatePipe } from '@angular/common';

import { Attachment } from '@core/models/approval-request.models';
import { NotificationService } from '@core/notification/notification.service';
import { FileSizePipe } from '@shared/pipes/file-size.pipe';

// ---------------------------------------------------------------------------
// <app-attachment-list> — read-only table of attachments with an optional
// upload button (parent decides whether uploading is allowed for the current
// state and emits success via (uploaded) so the parent can refresh).
//
// We validate file size on the client (≤10MB) to match RequestSizeLimit on
// the server controller. The server is still authoritative.
// ---------------------------------------------------------------------------

const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

@Component({
  selector: 'app-attachment-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, FileSizePipe],
  template: `
    <div class="space-y-3">
      @if (attachments().length === 0) {
        <p class="text-sm text-slate-500">No attachments yet</p>
      } @else {
        <ul class="divide-y divide-slate-200 border border-slate-200 rounded-md">
          @for (att of attachments(); track att.id) {
            <li class="flex items-center justify-between px-4 py-3 text-sm">
              <div class="min-w-0">
                <div class="font-medium text-slate-800 truncate">📎 {{ att.fileName }}</div>
                <div class="text-xs text-slate-500">
                  {{ att.contentType }} · {{ att.sizeBytes | fileSize }} · uploaded {{ att.uploadedAtUtc | date:'medium' }}
                </div>
              </div>
            </li>
          }
        </ul>
      }

      @if (allowUpload()) {
        <input
          #fileInput
          type="file"
          class="hidden"
          [accept]="acceptAttribute"
          (change)="onFileChosen($event)"
        />
        <button
          type="button"
          class="btn-secondary"
          [disabled]="isUploading()"
          (click)="fileInput.click()"
        >
          @if (isUploading()) { Uploading… } @else { 📎 Attach file (PDF / JPG / PNG, ≤10MB) }
        </button>
      }
    </div>
  `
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
}

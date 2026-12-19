import { I18nService } from '../../../core/i18n/i18n.service';
import { ChangeDetectionStrategy, Component, computed, input, signal, inject } from '@angular/core';
import { illustrationFor } from '../models/job-illustrations';

@Component({
  selector: 'app-job-illustration',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `@if (!broken()) {
    <img [src]="source()" [alt]="label()" width="160" height="160" loading="lazy" decoding="async" (error)="imageFailed()" />
  } @else { <span role="img" [attr.aria-label]="i18n.message('Illustration nicht verfügbar')" class="placeholder">◇</span> }`,
  styles: `:host { display: block; } img, .placeholder { display: block; width: 100%; height: 100%; aspect-ratio: 1; object-fit: contain; border-radius: .6rem; background: #fff5e9; } .placeholder { display: grid; place-items: center; color: #64748b; min-height: 3rem; }`
})
export class JobIllustration {
 readonly i18n=inject(I18nService);
  readonly illustrationKey = input<string | null>();
  private readonly metadata = computed(() => illustrationFor(this.illustrationKey()));
  private readonly failed = signal<string | null>(null);
  private readonly failedFallback = signal<string | null>(null);
  readonly broken = computed(() => this.failedFallback() === this.metadata().file);
  readonly source = computed(() => '/images/jobs/' + (this.failed() === this.metadata().file ? 'general.webp' : this.metadata().file));
  readonly label = computed(() => this.i18n.message(this.failed() === this.metadata().file ? 'Allgemeines Wäschemotiv' : this.metadata().label));
  imageFailed(): void {
    if (this.source().endsWith('/general.webp')) this.failedFallback.set(this.metadata().file);
    else this.failed.set(this.metadata().file);
  }
}

import { I18nService } from '../../../core/i18n/i18n.service';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { JobIllustration } from './job-illustration';
import { JOB_ILLUSTRATIONS, illustrationFor } from '../models/job-illustrations';
describe('JobIllustration', () => {
 afterEach(()=>TestBed.resetTestingModule());
 it.each(Object.keys(JOB_ILLUSTRATIONS))('should resolve the fixed local image for %s', key => {expect(illustrationFor(key).file).toMatch(/^(?:[a-z0-9-]+\.webp|new-motifs\/[a-z0-9-]+\.png)$/);});
 it.each([null,undefined,'unknown','__proto__','https://untrusted.example/x.png'])('should use the neutral image for %s', key => {expect(illustrationFor(key).file).toBe('general.webp');});
 it('updates fixed illustration alt text across languages without changing its image source',()=>{TestBed.configureTestingModule({imports:[JobIllustration]});const fixture=TestBed.createComponent(JobIllustration);fixture.componentRef.setInput('illustrationKey','SHIRT');fixture.detectChanges();const service=TestBed.inject(I18nService);const source=fixture.nativeElement.querySelector('img').getAttribute('src');service.setLanguage('fr');fixture.detectChanges();expect(fixture.nativeElement.querySelector('img').alt).toBe('Chemise');expect(fixture.nativeElement.querySelector('img').getAttribute('src')).toBe(source);service.setLanguage('en');fixture.detectChanges();expect(fixture.nativeElement.querySelector('img').alt).toBe('Shirt');service.setLanguage('de');});
 it('should render descriptive alt text, fall back on error and recover for a new key', () => {
  TestBed.configureTestingModule({imports:[JobIllustration]});const fixture=TestBed.createComponent(JobIllustration);
  fixture.componentRef.setInput('illustrationKey','SHIRT');fixture.detectChanges();
  let img: HTMLImageElement=fixture.nativeElement.querySelector('img');expect(img.alt).toBe('Hemd');img.dispatchEvent(new Event('error'));fixture.detectChanges();
  img=fixture.nativeElement.querySelector('img');expect(img.getAttribute('src')).toBe('/images/jobs/general.webp');img.dispatchEvent(new Event('error'));fixture.detectChanges();expect(fixture.nativeElement.querySelector('img')).toBeNull();
  fixture.componentRef.setInput('illustrationKey','TROUSERS');fixture.detectChanges();expect(fixture.nativeElement.querySelector('img').alt).toBe('Hose');
 });
});

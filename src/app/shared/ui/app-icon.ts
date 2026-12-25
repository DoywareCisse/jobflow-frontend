import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
const PATHS = {
 calendar:'M5 5h14v16H5V5Zm3-3v6m8-6v6M5 10h14M8 14h2m4 0h2m-8 3h2',
 search:'M21 21l-5-5m2-6a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
 finance:'M3 4h18v16H3V4Zm4 4h10M7 12h4m-4 4h4m6-4v4m-2-2h4',
 refresh:'M20 7v5h-5M4 17v-5h5M6 7a7 7 0 0 1 12-1l2 3M4 15l2 3a7 7 0 0 0 12-1',
 undo:'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v3',
 refund:'M20 8H4v12h16V8ZM7 4 3 8l4 4M3 8h11M15 14h2',
 menu:'M4 6h16M4 12h16M4 18h16',
 close:'m6 6 12 12M6 18 18 6',
 login:'M14 4h6v16h-6M3 12h12m-4-4 4 4-4 4',
 logout:'M10 4H4v16h6m3-12 4 4-4 4M9 12h12',
 lock:'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5V10Zm7 4v3',
 shield:'m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Zm-4 9 3 3 5-6',
 manager:'M4 20v-2a5 5 0 0 1 5-5h2M13 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm5 6v2m0 6v2m-5-5h2m6 0h2m-8.5-3.5 1.4 1.4m4.2 4.2 1.4 1.4m0-7-1.4 1.4m-4.2 4.2-1.4 1.4M21 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 person:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a8 8 0 0 1 16 0v2',
 overview:'M3 3h7v7H3V3Zm11 0h7v7h-7V3ZM3 14h7v7H3v-7Zm11 0h7v7h-7v-7Z',
 intake:'M5 4h14v17H5V4Zm4 0V2h6v2m-3 5v8m-4-4h8',
 orders:'M5 4h14v17H5V4Zm4 0V2h6v2M9 9h6M9 13h6M9 17h4',
 invoice:'M5 3h14v18l-3-2-4 2-4-2-3 2V3Zm4 4h6m-6 4h6m-6 4h4',
 services:'m8 3-5 4 3 4 2-1v11h8V10l2 1 3-4-5-4a4 4 0 0 1-8 0Z',
 people:'M15 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM3 21v-2a7 7 0 0 1 14 0v2m1-18a4 4 0 0 1 0 8m1 3a6 6 0 0 1 3 5v2',
 accounts:'M3 5h18v15H3V5Zm9 4h6m-6 4h6m-6 4h4M9 11a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm-4 6v-1a2 2 0 0 1 4 0v1',
 archive:'M3 3h18v5H3V3Zm2 5v13h14V8M9 12h6',
} as const;
export type IconName = keyof typeof PATHS;
@Component({selector:'app-icon',changeDetection:ChangeDetectionStrategy.OnPush,
 template:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path [attr.d]="path()"/></svg>',
 styles:':host{display:inline-flex;width:1.25rem;height:1.25rem;flex:0 0 auto;vertical-align:middle}svg{display:block;width:100%;height:100%}'})
export class AppIcon {
 readonly name=input.required<IconName>();
 readonly path=computed(()=>PATHS[this.name()]);
}

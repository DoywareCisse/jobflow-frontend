import { I18nService } from '../../core/i18n/i18n.service';
import { LanguagePicker } from '../../core/i18n/language-picker';
import { ChangeDetectionStrategy,Component,inject } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({selector:'app-kiosk',imports:[RouterLink,LanguagePicker],changeDetection:ChangeDetectionStrategy.OnPush,template:`<main class="rest"><app-language-picker class="kiosk-languages"/><h1 class="sr-only">{{i18n.text('kiosk.title')}}</h1><a class="wake-screen" routerLink="/login" [attr.aria-label]="i18n.text('kiosk.wake')"><img class="site-logo" src="/images/brand/ma-foote-ci-complet.jpeg" alt="Ma Foote Ci" width="1254" height="1254"/><span>{{i18n.text('kiosk.touch')}}</span></a></main>`,styles:[`:host{display:block}.kiosk-languages{position:absolute;right:1rem;top:1rem;z-index:2}.rest{margin:0;background:#f8fafc}.wake-screen{display:flex;min-height:100dvh;box-sizing:border-box;padding:2rem;flex-direction:column;align-items:center;justify-content:center;gap:1.5rem;color:#062e50;text-decoration:none}.wake-screen span{font-size:.95rem;text-align:center;color:#64748b}.wake-screen:focus-visible{outline:3px solid #0f766e;outline-offset:-6px}.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}`]})
export class Kiosk {
 readonly i18n=inject(I18nService);}

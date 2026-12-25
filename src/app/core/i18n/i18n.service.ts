import type { ExpenseTranslationKey } from './expense-translations';
import type { RecurringTranslationKey } from './recurring-translations';
import { DOCUMENT } from '@angular/common';
import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { DE, TranslationKey } from './de';
import { FR } from './fr';
import { EN } from './en';
import { WO } from './wo';
export type Language = 'fr'|'en'|'de'|'wo';
export const LANGUAGE_STORAGE_KEY='jobflow.language';
export const LANGUAGES: ReadonlyArray<{code:Language;label:string}>=[{code:'fr',label:'Français'},{code:'en',label:'English'},{code:'de',label:'Deutsch'},{code:'wo',label:'Wolof'}];
const validLanguage=(value:unknown):value is Language=>LANGUAGES.some(language=>language.code===value);
type Parameters=Record<string,string|number>;
const interpolate=(source:string,parameters:Parameters):string=>source.replace(/\{(\w+)\}/g,(placeholder,name:string)=>parameters[name]===undefined?placeholder:String(parameters[name]));
@Injectable({providedIn:'root'})
export class I18nService {
 private readonly recurring=signal<typeof import('./recurring-translations')|null>(null);
 private recurringLoading:Promise<void>|null=null;
 loadRecurring():Promise<void>{return this.recurringLoading??=import('./recurring-translations').then(value=>{this.recurring.set(value);}).catch(error=>{this.recurringLoading=null;throw error;});}
 private readonly document=inject(DOCUMENT);
 private readonly documents=signal<{DE:Record<string,string>;FR:Record<string,string>;EN:Record<string,string>}|null>(null);
 private documentsLoading:Promise<void>|null=null;
 loadDocuments():Promise<void>{return this.documentsLoading??=import('./document-catalogs').then(catalogs=>{this.documents.set(catalogs);}).catch(error=>{this.documentsLoading=null;throw error;});}
 private readonly expenses=signal<typeof import('./expense-translations')|null>(null);
 private expensesLoading:Promise<void>|null=null;
 loadExpenses():Promise<void>{return this.expensesLoading??=import('./expense-translations').then(value=>{this.expenses.set(value);}).catch(error=>{this.expensesLoading=null;throw error;});}
 private readonly current=signal<Language>(this.savedLanguage());
 readonly language=this.current.asReadonly();
 readonly wolofPending=computed(()=>this.language()==='wo');
 readonly renderedLanguage=computed(()=>this.wolofPending()?'fr':this.language());
 readonly locale=computed(()=>this.language()==='de'?'de-DE':this.language()==='en'?'en-GB':'fr-SN');
 constructor(){effect(()=>{this.document.documentElement.lang=this.renderedLanguage();});}
 private savedLanguage():Language {try{const stored=this.document.defaultView?.localStorage.getItem(LANGUAGE_STORAGE_KEY);return validLanguage(stored)?stored:'fr';}catch{return 'fr';}}
 setLanguage(value:unknown):void {if(!validLanguage(value))return;this.current.set(value);try{this.document.defaultView?.localStorage.setItem(LANGUAGE_STORAGE_KEY,value);}catch{/* Language switching still works without storage. */}}
 text(key:TranslationKey|ExpenseTranslationKey|RecurringTranslationKey,parameters:Parameters={}):string {
  const language=this.language();
  if(key.startsWith('recurring.')){const entries=this.recurring();const group=language==='de'?entries?.RECURRING_DE:language==='en'?entries?.RECURRING_EN:entries?.RECURRING_FR;return interpolate(group?.[key as RecurringTranslationKey]??'',parameters);}
  if(key.startsWith('expense.')){const entries=this.expenses();const group=language==='de'?entries?.EXPENSE_DE:language==='en'?entries?.EXPENSE_EN:entries?.EXPENSE_FR;return interpolate(group?.[key as ExpenseTranslationKey]??'',parameters);}
  const baseKey=key as TranslationKey;const source=language==='de'?DE[baseKey]:language==='en'?EN[baseKey]:language==='wo'?(WO[baseKey]??FR[baseKey]):FR[baseKey];
  return interpolate(source,parameters);
 }
 // Local canonical UI messages only: never translate names, catalogue contents or API values.
 message(source:string|null|undefined,parameters:Parameters={}):string {
  if(!source)return '';
  const documents=this.documents();
  if(documents){const key=Object.keys(documents.DE).find(key=>documents.DE[key]===source);if(key){const text=(this.language()==='de'?documents.DE:this.language()==='en'?documents.EN:documents.FR)[key];return interpolate(text,parameters);}}
  const key=(Object.keys(DE) as TranslationKey[]).find(key=>DE[key]===source);
  if(key)return this.text(key,parameters);
  const welcome=/^Willkommen, (.*)!$/.exec(source);
  return welcome?this.text('auth.welcome',{name:welcome[1]}):interpolate(source,parameters);
 }
 // Capture a stable presentation for one explicit PDF/device operation.
 translator():(source:string,parameters?:Parameters)=>string {
  const documents=this.documents(), language=this.language();
  const source={...DE,...documents?.DE};
  const target=language==='de'?source:language==='en'?{...EN,...documents?.EN}:{...FR,...documents?.FR,...(language==='wo'?WO:{})};
  const messages=new Map(Object.keys(source).map(key=>[source[key as keyof typeof source],target[key as keyof typeof target]]));
  return (text,parameters={})=>interpolate(messages.get(text)??text,parameters);
 }
 role(role:string):string {const key=('role.'+role) as TranslationKey;return Object.hasOwn(DE,key)?this.text(key):role;}
 decimalSeparator():string{return new Intl.NumberFormat(this.locale()).formatToParts(1.1).find(part=>part.type==='decimal')!.value;}
 money(cents:bigint):string {const sign=cents<0n?'-':'';const absolute=cents<0n?-cents:cents;return sign+new Intl.NumberFormat(this.locale(),{maximumFractionDigits:0}).format(absolute/100n)+this.decimalSeparator()+(absolute%100n).toString().padStart(2,'0');}
 number(value:number):string{return new Intl.NumberFormat(this.locale()).format(value);}
 date(value:string|null):string {
  if(!value||!/^\d{4}-\d{2}-\d{2}$/.test(value))return '—';
  const date=new Date(value+'T00:00:00Z');if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==value)return '—';
  // Preserve the accepted business-date format across languages.
  return value.split('-').reverse().join('.');
 }
}

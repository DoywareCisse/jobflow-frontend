import { ConfirmationService } from '../ui/confirmation.service';
import { computed,DestroyRef,inject,Signal,signal } from '@angular/core';
import { takeUntilDestroyed,toObservable } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { catchError,defer,map,Observable,of,startWith,Subject,switchMap,takeUntil } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
export function sessionResource<T>(allowed:Signal<boolean>,key:Signal<string>,load:(key:string)=>Observable<T>){
 const auth=inject(AuthService),destroy=inject(DestroyRef),refresh=new Subject<void>();
 const context=computed(()=>({user:auth.currentUser(),version:auth.getSessionVersion(),key:key(),allowed:allowed()}));
 type State={owner:ReturnType<typeof context>;status:'loading'|'error'|'success';data?:T;message?:string};
 const raw=signal<State|null>(null);
 const state=computed(()=>{const s=raw(),c=context();return c.allowed&&s&&s.owner.user===c.user&&s.owner.version===c.version&&s.owner.key===c.key?s:null;});
 toObservable(context).pipe(switchMap(owner=>owner.allowed?refresh.pipe(startWith(undefined),switchMap(()=>{
  raw.set({owner,status:'loading'});return defer(()=>load(owner.key)).pipe(map(data=>({owner,status:'success' as const,data})),catchError((error:unknown)=>of({owner,status:'error' as const,message:error instanceof HttpErrorResponse&&error.status===403?'Keine Berechtigung.':error instanceof HttpErrorResponse&&error.status===404?'Datensatz nicht gefunden.':'Daten konnten nicht sicher geladen werden. Bitte erneut laden.'})));
 })):of(null)),takeUntilDestroyed(destroy)).subscribe(value=>raw.set(value));
 return {state,data:computed(()=>state()?.data??null),loading:computed(()=>state()?.status==='loading'),refresh:()=>{if(allowed())refresh.next();}};
}
/** Per-page, session/context-bound mutations. No automatic write retries. */
export function sessionMutation(allowed:Signal<boolean>,key:Signal<string>){
 const confirmations=inject(ConfirmationService);
 const auth=inject(AuthService),destroy=inject(DestroyRef),cancel=new Subject<void>();
 const raw=signal<{user:ReturnType<AuthService['currentUser']>;version:number;key:string;phase:'sending'|'checking'|'uncertain'|'rejected'|'done';message:string}|null>(null);
 const state=computed(()=>{const s=raw();return s&&allowed()&&s.user===auth.currentUser()&&s.version===auth.getSessionVersion()&&s.key===key()?s:null;});
 const context=computed(()=>({user:auth.currentUser(),version:auth.getSessionVersion(),key:key(),allowed:allowed()}));
 let destroyed=false;destroy.onDestroy(()=>{destroyed=true;cancel.next();read=null;});
 let previous=context();
 toObservable(context).pipe(takeUntilDestroyed(destroy)).subscribe(current=>{if(current.user!==previous.user||current.version!==previous.version||current.key!==previous.key||current.allowed!==previous.allowed){cancel.next();if(!state())raw.set(null);}previous=current;});
 let read:(()=>void)|null=null;
 return {state,busy:computed(()=>state()?.phase==='sending'||state()?.phase==='checking'),blocked:computed(()=>!!state()&&state()?.phase!=='done'),
  run<T>(write:()=>Observable<unknown>,verify:()=>Observable<T>,matches:(data:T)=>boolean,done:(data:T)=>void){
   if(destroyed||!allowed()||state()&&state()?.phase!=='done')return;
   if(raw()&&!state()){cancel.next();raw.set(null);}previous=context();
   const owner={user:auth.currentUser(),version:auth.getSessionVersion(),key:key()};
   const owns=()=>!destroyed&&allowed()&&owner.user===auth.currentUser()&&owner.version===auth.getSessionVersion()&&owner.key===key();
   let rejected=false;
   read=()=>{if(!owns())return;raw.set({...owner,phase:'checking',message:'Aktueller Stand wird geprüft …'});
    verify().pipe(takeUntil(cancel),takeUntilDestroyed(destroy)).subscribe({next:data=>{if(!owns())return;
     const aligned=matches(data);if(aligned||rejected){raw.set({...owner,phase:'done',message:aligned&&!rejected?'Vorgang bestätigt; aktueller Stand geladen.':'Änderung abgelehnt; aktuellen Stand prüfen.'});done(data);}else raw.set({...owner,phase:'uncertain',message:'Änderung nicht eindeutig bestätigt. Nur den gespeicherten Stand erneut prüfen.'});
    },error:()=>{if(owns())raw.set({...owner,phase:rejected?'rejected':'uncertain',message:'Aktueller Stand fehlt. Erneut prüfen; keine automatische Schreibwiederholung.'});}});
   };
   raw.set({...owner,phase:'sending',message:'Wird gespeichert …'});
   write().pipe(takeUntil(cancel),takeUntilDestroyed(destroy)).subscribe({next:()=>read?.(),error:(error:unknown)=>{
    if(!owns())return;rejected=error instanceof HttpErrorResponse&&[400,403,404,409,422].includes(error.status);
    raw.set({...owner,phase:rejected?'rejected':'uncertain',message:rejected?'Änderung abgelehnt. Aktuellen Stand prüfen.':'Speicherung unklar. Aktuellen Stand prüfen; nicht erneut schreiben.'});
   }});
  },verify:()=>{if(state()?.phase==='uncertain'||state()?.phase==='rejected')read?.();},
  canLeave:(translate:(message:string)=>string=value=>value)=>!allowed()||!state()||state()?.phase==='done'||confirmations.confirm(translate('Der Vorgang kann gespeichert sein. Seite verlassen und den gespeicherten Stand später prüfen?'))};
}

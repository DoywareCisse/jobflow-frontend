import { DestroyRef, Injectable, effect, inject, signal } from '@angular/core';
import { Router, NavigationStart } from '@angular/router';
import { Observable, of, isObservable, switchMap, take } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../core/auth/auth.service';

export type LeaveDecision = boolean | Observable<boolean>;
@Injectable({providedIn:'root'})
export class ConfirmationService {
 private readonly auth=inject(AuthService);
 private readonly router=inject(Router);
 readonly message=signal<string|null>(null);
 readonly destructive=signal(false);
 private complete:((answer:boolean)=>void)|null=null;
 constructor(){
  let owner=this.auth.currentUser();
  effect(()=>{const current=this.auth.currentUser();if(current!==owner){owner=current;this.answer(false);}});
  this.router.events.pipe(takeUntilDestroyed()).subscribe(event=>{if(event instanceof NavigationStart)this.answer(false);});
  inject(DestroyRef).onDestroy(()=>this.answer(false));
 }
 confirm(message:string):Observable<boolean>{
  return new Observable<boolean>(subscriber=>{
   if(this.complete){subscriber.next(false);subscriber.complete();return;}
   const finish=(value:boolean)=>{this.complete=null;this.message.set(null);subscriber.next(value);subscriber.complete();};
   this.complete=finish;this.message.set(message);
   return ()=>{if(this.complete===finish){this.complete=null;this.message.set(null);}};
  });
 }
 answer(value:boolean):void{this.complete?.(value);}
 run(message:string,action:()=>void,scope:DestroyRef,destructive=false):void{
  if(this.complete)return;
  this.destructive.set(destructive);
  const user=this.auth.currentUser(),version=this.auth.getSessionVersion(),url=this.router.url;
  this.confirm(message).pipe(take(1),takeUntilDestroyed(scope)).subscribe(answer=>{
   if(answer&&!scope.destroyed&&this.auth.currentUser()===user&&this.auth.getSessionVersion()===version&&this.router.url===url)action();
  });
 }
 sequence(steps:ReadonlyArray<()=>LeaveDecision>):LeaveDecision{
  const advance=(index:number):LeaveDecision=>{
   if(index===steps.length)return true;
   const result=steps[index]();
   return isObservable(result)?result.pipe(take(1),switchMap(ok=>{const next=ok?advance(index+1):false;return isObservable(next)?next:of(next);})):result?advance(index+1):false;
  };
  return advance(0);
 }
}

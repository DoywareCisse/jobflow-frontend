import { DestroyRef, Injectable, InjectionToken, computed, effect, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

export const IDLE_TIMEOUT_MS = new InjectionToken<number>('IDLE_TIMEOUT_MS', {providedIn:'root', factory:()=>300_000});
/** In-memory activity clock. The backend independently expires and revokes sessions. */
@Injectable({providedIn:'root'})
export class SessionLifecycleService {
 private readonly auth=inject(AuthService);
 private readonly http=inject(HttpClient);
 private readonly router=inject(Router);
 private readonly timeout=inject(IDLE_TIMEOUT_MS);
 private readonly destroy=inject(DestroyRef);
 private lastActivity=Date.now();
 private lastHeartbeat=Date.now();
 private owner:string|null=null;
 readonly remaining=signal<number|null>(null);
 readonly warning=computed(()=>this.remaining()!==null&&this.remaining()!>0&&this.remaining()!<=30);
 readonly locked=signal(false);
 constructor(){
  effect(()=>{
   this.syncOwner();
  });
  const activity=(event:Event)=>{if(event.isTrusted)this.continueSession();};
  const events=['pointerdown','keydown','wheel','touchstart'];
  for(const name of events)document.addEventListener(name,activity,{passive:true});
  const timer=setInterval(()=>this.tick(),1000);
  this.destroy.onDestroy(()=>{clearInterval(timer);for(const name of events)document.removeEventListener(name,activity);});
 }
 beginLoginIdle():void { this.lastActivity=Date.now(); }
 continueSession():void {
  this.syncOwner();
  if(!this.auth.isAuthenticated()||!this.auth.token?.()){if(this.router.url?.split('?')[0]==='/login')this.lastActivity=Date.now();return;}
  const now=Date.now();
  if(now-this.lastActivity>=this.timeout){this.lock();return;}
  this.lastActivity=now;this.remaining.set(null);
  if(now-this.lastHeartbeat>=30_000){
   this.lastHeartbeat=now;
   this.http.post('/api/auth/session/activity',{}).subscribe({error:()=>{}});
  }
 }
 private syncOwner():void {const token=this.auth.token?.()??null;if(token!==this.owner){this.owner=token;this.lastActivity=Date.now();this.lastHeartbeat=Date.now();this.remaining.set(null);if(token)this.locked.set(false);}}
 private tick():void {
  this.syncOwner();
  if(!this.auth.isAuthenticated()||!this.auth.token?.()){this.remaining.set(null);if(this.router.url?.split('?')[0]==='/login'&&!this.auth.isAuthenticating?.()&&Date.now()-this.lastActivity>=this.timeout){this.lastActivity=Date.now();void this.router.navigate(['/kiosk'],{replaceUrl:true});}return;}
  const left=Math.ceil((this.timeout-(Date.now()-this.lastActivity))/1000);
  if(left<=0){this.lock();return;}
  this.remaining.set(left<=30?left:null);
 }
 lock():void {this.end(true);}
 signOut():void {this.end(false);}
 private end(lock:boolean):void {
  if(!this.auth.isAuthenticated())return;
  const token=this.auth.token?.()??null;
  const customer=this.auth.role()==='CUSTOMER';
  this.locked.set(lock);this.remaining.set(null);
  // Start the request with a captured header, then clear local identity immediately.
  // A failed revocation never restores the local session; server idle expiry remains enforced.
  if(token)this.http.post('/api/auth/'+(lock?'session/lock':'logout'),{}, {headers:{Authorization:'Bearer '+token}}).subscribe({error:()=>{}});
  this.auth.logout();
  void this.router.navigate([lock&&!customer?'/kiosk':customer?'/customer/login':'/login'],{replaceUrl:true});
 }
}

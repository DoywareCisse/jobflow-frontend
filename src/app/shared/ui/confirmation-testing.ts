import { isObservable } from 'rxjs';
import { LeaveDecision } from './confirmation.service';
/** Read synchronous mocked guard streams; fail if a test forgot to answer its dialog. */
export function readLeave(value:LeaveDecision):boolean {
 if(!isObservable(value))return value;
 let answer:boolean|undefined;value.subscribe(result=>answer=result);
 if(answer===undefined)throw new Error('Confirmation has not been answered');
 return answer;
}

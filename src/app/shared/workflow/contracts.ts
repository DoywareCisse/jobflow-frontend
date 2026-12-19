import { PageResponse } from '../models/page-response';
export const object=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v);
export const identifier=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>0;
export const nullableText=(v:unknown)=>v===null||typeof v==='string';
export function pageOf<T>(v:unknown,page:number,size:number,valid:(row:unknown)=>row is T):v is PageResponse<T>{
 if(!object(v)||!Array.isArray(v['content'])||v['number']!==page||v['size']!==size||
 typeof v['totalElements']!=='number'||!Number.isSafeInteger(v['totalElements'])||v['totalElements']<0||
 v['totalPages']!==Math.ceil(v['totalElements']/size)||v['numberOfElements']!==v['content'].length||
 v['content'].length!==Math.max(0,Math.min(size,v['totalElements']-page*size))||v['first']!==(page===0)||
 v['last']!==(page+1>=Number(v['totalPages']))||v['empty']!==(v['content'].length===0))return false;
 const ids=new Set<number>();return v['content'].every(row=>{if(!valid(row)||!object(row)||!identifier(row['id'])||ids.has(row['id']))return false;ids.add(row['id']);return true;});
}
export function dataOf<T>(response:unknown,valid:(v:unknown)=>v is T):T{
 if(!object(response)||response['status']!==true||!valid(response['data']))throw Error('Invalid server response');return response['data'];
}
export const routeId=(text:string|null):number|null=>text&&/^[1-9]\d*$/.test(text)&&Number.isSafeInteger(Number(text))?Number(text):null;

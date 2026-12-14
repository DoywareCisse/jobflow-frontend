export function pageNumber(value:string|null):number|null {
 if(value===null)return 0;
 if(!/^(0|[1-9]\d*)$/.test(value))return null;
 const page=Number(value);return Number.isSafeInteger(page)&&page<=2147483647?page:null;
}

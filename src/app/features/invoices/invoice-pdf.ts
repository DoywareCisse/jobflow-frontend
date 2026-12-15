import { PDFDocument,PDFFont,PDFPage,rgb } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { InvoiceDetail,assignmentStatusLabel } from './invoice.models';
import { customerDate,customerMoney } from './invoice-customer-copy';
export type ReceiptFormat='bon80'|'a6';
export interface ReceiptFonts {regular:Uint8Array;bold:Uint8Array;}
interface Row {left:string;right?:string;size:number;bold?:boolean;space?:number;rule?:boolean;accent?:boolean;keep?:number;}
const MM=72/25.4;
const clean=(value:string)=>value.normalize('NFC').replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g,'').replace(/[\r\n\t]+/g,' ');
function wrap(text:string,font:PDFFont,size:number,width:number):string[]{
 const result:string[]=[];let line='';
 for(const word of clean(text).split(/\s+/).filter(Boolean)){
  const candidate=line?line+' '+word:word;
  if(font.widthOfTextAtSize(candidate,size)<=width){line=candidate;continue;}
  if(line){result.push(line);line='';}
  for(const char of Array.from(word)){
   if(line&&font.widthOfTextAtSize(line+char,size)>width){result.push(line);line='';}line+=char;
  }
 }
 if(line||!result.length)result.push(line);return result;
}
/** Same PDF generator is used by device download/share and physical printing. */
export async function createReceiptPdf(bill:InvoiceDetail,format:ReceiptFormat,fonts:ReceiptFonts):Promise<Uint8Array>{
 const doc=await PDFDocument.create();doc.registerFontkit(fontkit);
 doc.setTitle('Rechnung '+clean(bill.invoiceNumber));doc.setSubject('Kundenbeleg');doc.setCreator('JobFlow');
 const regular=await doc.embedFont(fonts.regular,{subset:true});const bold=await doc.embedFont(fonts.bold,{subset:true});
 const width=(format==='bon80'?80:105)*MM,margin=(format==='bon80'?5:6)*MM,inner=width-2*margin;
 const base=format==='bon80'?9:8.5;const rows:Row[]=[];
 function text(value:string,size=base,strong=false,space=0,accent=false){for(const line of wrap(value,strong?bold:regular,size,inner))rows.push({left:line,size,bold:strong,space,accent});}
 function pair(label:string,value:string,strong=false){
  const size=strong?base+1:base;const font=strong?bold:regular;const right=clean(value);const available=inner-font.widthOfTextAtSize(right,size)-9;
  if(available<inner*.25){text(label,size,strong);rows.push({left:'',right,size,bold:strong});return;}
  const lines=wrap(label,font,size,available);lines.forEach((left,index)=>rows.push({left,right:index===lines.length-1?right:undefined,size,bold:strong}));
 }
 function rule(){rows.push({left:'',size:0,space:9,rule:true});}
 text('RECHNUNG',base-1,true,2,true);text(bill.invoiceNumber,base+4,true,3);text('Datum '+customerDate(bill.invoiceDate),base-1);rule();
 text([bill.customerFirstName,bill.customerLastName].filter(Boolean).join(' ')||'Kunde',base+1,true);
 text('Erstellt von: '+(bill.employeeName||'—'),base-1,false,3);rule();
 if(bill.cancelled)text('STORNIERT',base+2,true,4,true);
 text(assignmentStatusLabel(bill.assignmentStatus),base,true,2,true);
 text('Voraussichtlich abholbar',base-1);text(customerDate(bill.dueDate),base+3,true,4);rule();
 text('LEISTUNGEN',base-1,true,4);
 for(const line of bill.lines){
  const itemStart=rows.length;
  text(line.name,base,true,2);
  const qty=new Intl.NumberFormat('de-DE',{maximumFractionDigits:3}).format(line.quantity);
  pair(qty+' '+(line.unit==='piece'?'Stück':line.unit)+' x '+customerMoney(line.unitPrice),customerMoney(line.lineTotal));rule();rows[itemStart].keep=rows.length-itemStart;
 }
 const totalsStart=rows.length;
 pair('Zwischensumme',customerMoney(bill.subtotal));pair('Zuschlag',customerMoney(bill.surcharge));
 if(bill.amountReduction)pair('Preisreduzierung','-'+customerMoney(bill.amountReduction));rule();
 pair('GESAMT',customerMoney(bill.amountTotal),true);rows.push({left:'',size:0,space:8});
 pair('Bereits bezahlt',customerMoney(bill.amountPaid));pair('NOCH ZU ZAHLEN',customerMoney(bill.balance),true);rule();
 if(bill.cancelled)text('Diese Rechnung ist storniert.',base-1);
 else if(bill.assignmentStatus==='COMPLETED')text('Ihr Auftrag ist abholbereit.',base,true,4);
 else if(bill.assignmentStatus==='COLLECTED')text('Auftrag bereits abgeholt.',base,true,4);
 else text(bill.paid?'Vollständig bezahlt.':'Bitte den offenen Betrag bei Abholung begleichen.',base-1,false,4);
 text('Bitte diesen Beleg bei der Abholung bereithalten.',base-1,false,4);
 rows[totalsStart].keep=rows.length-totalsStart;
 const rowHeight=(row:Row)=>row.rule?row.space!*(format==='a6'?.65:1):(row.size?row.size*(format==='a6'?1.3:1.4):0)+(row.space||0)*(format==='a6'?.65:1);
 // Keep a small rounding reserve so a fitting totals group does not create a blank-heavy extra page.
 const fullHeight=rows.reduce((sum,row)=>sum+rowHeight(row),0)+margin*2+20;
 const height=format==='a6'?148*MM:Math.max(95*MM,Math.min(297*MM,fullHeight));
 const ink=rgb(.08,.13,.17),muted=rgb(.32,.38,.4),accent=rgb(.03,.37,.38);
 let page:PDFPage=doc.addPage([width,height]),y=height-margin;
 const pages:PDFPage[]=[page];
 function newPage(){page=doc.addPage([width,height]);pages.push(page);y=height-margin;for(const line of wrap('Rechnung '+bill.invoiceNumber+' - Fortsetzung',regular,base-1,inner)){page.drawText(line,{x:margin,y:y-base,size:base-1,font:regular,color:muted});y-=base*1.4;}y-=8;}
 for(let index=0;index<rows.length;index++){
  const row=rows[index],h=rowHeight(row);
  const groupHeight=row.keep?rows.slice(index,index+row.keep).reduce((sum,r)=>sum+rowHeight(r),0):h;
  if(y-Math.min(groupHeight,height-2*margin-50)<margin+18)newPage();
  if(row.rule){page.drawLine({start:{x:margin,y:y-3},end:{x:width-margin,y:y-3},thickness:.45,color:rgb(.75,.79,.79)});y-=h;continue;}
  if(row.size){const font=row.bold?bold:regular;const color=row.accent?accent:ink;
   page.drawText(row.left,{x:margin,y:y-row.size,size:row.size,font,color});
   if(row.right)page.drawText(row.right,{x:width-margin-font.widthOfTextAtSize(row.right,row.size),y:y-row.size,size:row.size,font,color});
  }y-=h;
 }
 let lastFooterOffset=0;
 if(format==='bon80'&&pages.length>1){const last=pages[pages.length-1];const lastHeight=Math.max(95*MM,Math.min(height,height-y+margin+18));lastFooterOffset=height-lastHeight;last.setSize(width,lastHeight);last.translateContent(0,lastHeight-height);}
 pages.forEach((p,index)=>{const label=String(index+1)+' / '+pages.length;p.drawText(label,{x:width-margin-regular.widthOfTextAtSize(label,7),y:margin*.6+(index===pages.length-1?lastFooterOffset:0),size:7,font:regular,color:muted});});
 return doc.save();
}

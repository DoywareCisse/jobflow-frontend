import { describe, expect, it } from 'vitest';
import { calculatePreview, formatCents, MAX_AMOUNT_CENTS, provisionalDueDate, quantityMillis } from './intake-preview';
import { TEST_JOB, TEST_KG_JOB } from '../jobs/testing/job.fixtures';

describe('Intake price preview contract', () => {
  it('should calculate exact cents without binary multiplication artifacts', () => {
    const result=calculatePreview([{job:{...TEST_JOB,unitPrice:0.29},quantity:'3'}],'NORMAL',false);
    expect(result.ok).toBe(true);if(!result.ok)return;
    expect(result.subtotal).toBe(87n);expect(result.total).toBe(87n);expect(result.paid).toBe(0n);expect(result.balance).toBe(87n);
  });
  it('should round each HALF_UP line before adding', () => {
    const result=calculatePreview([{job:{...TEST_KG_JOB,id:1,unitPrice:0.01},quantity:'0.5'},{job:{...TEST_KG_JOB,id:2,unitPrice:0.01},quantity:'0.5'}],'NORMAL',false);
    expect(result.ok).toBe(true);if(!result.ok)return;
    expect(result.lines.map(line=>line.totalCents)).toEqual([1n,1n]);expect(result.subtotal).toBe(2n);
  });
  it('should round the fifty-percent surcharge HALF_UP and apply full payment', () => {
    const result=calculatePreview([{job:{...TEST_JOB,unitPrice:0.01},quantity:'1'}],'EXPRESS',true);
    expect(result.ok).toBe(true);if(!result.ok)return;
    expect(result.surcharge).toBe(1n);expect(result.total).toBe(2n);expect(result.paid).toBe(2n);expect(result.balance).toBe(0n);
  });
  it('should calculate decimal kg positions and NORMAL without a surcharge', () => {
    const result=calculatePreview([{job:{...TEST_KG_JOB,unitPrice:1250.50},quantity:'1.250'}],'NORMAL',false);
    expect(result.ok).toBe(true);if(!result.ok)return;expect(result.total).toBe(156313n);expect(result.surcharge).toBe(0n);
  });
  it('should accept zero-priced services without inventing payments', () => {
    const result=calculatePreview([{job:{...TEST_JOB,unitPrice:0},quantity:'2'}],'NORMAL',false);
    expect(result.ok).toBe(true);if(!result.ok)return;expect(result.total).toBe(0n);expect(result.balance).toBe(0n);
  });
  it('should preserve the exact maximum valid amount', () => {
    const result=calculatePreview([{job:{...TEST_JOB,unitPrice:9999999999.99},quantity:'1'}],'NORMAL',false);
    expect(result.ok).toBe(true);if(!result.ok)return;expect(result.total).toBe(MAX_AMOUNT_CENTS);expect(formatCents(result.total)).toBe('9.999.999.999,99');
  });
  it('should accept an EXPRESS total exactly at the maximum', () => {
    const result=calculatePreview([{job:{...TEST_JOB,unitPrice:6666666666.66},quantity:'1'}],'EXPRESS',false);
    expect(result.ok).toBe(true);if(!result.ok)return;expect(result.total).toBe(MAX_AMOUNT_CENTS);
  });
  it.each(['line','subtotal','express'])('should reject %s overflow rather than round or clamp it', type => {
    const positions=type==='subtotal' ? [{job:{...TEST_JOB,id:1,unitPrice:9999999999.99},quantity:'1'},{job:{...TEST_JOB,id:2,unitPrice:0.01},quantity:'1'}] : [{job:{...TEST_JOB,unitPrice:9999999999.99},quantity:type==='line'?'2':'1'}];
    expect(calculatePreview(positions,type==='express'?'EXPRESS':'NORMAL',false).ok).toBe(false);
  });
  it.each([NaN,Infinity,-1,0.001,10000000000])('should reject invalid server price %s', unitPrice => {
    expect(calculatePreview([{job:{...TEST_JOB,unitPrice},quantity:'1'}],'NORMAL',false).ok).toBe(false);
  });
  it('should reject empty, duplicate and unsupported catalogue data', () => {
    expect(calculatePreview([],'NORMAL',false).ok).toBe(false);
    expect(calculatePreview([{job:TEST_JOB,quantity:'1'},{job:TEST_JOB,quantity:'2'}],'NORMAL',false).ok).toBe(false);
    expect(calculatePreview([{job:{...TEST_JOB,currency:'EUR' as 'FCFA'},quantity:'1'}],'NORMAL',false).ok).toBe(false);
    expect(calculatePreview([{job:{...TEST_JOB,id:0},quantity:'1'}],'NORMAL',false).ok).toBe(false);
  });
  it.each(['','0','-1','1e3','1.2345','1000000000','NaN'])('should reject invalid kg quantity %s', quantity => {expect(quantityMillis(quantity,'kg')).toBeNull();});
  it('should respect whole-piece and three-decimal kg bounds', () => {
    expect(quantityMillis('1.000','piece')).toBe(1000n);expect(quantityMillis('0.001','piece')).toBeNull();
    expect(quantityMillis('0.001','kg')).toBe(1n);expect(quantityMillis('999999999.999','kg')).toBe(999999999999n);
  });
  it('should format cents with leading fractional zeroes', () => {expect(formatCents(1n)).toBe('0,01');expect(formatCents(100n)).toBe('1,00');});
  it('should propose three Monday-through-Saturday days, skipping Sundays', () => {
    expect(provisionalDueDate('NORMAL',new Date(2026,11,12,12))).toBe('16.12.2026');
    expect(provisionalDueDate('EXPRESS',new Date(2026,11,12,12))).toBe('12.12.2026');
    expect(provisionalDueDate('NORMAL',new Date(2026,11,30,12))).toBe('02.01.2027');
  });
  it.each([
    [2026,11,17,'21.12.2026'],[2026,11,18,'22.12.2026'],[2026,11,19,'23.12.2026'],[2026,11,20,'23.12.2026'],[2028,1,25,'29.02.2028']
  ] as const)('should compute the working-day deadline from %s/%s/%s', (year,month,day,expected)=>{expect(provisionalDueDate('NORMAL',new Date(year,month,day,12))).toBe(expected);});

});

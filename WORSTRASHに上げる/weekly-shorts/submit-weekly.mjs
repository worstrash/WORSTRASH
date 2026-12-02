// Run in a trusted scheduled execution environment; never paste secrets in chat.
import {readFile} from 'node:fs/promises';
import {createHmac} from 'node:crypto';
const file=process.argv[2];
if(!file)throw new Error('Usage: node submit-weekly.mjs report.json [--queue]');
const url=process.env.WEEKLY_REPORT_URL,secret=process.env.WEEKLY_REPORT_SECRET;
if(!url||!secret||secret.length<32)throw new Error('Configure WEEKLY_REPORT_URL and WEEKLY_REPORT_SECRET securely');
const target=new URL(url);
if(target.protocol!=='https:'||target.pathname!=='/internal/weekly-shorts'||target.username||target.password||target.search)throw new Error('Invalid report endpoint');
const report=JSON.parse(await readFile(file,'utf8'));
report.dry_run=!process.argv.includes('--queue');
const body=JSON.stringify(report),timestamp=String(Date.now());
const signature=createHmac('sha256',secret).update(timestamp+'\n'+body).digest('base64');
const result=await fetch(target,{method:'POST',redirect:'error',signal:AbortSignal.timeout(20000),headers:{'Content-Type':'application/json','Accept':'application/json','User-Agent':'worstrash-weekly-report/1.0','x-report-timestamp':timestamp,'x-report-signature':signature},body});
console.log('HTTP',result.status,await result.text());
if(!result.ok)process.exitCode=1;

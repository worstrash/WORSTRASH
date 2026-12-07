// 毎日の追加ニュースを Worker に渡す（Worker が過去の配信と重なる物を落としてから LINE に送る。1日1回まで）。
// 使い方: NODE_USE_ENV_PROXY=1 node submit-news-extra.mjs <items.json> [--dry]
// items.json は [{"title":"","url":"https://...","summary":"","action":""}, ...]（1〜10件。title≤80字・summary≤300字・action≤200字）
// --dry を付けると送らずに、重なりで落ちる物と送る文面だけ返す。
// Run in a trusted scheduled execution environment; never paste secrets in chat.
import {createHmac} from 'node:crypto'; import {readFileSync} from 'node:fs';
const url=process.env.WEEKLY_REPORT_URL,secret=process.env.WEEKLY_REPORT_SECRET;
if(!url||!secret||secret.length<32)throw new Error('Configure WEEKLY_REPORT_URL and WEEKLY_REPORT_SECRET securely');
const base=new URL(url);
if(base.protocol!=='https:'||base.pathname!=='/internal/weekly-shorts'||base.username||base.password||base.search)throw new Error('Invalid report endpoint');
const args=process.argv.slice(2),dry=args.includes('--dry'),file=args.find(a=>a!=='--dry');
if(!file)throw new Error('Usage: node submit-news-extra.mjs <items.json> [--dry]');
const items=JSON.parse(readFileSync(file,'utf8'));
const day=new Date(Date.now()+9*3600000).toISOString().slice(0,10);
const payload={day,items};if(dry)payload.dry_run=true;
const target=new URL('/internal/news-extra',base.origin);
const body=JSON.stringify(payload),timestamp=String(Date.now());
const signature=createHmac('sha256',secret).update(timestamp+'\n'+body).digest('base64');
const result=await fetch(target,{method:'POST',redirect:'error',signal:AbortSignal.timeout(60000),headers:{'Content-Type':'application/json','Accept':'application/json','User-Agent':'worstrash-weekly-report/1.0','x-report-timestamp':timestamp,'x-report-signature':signature},body});
console.log('HTTP',result.status,await result.text());
if(!result.ok)process.exitCode=1;

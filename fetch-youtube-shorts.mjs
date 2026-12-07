// YouTube ショート（投稿日・再生数・URL）を Worker 経由で受け取る。Codex の環境からは youtube.com に直接つながらないため。
// 使い方: NODE_USE_ENV_PROXY=1 node fetch-youtube-shorts.mjs <調べ始めの日時ISO> <チャンネルURLかID> [<チャンネルURLかID> ...]
// 例: NODE_USE_ENV_PROXY=1 node fetch-youtube-shorts.mjs 2026-12-06T10:00:00+09:00 https://www.youtube.com/@band UCxxxxxxxxxxxxxxxxxxxxxx
// Run in a trusted scheduled execution environment; never paste secrets in chat.
import {createHmac} from 'node:crypto';
const url=process.env.WEEKLY_REPORT_URL,secret=process.env.WEEKLY_REPORT_SECRET;
if(!url||!secret||secret.length<32)throw new Error('Configure WEEKLY_REPORT_URL and WEEKLY_REPORT_SECRET securely');
const base=new URL(url);
if(base.protocol!=='https:'||base.pathname!=='/internal/weekly-shorts'||base.username||base.password||base.search)throw new Error('Invalid report endpoint');
const [since,...channels]=process.argv.slice(2);
if(!since||!Number.isFinite(Date.parse(since))||!channels.length)throw new Error('Usage: node fetch-youtube-shorts.mjs <since ISO> <channel URL or ID>...');
const target=new URL('/internal/youtube-shorts',base.origin);
const body=JSON.stringify({since:new Date(Date.parse(since)).toISOString(),channels}),timestamp=String(Date.now());
const signature=createHmac('sha256',secret).update(timestamp+'\n'+body).digest('base64');
const result=await fetch(target,{method:'POST',redirect:'error',signal:AbortSignal.timeout(120000),headers:{'Content-Type':'application/json','Accept':'application/json','User-Agent':'worstrash-weekly-report/1.0','x-report-timestamp':timestamp,'x-report-signature':signature},body});
console.log('HTTP',result.status,await result.text());
if(!result.ok)process.exitCode=1;

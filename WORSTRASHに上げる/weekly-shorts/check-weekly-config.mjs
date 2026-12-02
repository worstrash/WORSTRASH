// Print readiness only. Never print a credential or its placeholder.
const url=process.env.WEEKLY_REPORT_URL;
const secret=process.env.WEEKLY_REPORT_SECRET;
const target='https://worstrash-secretary.worstrash-mgmt.workers.dev/internal/weekly-shorts';
console.log('WEEKLY_REPORT_URL:',url===target?'OK':'MISSING OR INCORRECT');
console.log('WEEKLY_REPORT_SECRET:',typeof secret==='string'&&secret.length>=32?'PRESENT (authentication not yet verified)':'MISSING OR TOO SHORT');
if(url!==target||typeof secret!=='string'||secret.length<32)process.exitCode=1;

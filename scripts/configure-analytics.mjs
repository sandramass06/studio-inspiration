import {readFileSync,writeFileSync} from 'node:fs';
const existing=readFileSync(new URL('../analytics-config.js',import.meta.url),'utf8');
const fallback=existing.match(/\btoken\s*['"]?\s*:\s*['"](phc_[A-Za-z0-9_-]+)['"]/)?.[1]||'';
const token=process.env.POSTHOG_PROJECT_TOKEN??fallback;
if(token&&!/^phc_[A-Za-z0-9_-]+$/.test(token))throw new Error('Invalid public PostHog project token');
writeFileSync(new URL('../analytics-config.js',import.meta.url),'export const analyticsConfig='+JSON.stringify({token,host:'https://eu.i.posthog.com'})+';\n');
console.log(token?'Analytics configured':'Analytics disabled: no project token');

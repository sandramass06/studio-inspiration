import {writeFileSync} from 'node:fs';
const token=process.env.POSTHOG_PROJECT_TOKEN||'';
if(token&&!/^phc_[A-Za-z0-9_-]+$/.test(token))throw new Error('Invalid public PostHog project token');
writeFileSync(new URL('../analytics-config.js',import.meta.url),'export const analyticsConfig='+JSON.stringify({token,host:'https://eu.i.posthog.com'})+';\n');
console.log(token?'Analytics configured':'Analytics disabled: no project token');

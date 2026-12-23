// Public Supabase configuration only; never include private keys.
// A deployment is allowed to use only the backend assigned to its exact origin.
const production=Object.freeze({url:'https://hhckfginbjmoaflfqsfx.supabase.co',anonKey:'sb_publishable_8dhzVV4HT5dT2GOG1SigtA_bJhb6RqC',commercialEnabled:false});
const isolated=Object.freeze({url:'https://nnyxfabephnwuybadlwo.supabase.co',anonKey:'sb_publishable_jfU3hOjnPd-GBsLRh06Wug_dyYYUEkL',commercialEnabled:false});
const disabled=Object.freeze({url:null,anonKey:null,commercialEnabled:false});
export function configForOrigin(origin){
 if(origin==='https://studio-inspiration.pages.dev')return production;
 if(origin==='https://integration-quota-isole.studio-inspiration-test.pages.dev')return isolated;
 return disabled;
}
export const config=configForOrigin(globalThis.location?.origin);

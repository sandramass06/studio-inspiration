import {test} from 'node:test';
import assert from 'node:assert/strict';
import {configForOrigin} from '../account-config.js';
test('official origin keeps production configuration and commerce disabled',()=>{
 const config=configForOrigin('https://studio-inspiration.pages.dev');
 assert.equal(config.url,'https://hhckfginbjmoaflfqsfx.supabase.co');
 assert.match(config.anonKey,/^sb_publishable_/);
 assert.equal(config.commercialEnabled,false);
});
test('the existing isolated deployment uses only the Test project',()=>{
 const config=configForOrigin('https://integration-quota-isole.studio-inspiration-test.pages.dev');
 assert.equal(config.url,'https://nnyxfabephnwuybadlwo.supabase.co');
 assert.match(config.anonKey,/^sb_publishable_/);
 assert.notEqual(config.anonKey,configForOrigin('https://studio-inspiration.pages.dev').anonKey);
 assert.equal(config.commercialEnabled,false);
});
test('unapproved origins fail closed, including test root and misleading suffixes',()=>{
 for(const origin of [undefined,'https://studio-inspiration-test.pages.dev','https://prep-lancement-commercial.studio-inspiration-test.pages.dev','http://localhost:4173','http://studio-inspiration.pages.dev','https://studio-inspiration.pages.dev.example.org','https://integration-quota-isole.studio-inspiration-test.pages.dev.example.org']){
  assert.deepEqual(configForOrigin(origin),{url:null,anonKey:null,commercialEnabled:false});
 }
});

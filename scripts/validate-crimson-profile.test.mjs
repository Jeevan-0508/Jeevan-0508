import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {validateProfile} from './validate-crimson-profile.mjs';
const readme=readFileSync('README.md','utf8');
test('current Spectrum layout validates',()=>assert.doesNotThrow(()=>validateProfile(readme)));
test('old crimson layout is rejected',()=>assert.throws(()=>validateProfile(readFileSync('spectrum/previous-profile.md','utf8'))));
test('missing card, mismatched fallback, light source and empty alt are rejected',()=>{
 for(const malformed of [readme.replace(/<picture>.*?<\/picture>/s,''),readme.replace('src="spectrum/cards/header-dark.svg"','src="spectrum/cards/about-dark.svg"'),readme.replace('header-light.svg','header-dark.svg'),readme.replace(/alt="[^"]*"/,'alt=""')])assert.throws(()=>validateProfile(malformed));
});
test('missing SVG, non-SVG and mismatched dimensions are rejected',()=>{
 for(const bad of [()=>{throw new Error('missing');},()=>'<html>not an svg</html>',p=>readFileSync(p,'utf8').replace('viewBox="0 0 1280 420"','viewBox="0 0 1280 999"')])assert.throws(()=>validateProfile(readme,{readAsset:p=>p.endsWith('header-light.svg')?bad(p):readFileSync(p,'utf8')}));
});
test('wrong project destination, evidence boundary removal, missing relative evidence link and legacy design token are rejected',()=>{
 for(const bad of [readme.replace('https://github.com/Jeevan-0508/agent-receipt','https://github.com/Jeevan-0508/agent-factory'),readme.replace('not employer production systems or proof of regulatory compliance','certified production systems'),readme.replace('docs/REPOSITORY_AUDIT.md','missing.md'),readme+'\nprofile-card-dark.svg'])assert.throws(()=>validateProfile(bad));
});

import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

// The crimson README was intentionally replaced by Cybernetic Spectrum in
// 7e7efcb, then the current project selection was curated in 6e6ddc.
// Keep the existing script path for CI compatibility, but enforce the current layout.
const projectCards = {
  'project-1':'agent-receipt','causal-proof':'causal-proof','risk-mesh':'Risk-Mesh','risk-swarm':'risk-swarm',
  'fraud-watch':'fraud-watch','risk-ring':'risk-ring','project-2':'policy-audit','project-0':'agent-factory',
  'ai-governance-control-room':'ai-governance-control-room','parallax-ai':'parallax-ai','hakai-protocol-v2':'hakai-protocol-v2'
};
const requiredCards = ['header','about','stack','impact','stats','languages','streak',...Object.keys(projectCards),'link-0','link-1','link-2','link-3','footer'];
const requiredText = [
  'Cybernetic Spectrum: Vector Prime is the README theme',
  '## Engineering modules','## Creative engineering — HAKAI',
  'Professional outcomes are separate from independent projects.',
  'The repositories are not employer production systems or proof of regulatory compliance.',
  'GitHub metrics are marked unavailable rather than invented.'
];
const requiredLinks=['spectrum/index.html','docs/REPOSITORY_AUDIT.md','spectrum/previous-profile.md'];
function svgDimensions(text,path) {
  const root=text.match(/^\s*<svg\b[^>]*>/)?.[0];
  if(!root)throw new Error('Invalid SVG asset: '+path);
  const dimensions=['width','height','viewBox'].map(name=>root.match(new RegExp(`\\b${name}="([^"]+)"`))?.[1]);
  const [width,height,viewBox]=dimensions;
  if(!/^\d+$/.test(width)||!/^\d+$/.test(height)||Number(width)<=0||Number(height)<=0||viewBox!==`0 0 ${width} ${height}`)throw new Error('Invalid SVG dimensions: '+path);
  return dimensions.join(':');
}
export function validateProfile(readme,{readAsset=path=>readFileSync(path,'utf8')}={}) {
  for(const text of requiredText)if(!readme.includes(text))throw new Error('Missing profile section or evidence boundary: '+text);
  for(const forbidden of ['profile-card-dark.svg','profile-card-light.svg','profile-hero.svg','#18243a','#8b5cf6','assets/profile-hero','assets/projects-ascii/'])if(readme.includes(forbidden))throw new Error('Rejected legacy design reference: '+forbidden);
  for(const path of requiredLinks){
    if(!readme.includes(`href="${path}"`)&&!readme.includes(`](${path})`))throw new Error('Missing profile evidence link: '+path);
    if(!readAsset(path).trim())throw new Error('Empty profile evidence file: '+path);
  }
  const pictures=[...readme.matchAll(/<picture>([\s\S]*?)<\/picture>/g)];
  if(pictures.length!==requiredCards.length||(readme.match(/<picture\b/g)||[]).length!==pictures.length||(readme.match(/<\/picture>/g)||[]).length!==pictures.length)throw new Error('Expected '+requiredCards.length+' complete responsive pictures');
  for(const [index,card] of requiredCards.entries()){
    const picture=pictures[index],dark=`spectrum/cards/${card}-dark.svg`,light=`spectrum/cards/${card}-light.svg`;
    const expected=`<source media="(prefers-color-scheme: dark)" srcset="${dark}"><source media="(prefers-color-scheme: light)" srcset="${light}">`;
    if(!picture[1].startsWith(expected))throw new Error('Missing or mismatched responsive sources: '+card);
    const image=picture[1].slice(expected.length).match(/^<img src="([^"]+)" alt="([^"<>]+)" width="(100|49|23)%">$/);
    if(!image||image[1]!==dark||!image[2].trim())throw new Error('Invalid fallback image or alt: '+card);
    if(svgDimensions(readAsset(dark),dark)!==svgDimensions(readAsset(light),light))throw new Error('Mismatched theme dimensions: '+card);
    if(projectCards[card]&&!readme.includes(`<a href="https://github.com/Jeevan-0508/${projectCards[card]}">${picture[0]}</a>`))throw new Error('Missing project destination: '+card);
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  validateProfile(readFileSync('README.md','utf8'));
  console.log('Spectrum profile validation passed: 23 responsive cards, evidence boundaries and project links.');
}

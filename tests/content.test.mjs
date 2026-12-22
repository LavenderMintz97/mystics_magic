import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';
const root = new URL('../site/', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const files = readdirSync(root, {recursive:true}).filter(p=>p.endsWith('.html'));

test('English pages have Chinese counterparts and reciprocal language metadata',()=>{
  for(const file of files.filter(f=>!f.startsWith('zh/') && f!=='404.html')){
    assert.ok(existsSync(new URL('zh/'+file,root)),file);
    const en=read(file),zh=read('zh/'+file);
    assert.match(en,/<html lang="en">/);assert.match(zh,/<html lang="zh-Hans">/);
    for(const html of [en,zh]){
      assert.match(html,/hreflang="en"/);assert.match(html,/hreflang="zh-Hans"/);
      assert.equal((html.match(/<h1\b/g)||[]).length,1);
      for(const script of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))assert.doesNotThrow(()=>JSON.parse(script[1]));
    }
  }
});
test('every local asset, script and navigation target exists',()=>{
  const missing=[];
  for(const file of files){
    for(const match of read(file).matchAll(/(?:href|src)="(\/[^"?#]*)(?:[?#][^"]*)?"/g)){
      const p=match[1];if(!existsSync(new URL(p.slice(1)+(p.endsWith('/')?'index.html':''),root)))missing.push(file+' → '+p);
    }
  }
  assert.deepEqual(missing,[]);
});
test('preserves existing prices without inventing new checkout offers',()=>{
  const services=read('services/index.html');
  assert.match(services,/Tarot<\/th><td>USD \$20<\/td><td>USD \$45/);
  assert.match(services,/Lenormand<\/th><td>USD \$15<\/td><td>USD \$20/);
  assert.match(services,/Runes<\/th><td>USD \$15<\/td><td>USD \$20/);
  assert.match(services,/quoted individually/);
  assert.match(read('shop/index.html'),/not accepting orders yet/);
  assert.doesNotMatch(read('shop/index.html'),/href="[^"]*(?:checkout|ko-fi)/i);
});
test('links both apps and provides a usable free worksheet',()=>{
  const home=read('index.html');
  assert.match(home,/https:\/\/zwds\.vannesang97\.workers\.dev\//);
  assert.match(home,/https:\/\/mystic-magic-oracle\.vannesang97\.workers\.dev\//);
  assert.match(read('resources/question-clarity/index.html'),/id="print-worksheet"/);
  assert.equal((read('resources/question-clarity/index.html').match(/<textarea/g)||[]).length,5);
});
test('new enquiry choices use general intake; existing services keep their own entry',()=>{
  for(const [choice,expected] of [['general','website_booking'],['tarot','website_tarot'],['lenormand','website_lenormand'],['rune','website_rune'],['mix','website_booking'],['zwds','website_booking'],['iching','website_booking']]){
    const elements={
      '#reading-service':{value:'general',options:['general','tarot','lenormand','rune','mix','zwds','iching'].map(value=>({value})),addEventListener(){}},
      '#reading-language':{value:'en',addEventListener(){}},'#enquiry-message':{value:''},'#telegram-enquiry':{},'#enquiry-status':{},'#copy-enquiry':{addEventListener(){}}
    };
    vm.runInNewContext(read('assets/site.js'),{document:{documentElement:{lang:'en'},querySelector:s=>elements[s],querySelectorAll:()=>[],addEventListener(){}},location:{search:'?service='+choice},URLSearchParams,window:{addEventListener(){}},navigator:{}});
    assert.equal(elements['#telegram-enquiry'].href,'https://t.me/MysticsMagicTarotBot?start='+expected);
    assert.ok(elements['#enquiry-message'].value.startsWith('Hi Vanessa'));
  }
});
test('worksheet stays local and sample content is identified honestly',()=>{
  assert.doesNotMatch(read('assets/site.js'),/fetch\(|localStorage|sessionStorage|XMLHttpRequest/);
  assert.match(read('resources/sample-report/index.html'),/Fictional example only/);
  assert.match(read('terms/index.html'),/48 hours after payment is verified/);
  assert.match(read('privacy/index.html'),/12 months/);
});
test('sitemap includes both languages and current dates',()=>{
  for(const m of read('sitemap.xml').matchAll(/<loc>https:\/\/mystics-magic\.pages\.dev\/([^<]*)<\/loc>/g))assert.ok(existsSync(new URL(m[1]+'index.html',root)),m[1]);
  assert.match(read('sitemap.xml'),/\/zh\/services\/i-ching\//);
  assert.match(read('sitemap.xml'),/<lastmod>2026-12-22<\/lastmod>/);
});

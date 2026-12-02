const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { spawnSync } = require('node:child_process');
const { JSDOM, VirtualConsole } = require('jsdom');

const html = readFileSync('outputs/index.html', 'utf8');
const errors = [];
const consoleBridge = new VirtualConsole();
consoleBridge.on('jsdomError', error => errors.push(error));
const tick = (ms = 30) => new Promise(resolve => setTimeout(resolve, ms));

function render(markup, suffix = '', preference) {
  return new JSDOM(markup, {
    url: 'https://preview.invalid/' + suffix, runScripts: 'dangerously',
    pretendToBeVisual: true, virtualConsole: consoleBridge,
    beforeParse(window) {
      window.matchMedia = () => ({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});
      window.confirm = () => true;
      window.HTMLElement.prototype.scrollIntoView = () => {};
      if (preference) window.localStorage.setItem('algoritma-ve-akis-tema', preference);
    },
  });
}
function sendEnter(window, input, value) {
  assert.ok(input, 'terminal input exists');
  input.value = value;
  input.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
}
function choose(window,id,value) {
  const element=window.document.getElementById(id);
  element.value=value;
  element.dispatchEvent(new window.Event('change',{bubbles:true}));
}
function readFile(window, id, body, name) {
  const field = window.document.getElementById(id);
  Object.defineProperty(field,'files',{value:[new window.File([body],name)],configurable:true});
  field.dispatchEvent(new window.Event('change',{bubbles:true}));
}
async function download(window, button) {
  let blob, name;
  window.URL.createObjectURL = value => { blob=value; return 'blob:offline-test'; };
  window.URL.revokeObjectURL = () => {};
  window.HTMLAnchorElement.prototype.click = function() { name=this.download; };
  window.document.getElementById(button).click();
  assert.ok(blob && name,'export creates a Blob and a download filename');
  const content=await new Promise((resolve,reject)=>{
    const reader=new window.FileReader();
    reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsText(blob);
  });
  return {name,content};
}
function python(code, input = '') {
  const run = spawnSync('python',['-X','utf8','-c',code],{input,encoding:'utf8'});
  assert.ifError(run.error);
  return { status:run.status, output:run.stdout.replace(/\r\n/g,'\n'), errors:run.stderr };
}

(async () => {
  const outer = render(html);
  const { window } = outer, { document } = window;
  assert.equal(document.querySelectorAll('.ant-card').length,2);
  const frames = [...document.querySelectorAll('iframe')];
  assert.equal(frames.length, 2);
  assert.ok(frames.every(frame => frame.getAttribute('sandbox') === 'allow-scripts allow-downloads allow-modals'));
  document.querySelector('.ant-btn').click();
  await tick();
  assert.equal(document.querySelector('nav a[aria-current]').hash,'#algoritma');
  assert.equal(frames[0].parentElement.hidden,false);
  window.location.hash='#akis-diyagrami';
  await tick();
  assert.equal(frames[0].parentElement.hidden,true);
  assert.equal(frames[1].parentElement.hidden,false);
  assert.equal(document.querySelectorAll('iframe')[0],frames[0]);
  window.history.back();
  await tick();
  assert.equal(document.querySelector('nav a[aria-current]').hash,'#algoritma');
  window.location.hash='#';
  await tick();

  document.querySelector('.ant-select-selector').dispatchEvent(new window.MouseEvent('mousedown',{bubbles:true}));
  await tick();
  const choices=[...document.querySelectorAll('.ant-select-item-option')];
  assert.equal(choices.length,14);
  const themes=['sinif','gece','defter','adacayi','kutup','mercan','grafit','murekkep','morötesi','iskele','terracotta','yesil-ekran','erik','kontrast'];
  for(const theme of themes){
    const view=render(html,'?tema='+encodeURIComponent(theme));
    assert.equal(view.window.document.documentElement.dataset.theme,theme);
    view.window.close();
  }
  choices[1].click();
  await tick();
  assert.equal(document.documentElement.dataset.theme,'gece');
  assert.equal(window.localStorage.getItem('algoritma-ve-akis-tema'),'gece');
  const restored=render(html,'','gece');
  assert.equal(restored.window.document.documentElement.dataset.theme,'gece');
  restored.window.close();

  const algo=render(frames[0].srcdoc), flow=render(frames[1].srcdoc);
  const a=algo.window, f=flow.window;
  const aid=id=>a.document.getElementById(id), fid=id=>f.document.getElementById(id);
  assert.match(aid('ed').value,/TAMSAYI puan/);
  async function runAlgorithm(inputs, expectation){
    aid('run').click();
    for(const input of inputs){await tick();sendEnter(a,aid('term').querySelector('input'),input);}
    await tick();
    assert.match(aid('term').textContent,new RegExp(expectation));
    assert.match(aid('term').textContent,/Program başarıyla sonlandı/);
  }
  await runAlgorithm(['49'],'Kaldı');
  await runAlgorithm(['50'],'Geçti');
  await runAlgorithm(['51'],'Geçti');
  choose(a,'lesson','sum'); await runAlgorithm(['5'],'15');
  choose(a,'lesson','max'); await runAlgorithm(['-4','-2'],'-2');
  readFile(a,'dosya','\ufeffBAŞLA\r\nMETİN x = "<b>merhaba</b>"\r\nYAZ x\r\nBİTİR','ornek.alg');
  await tick(); assert.ok(aid('ed').value.includes('YAZ x\nBİTİR'));
  aid('izlebtn').click(); await runAlgorithm([],'merhaba');
  assert.equal(aid('izletbl').querySelector('b'),null);
  const savedAlgorithm=await download(a,'kaydet');
  assert.equal(savedAlgorithm.name,'algoritma.txt');
  assert.equal(savedAlgorithm.content,aid('ed').value);
  choose(a,'lesson','grade'); aid('run').click();await tick();aid('stop').click();await tick();
  await runAlgorithm(['51'],'Geçti');

  for (const key of ['grade','sum','max']) {
    choose(f,'lesson',key);fid('tr').click();await tick();
    assert.match(fid('tsum').textContent,key==='grade'?/3 \/ 3/:/2 \/ 2/);
  }
  async function loadFlow(prog,tests=[],funcs=[]){
    readFile(f,'fi',JSON.stringify({v:1,prog,tests,funcs}),'ornek.json');
    await tick();
  }
  const out = e => ({t:'out',e,nl:'1'});
  const comment={t:'cm',tx:'Yorum'};
  choose(f,'lesson','grade');
  const savedProject=await download(f,'sv');
  assert.equal(savedProject.name,'akis-diyagrami.json');
  assert.equal(JSON.parse(savedProject.content).tests.length,3);
  const savedPython=await download(f,'dp');
  assert.equal(savedPython.name,'program.py');
  const gradePython=savedPython.content;
  for(const [input, expected] of [['49','Kaldı'],['50','Geçti'],['51','Geçti']]){
    const result=python(gradePython,input+'\n');
    assert.equal(result.status,0);
    assert.ok(result.output.endsWith(expected+'\n'));
  }
  await loadFlow([out('-7 % 3'),out('"True and False"'),{t:'if',c:'True',a:[comment],b:[comment]}],[{i:'',o:'2\nTrue and False'}],[{name:'f',params:'',body:[comment]}]);
  const lines=[...fid('code').children].map(line=>line.textContent).join('\n');
  assert.match(lines,/if True:\n    # Yorum\n    pass/);
  assert.match(lines,/def f\(\):\n    # Yorum\n    pass/);
  const result=python(lines);
  assert.equal(result.status,0,result.errors);
  assert.equal(result.output,'2\nTrue and False\n');
  fid('tr').click();await tick();assert.match(fid('tsum').textContent,/1 \/ 1/);

  await loadFlow([{t:'in',v:'x',ty:'int'},out('x')],[{i:'3.7',o:'3'}]);
  const integerCode=[...fid('code').children].map(line=>line.textContent).join('\n');
  assert.match(python(integerCode,'3.7\n').errors,/ValueError/);
  fid('tr').click();await tick();assert.match(fid('tl').textContent,/Bir tam sayı/);
  const before=fid('code').textContent;
  readFile(f,'fi','{"prog":[],"funcs":[{}]}','bozuk.json');await tick();
  assert.equal(fid('code').textContent,before);
  assert.match(fid('con').textContent,/Dosya açılamadı/);

  await loadFlow([{t:'arr',v:'a',m:'repeat',s:'3',e:'7'},out('a[-1]'),out('1 < 2 < 3')],[{i:'',o:'7\nTrue'}]);
  assert.match(fid('code').textContent,/\[7\] \* 3/);
  fid('tr').click();await tick();assert.match(fid('tsum').textContent,/1 \/ 1/);
  await loadFlow([{t:'set',v:'',e:'12'},out('read_global()'),out('[] * 1000000000')],[{i:'',o:'12\n[]'}],[{name:'read_global',params:'',body:[{t:'ret',e:'x'}]}]);
  const parity=await download(f,'dp');
  assert.equal(python(parity.content).output,'12\n[]\n');
  fid('tr').click();await tick();assert.match(fid('tsum').textContent,/1 \/ 1/);
  f.dispatchEvent(new f.MessageEvent('message',{source:f,data:{kind:'algoritma-tema',palette:{bg:'#101827',dark:true}}}));
  assert.equal(f.document.documentElement.style.getPropertyValue('--bg'),'#101827');

  readFile(f,'fi',savedProject.content,savedProject.name);await tick();fid('tr').click();await tick();
  assert.match(fid('tsum').textContent,/3 \/ 3/);
  outer.window.close();a.close();f.close();
  assert.deepEqual(errors.map(error=>error.message),[]);
  console.log('PASS: navigation, preserved frames, 14 themes, both workspaces, 3 lessons, legacy imports, invalid-file recovery and Python comparisons.');
})().catch(error=>{console.error(error);process.exitCode=1});

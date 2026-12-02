import { createApp, h, ref, shallowRef } from 'vue';
import ConfigProvider from 'ant-design-vue/es/config-provider';
import Select from 'ant-design-vue/es/select';
import Card from 'ant-design-vue/es/card';
import Button from 'ant-design-vue/es/button';
import themeAlgorithms from 'ant-design-vue/es/theme';
import trTR from 'ant-design-vue/es/locale/tr_TR';
import algorithmHtml from './algorithm.html';
import flowchartHtml from './flowchart.html';
import expressions from './expressions.txt';
import workspaceTheme from './workspace-theme.txt';
import workspaceStyle from './workspace-style.txt';

const root = document.documentElement;
const source = document.getElementById('preview');
const select = source.querySelector('#tema');
const groups = Array.from(select.querySelectorAll('optgroup'), group => ({
  label: group.label,
  options: Array.from(group.querySelectorAll('option'), option => ({
    label: option.textContent,
    value: option.value,
  })),
}));
const available = new Set(groups.flatMap(group => group.options.map(option => option.value)));
const darkThemes = new Set(['gece', 'grafit', 'morötesi', 'yesil-ekran']);
const cards = Array.from(source.querySelectorAll('.card'), card => {
  const title = card.querySelector('h2');
  const sample = card.querySelector('.code,.flow');
  return {
    title: title.textContent,
    id: title.id,
    intro: card.querySelector('p').textContent,
    sample: sample.outerHTML,
    action: card.querySelector('summary').textContent,
    explanation: card.querySelector('details p').textContent,
  };
});
const introduction = source.querySelector('.intro').innerHTML;
const preferenceKey = 'algoritma-ve-akis-tema';
let storedTheme;
try {
  storedTheme = localStorage.getItem(preferenceKey);
} catch {}
const requestedTheme = new URLSearchParams(location.search).get('tema');
const currentTheme = ref([requestedTheme, storedTheme, 'sinif'].find(theme => available.has(theme)));
const design = shallowRef();
const installedThemeColor = document.querySelector('meta[name="theme-color"]');
const installPrompt = shallowRef(null);
const hasManifest = Boolean(document.querySelector('link[rel="manifest"]'));
if (hasManifest && window.isSecureContext && 'serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt.value = event;
  });
  window.addEventListener('appinstalled', () => { installPrompt.value = null; });
  navigator.serviceWorker.register('./sw.js').catch(error => {
    console.warn('Çevrimdışı önbellek hazırlanamadı.', error);
  });
}
async function showInstallPrompt() {
  const event = installPrompt.value;
  if (!event) return;
  installPrompt.value = null;
  try {
    await event.prompt();
  } catch (error) {
    console.warn('Kurulum istemi açılamadı.', error);
  }
}

let palette;
const frames = new Map();
const csp = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; form-action 'none'; base-uri 'none'">`;
function workspace(html, engine = '') {
  return html.replace(/<head>/i, () => '<head>' + csp)
    .replace('</head>', () => '<style>' + workspaceStyle + '</style></head>')
    .replace('<script>', () => '<script>' + engine + '\n')
    .replace('</body>', () => '<script>' + workspaceTheme + '</script></body>');
}
const views = [
  { id:'', label:'Ana Sayfa' },
  { id:'algoritma', label:'Algoritma Editörü', html:workspace(algorithmHtml) },
  { id:'akis-diyagrami', label:'Akış Diyagramı Tasarımcısı', html:workspace(flowchartHtml,expressions) },
];
const readView = () => views.find(view => '#' + view.id === location.hash)?.id ?? '';
const currentView = ref(readView());
function sendTheme(frame) {
  frame?.contentWindow?.postMessage({kind:'algoritma-tema',palette},'*');
}
window.addEventListener('hashchange', () => {
  currentView.value = readView();
  requestAnimationFrame(() => {
    document.getElementById(currentView.value ? 'baslik-' + currentView.value : 'ana-baslik')?.focus();
  });
});

function applyTheme(theme, persist = false) {
  if (!available.has(theme)) return;
  root.dataset.theme = theme;
  currentTheme.value = theme;
  const styles = getComputedStyle(root);
  const read = name => styles.getPropertyValue(name).trim();
  palette = Object.fromEntries(['bg','surface','text','muted','line','accent','on','flow','node','decision','radius'].map(key => [key,read('--' + key)]));
  if (installedThemeColor) installedThemeColor.content = palette.bg;
  palette.dark = darkThemes.has(theme);
  palette.controlRadius = Math.min(10,Number.parseInt(palette.radius,10)) + 'px';
  for (const frame of frames.values()) sendTheme(frame);
  design.value = {
    algorithm: darkThemes.has(theme) ? themeAlgorithms.darkAlgorithm : themeAlgorithms.defaultAlgorithm,
    token: {
      colorPrimary: read('--accent'),
      colorTextLightSolid: read('--on'),
      colorText: read('--text'),
      colorTextSecondary: read('--muted'),
      colorBgBase: read('--bg'),
      colorBgContainer: read('--surface'),
      colorBgElevated: read('--surface'),
      colorBorder: read('--line'),
      borderRadius: Number.parseInt(read('--radius'), 10),
      controlHeight: 36,
      fontSize: 15,
    },
    components: {
      Button: { primaryColor: read('--on') },
      Select: { optionSelectedBg: read('--flow'), optionSelectedColor: read('--text') },
    },
  };
  if (persist) {
    try {
      localStorage.setItem(preferenceKey, theme);
    } catch {}
  }
}

applyTheme(currentTheme.value);
createApp({
  setup() {
    return () => h(ConfigProvider, { theme: design.value, locale: trTR }, {
      default: () => [
        h('header', { class: 'bar' }, [
          h('div', { class: 'bar-inner' }, [
            h('div', { class: 'brand' }, ['Algoritma ve Akış', h('small', 'Ders Atölyesi')]),
            h('div', { class: 'theme-control' }, [
              h('label', { for: 'tema' }, 'Tema'),
              h(Select, {
                id: 'tema', value: currentTheme.value, options: groups,
                virtual: false, listHeight: 416,
                'aria-label': 'Tema',
                onChange: theme => applyTheme(theme, true),
              }),
              installPrompt.value ? h(Button, {type:'primary', onClick:showInstallPrompt}, {
                default:() => 'Uygulamayı yükle',
              }) : null,
            ]),
          ]),
          h('nav', { class:'app-nav', 'aria-label':'Çalışma alanları' }, views.map(view =>
            h('a',{href:'#'+view.id,'aria-current':currentView.value === view.id ? 'page' : undefined},view.label))),
        ]),
        h('main', {hidden:Boolean(currentView.value)}, [
          h('div', { class:'intro', innerHTML:introduction.replace('<h1>','<h1 id="ana-baslik" tabindex="-1">') }),
          h('div', { class: 'cards' }, cards.map(card =>
            h(Card, { key: card.id, class: 'card', role: 'region', 'aria-labelledby': card.id }, {
              default: () => [
                h('h2', { id: card.id }, card.title),
                h('p', card.intro),
                h('div', { class: 'sample', innerHTML: card.sample }),
                h(Button, {
                  type:'primary',
                  href:card.id === 'edit-title' ? '#algoritma' : '#akis-diyagrami',
                }, {default:() => card.id === 'edit-title' ? 'Editörü aç' : 'Tasarımcıyı aç'}),
              ],
            }),
          )),
        ]),
        ...views.slice(1).map(view => h('section', {
          key:view.id, class:'workspace', hidden:currentView.value !== view.id,
          'aria-labelledby':'baslik-' + view.id,
        }, [
          h('h1', {id:'baslik-' + view.id, class:'sr-only', tabindex:-1}, view.label),
          h('iframe', {
            title:view.label, srcdoc:view.html,
            sandbox:'allow-scripts allow-downloads allow-modals',
            ref:element => { if (element) frames.set(view.id,element); },
            onLoad:event => sendTheme(event.currentTarget),
          }),
        ])),
      ],
    });
  },
}).mount(source);

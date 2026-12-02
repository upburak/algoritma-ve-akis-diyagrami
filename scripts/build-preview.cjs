const { buildSync } = require('esbuild');
const { mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const { createHash } = require('node:crypto');

const html = readFileSync('src/preview.html', 'utf8');
const { outputFiles } = buildSync({
  entryPoints: ['src/theme-preview.js'],
  bundle: true,
  minify: true,
  platform: 'browser',
  format: 'iife',
  loader: { '.html': 'text', '.txt': 'text' },
  define: {
    'process.env.NODE_ENV': '"production"',
    __VUE_OPTIONS_API__: 'true',
    __VUE_PROD_DEVTOOLS__: 'false',
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false',
  },
  legalComments: 'inline',
  write: false,
});

const js = outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const stylesheet = readFileSync('node_modules/ant-design-vue/dist/reset.css', 'utf8');
const bundled = html
  .replace('<style>', () => '<style>' + stylesheet + '</style>\n<style>')
  .replace('<!-- preview-bundle -->', () => '<script>' + js + '</script>');

const pwaDirectory = 'outputs/pwa';
mkdirSync(pwaDirectory, { recursive: true });
writeFileSync('outputs/index.html', bundled);
writeFileSync(pwaDirectory + '/KURULUM.md', readFileSync('docs/KURULUM.md'));
for (const notice of ['LICENSE', 'THIRD_PARTY_NOTICES.txt'])
  writeFileSync(pwaDirectory + '/' + notice, readFileSync(notice));
const pwaHtml = bundled.replace('</head>', [
  '<link rel="manifest" href="./manifest.webmanifest">',
  '<link rel="icon" href="./icon-192.png" type="image/png">',
  '<link rel="apple-touch-icon" href="./icon-192.png">',
  '<meta name="theme-color" content="#faf6ef">',
  '</head>',
].join('\n'));
writeFileSync(pwaDirectory + '/index.html', pwaHtml);

const assets = ['manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
const version = createHash('sha256').update(pwaHtml);
for (const file of assets) {
  const data = readFileSync('src/pwa/' + file);
  version.update(data);
  writeFileSync(pwaDirectory + '/' + file, data);
}
const worker = readFileSync('src/pwa/sw.js', 'utf8').replace('__BUILD_VERSION__', version.digest('hex').slice(0, 16));
writeFileSync(pwaDirectory + '/sw.js', worker);

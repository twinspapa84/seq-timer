// 루트의 웹 파일(GitHub Pages가 서빙하는 그대로)을 www/ 로 복사한다.
// 안드로이드 앱은 www/ 를 웹 자산으로 감싸므로, 웹과 앱이 같은 화면을 쓰게 된다.
import { mkdir, readdir, copyFile, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const out = join(root, 'www');

// 웹으로 바로 서빙되는 파일들 (index.html, sw.js, 매니페스트, 아이콘)
const files = (await readdir(root)).filter(
  (f) => f === 'index.html' || f === 'sw.js' || f === 'manifest.webmanifest' || /^icon-.*\.png$/.test(f)
);

if (!files.includes('index.html')) {
  console.error('index.html 을 찾지 못했어요. 저장소 루트에서 실행해 주세요.');
  process.exit(1);
}

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const f of files) await copyFile(join(root, f), join(out, f));

console.log(`www/ 준비 완료: ${files.sort().join(', ')}`);

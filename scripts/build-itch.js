// 一键生成可上传至 itch.io / GitHub Pages / Netlify 的纯静态 HTML5 游戏包
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const pubDir = path.join(rootDir, 'public');
const outDir = path.join(rootDir, 'dist-itch');
const zipPath = path.join(rootDir, 'uno-arena-itch.zip');

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const file of ['game.js', 'client.js', 'style.css']) {
  fs.copyFileSync(path.join(pubDir, file), path.join(outDir, file));
}

// 移除静态包中对 /socket.io/socket.io.js 的请求，零 404 秒进离线 AI 模式
let html = fs.readFileSync(path.join(pubDir, 'index.html'), 'utf8');
html = html.replace(
  /<script src="\/socket\.io\/socket\.io\.js"[^>]*><\/script>/,
  '<script>window.__NO_SOCKET_SERVER__ = true;</script>'
);
fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');

if (fs.existsSync(zipPath)) fs.rmSync(zipPath, { force: true });

try {
  if (process.platform === 'win32') {
    execSync(
      `powershell -NoProfile -Command "Compress-Archive -Path '${outDir}\\*' -DestinationPath '${zipPath}' -Force"`,
      { stdio: 'inherit' }
    );
  } else {
    execSync(`cd "${outDir}" && zip -r "${zipPath}" .`, { stdio: 'inherit' });
  }
  console.log(`\n✓ itch.io HTML5 游戏包已生成: ${zipPath}`);
  console.log(`  静态目录亦已就绪: ${outDir}`);
} catch (e) {
  console.log(`\n✓ 静态文件已输出至 ${outDir}（可直接手动压缩上传至 itch.io）`);
}

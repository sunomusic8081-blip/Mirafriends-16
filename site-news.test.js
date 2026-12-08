import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const appDir=path.dirname(fileURLToPath(import.meta.url));
const source=file=>fs.readFileSync(path.join(appDir,file),'utf8');

test('Central de Notícias mantém LadyBlog e canais no mesmo destino de navegação',()=>{
  const app=source('site-app.jsx');
  assert.match(app,/\['news','Notícias',Newspaper\]/);
  assert.match(app,/page==='news'&&<NewsCenterPage/);
  assert.match(app,/Canais de notícias/);
  assert.match(app,/LadyBlog parceiro/);
});

test('área LadyBlog usa as capturas fornecidas e aponta para o site parceiro',()=>{
  const app=source('site-app.jsx');
  assert.match(app,/asset-ladyblog-home\.png/);
  assert.match(app,/asset-ladyblog-news\.png/);
  assert.match(app,/https:\/\/ladyblog\.xyz\//);
  for(const file of ['asset-ladyblog-home.png','asset-ladyblog-news.png']) assert.ok(fs.existsSync(path.join(appDir,file)),`asset ausente: ${file}`);
});

test('canais permitem criar, seguir e publicar com classificação e fonte',()=>{
  const app=source('site-app.jsx');
  for(const snippet of ["api('/api/news/channels'","/api/news/channels/${channel.id}/follow","/api/news/channels/${selectedChannel.id}/posts","/api/news/posts/${post.id}/like","/api/news/posts/${post.id}/comments","sourceUrl","postSpoiler"]) assert.ok(app.includes(snippet),`integração ausente: ${snippet}`);
  assert.match(app,/Notícia confirmada/);
  assert.match(app,/Rumor/);
  assert.match(app,/Teoria/);
  assert.match(app,/Opinião/);
});

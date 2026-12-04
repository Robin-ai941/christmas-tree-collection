const fs=require('node:fs');
const path=require('node:path');
const {deflateSync}=require('node:zlib');
const base=__dirname,root=path.dirname(base);
// WOFF is a lossless table container. This keeps every editable glyph, offline.
function woff(filename){
 const ttf=fs.readFileSync(filename),count=ttf.readUInt16BE(4),tables=[];let offset=44+count*20,totalSfnt=12+count*16;
 for(let i=0;i<count;i++){const record=12+i*16,tag=ttf.readUInt32BE(record),checksum=ttf.readUInt32BE(record+4),start=ttf.readUInt32BE(record+8),length=ttf.readUInt32BE(record+12);const original=ttf.subarray(start,start+length),compressed=deflateSync(original),data=compressed.length<length?compressed:original;tables.push({tag,checksum,length,data,offset});offset+=(data.length+3)&~3;totalSfnt+=(length+3)&~3;}
 const out=Buffer.alloc(offset);out.write('wOFF',0);out.writeUInt32BE(ttf.readUInt32BE(0),4);out.writeUInt32BE(offset,8);out.writeUInt16BE(count,12);out.writeUInt32BE(totalSfnt,16);out.writeUInt16BE(1,20);
 tables.forEach((t,i)=>{const r=44+i*20;out.writeUInt32BE(t.tag,r);out.writeUInt32BE(t.offset,r+4);out.writeUInt32BE(t.data.length,r+8);out.writeUInt32BE(t.length,r+12);out.writeUInt32BE(t.checksum,r+16);t.data.copy(out,t.offset);});return 'data:font/woff;base64,'+out.toString('base64');
}
const scriptFont=woff('C:/Windows/Fonts/KUNSTLER.TTF');
const handFont=woff('C:/Windows/Fonts/simkai.ttf');
const css=fs.readFileSync(path.join(base,'style.css'),'utf8');
const gift=`<div id="gift" aria-hidden="true"><svg viewBox="0 0 160 160"><defs>
<linearGradient id="front"><stop stop-color="#b3a1aa"/><stop offset=".45" stop-color="#d8c9d1"/><stop offset="1" stop-color="#a2929b"/></linearGradient>
<linearGradient id="side"><stop stop-color="#a998a3"/><stop offset="1" stop-color="#756972"/></linearGradient>
<linearGradient id="ribbon"><stop stop-color="#bb748e"/><stop offset=".45" stop-color="#efb8d0"/><stop offset="1" stop-color="#c487a3"/></linearGradient>
<radialGradient id="light"><stop stop-color="#fff"/><stop offset=".15" stop-color="#ffe4f4"/><stop offset=".45" stop-color="#e9a3d4" stop-opacity=".5"/><stop offset="1" stop-color="#ec75ca" stop-opacity="0"/></radialGradient>
<pattern id="pattern" width="13" height="12" patternUnits="userSpaceOnUse"><path d="M2 2c8 2 0 9 7 8M2 8c4-8 8 2 8-5" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width=".7"/></pattern>
</defs><g id="gift-light"><ellipse cx="80" cy="76" rx="150" ry="4" fill="url(#light)"/><circle cx="80" cy="75" r="95" fill="url(#light)"/></g>
<path d="M34 83 83 91 83 137 34 128Z" fill="url(#front)"/><path d="M83 91 126 83 126 128 83 137Z" fill="url(#side)"/>
<path d="M34 83 83 91 83 137 34 128Z M83 91 126 83 126 128 83 137Z" fill="url(#pattern)"/>
<path d="m53 86 12 2v46l-12-2Z m48 2 10-2v45l-10 2Z" fill="url(#ribbon)"/>
<g id="gift-lid"><path d="m31 70 48-10 50 10-47 10Z" fill="#dbccd5"/><path d="m31 70 51 10v16l-51-10Z" fill="#c0afb9"/><path d="m82 80 47-10v16L82 96Z" fill="#a997a3"/>
<path d="m31 70 48-10 50 10-47 10Z" fill="url(#pattern)"/><path d="m52 66 12-2 45 10-12 3Z M53 75l13 3v15l-13-3Z M99 64l12 3-48 10-12-3Z M100 77l11-2v16l-11 2Z" fill="url(#ribbon)"/>
<path d="M80 66C53 60 42 33 58 39c12 4 18 18 22 27Zm0 0c27-6 43-33 26-29-14 3-22 20-26 29Z" fill="none" stroke="#efc2d8" stroke-width="4"/><path d="m75 65 10-2 3 7-13 3Z" fill="#e0abc3"/>
</g></svg></div>`;
for(const config of [
 {id:'gold',file:'视频一-金色星海.html',title:'视频一 · 金色星海圣诞树',wishes:{title:'Merry Christmas'}},
 {id:'pink',file:'视频二-粉色圣诞树.html',title:'视频二 · 粉色粒子圣诞树',wishes:{title:'Merry Christmas',name:'亲爱的你',message:'圣诞快乐！\n但愿这个冬天，爱与好运同在，\n在无法预料的未来里，\n我们平安就好。\n祝眉目舒展，顺问冬安。'}}
]){
 const pink=config.id==='pink';
 const style=css.replace('SCRIPT_FONT',scriptFont).replace('HAND_FONT',pink?handFont:'');
 const html=`<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#000000"><title>${config.title}</title><style>${style}</style></head>
<body class="${config.id}"><div id="viewport"><main id="stage" aria-label="${config.title}"><canvas id="scene" aria-label="粒子圣诞树动画"></canvas>
<h1 id="heading">Merry Christmas</h1>
${pink?'<div id="code" aria-hidden="true"><div id="filename">noel.js</div><div id="code-lines"></div></div><div id="recipient"></div><div id="message"></div><div id="orb-flare"></div>'+gift:''}
<p id="fallback" hidden>当前浏览器无法启用 WebGL，请使用开启硬件加速的 Chrome 或 Edge。</p></main></div>
<nav id="controls" aria-label="动画控制"><button id="edit" title="E：修改文字">改文字</button><button id="replay" title="R：重播">重播</button><button id="pause" title="空格：暂停或播放">暂停</button><button id="fullscreen" title="F：全屏">全屏</button><button id="clean" title="H：恢复控制栏">纯净画面</button></nav><button id="restore">显示控制栏</button>
<dialog id="editor"><form id="form"><h2 class="form-title">修改${pink?'祝福':'标题'}</h2><button type="button" id="close" class="close" aria-label="关闭">×</button><label for="title-input">英文标题</label><input id="title-input" maxlength="40">
${pink?'<label for="name-input">送给谁</label><input id="name-input" maxlength="24"><label for="message-input">祝福文字</label><textarea id="message-input" rows="5" maxlength="180"></textarea>':''}
<p class="note">文字保存在当前浏览器。移动鼠标显示控制栏；按 H 切换纯净画面。${pink?'重播可观看礼盒开场和完整聚树过程。':''}</p><div class="form-actions"><button type="button" id="reset">恢复原视频文字</button><button type="submit">保存</button></div></form></dialog>
<script>const CONFIG=${JSON.stringify(config)},LIGHT_PATH=${pink?fs.readFileSync(path.join(base,'light-path.json'),'utf8'):'[]'};</script><script>${fs.readFileSync(path.join(base,'common.js'),'utf8')}</script><script>${fs.readFileSync(path.join(base,config.id+'.js'),'utf8')}</script></body></html>`;
 fs.writeFileSync(path.join(root,config.file),html);console.log(config.file,Buffer.byteLength(html));
}

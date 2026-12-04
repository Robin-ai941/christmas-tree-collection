/* Rendering and controls only. Each reference has its own geometry and timeline. */
window.Replica = (() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const defaults = CONFIG.wishes;
  const key = 'christmas-reference-' + CONFIG.id;
  let wishes = { ...defaults };
  try { wishes = { ...defaults, ...JSON.parse(localStorage.getItem(key) || '{}') }; } catch {}
  const stage = $('stage');
  let viewScale = 1;
  function resizeStage() { viewScale = Math.min(document.documentElement.clientWidth / 1280, document.documentElement.clientHeight / 720); stage.style.transform = `translate(-50%,-50%) scale(${viewScale})`; }
  addEventListener('resize', resizeStage); resizeStage();
  function updateText() { $('heading').textContent = String(wishes.title); if ($('recipient')) $('recipient').textContent = 'TO:' + String(wishes.name); if ($('message')) $('message').textContent = String(wishes.message); }
  updateText();
  const editor = $('editor');
  $('edit').onclick = () => { $('title-input').value = wishes.title; if ($('name-input')) $('name-input').value = wishes.name; if ($('message-input')) $('message-input').value = wishes.message; editor.showModal(); };
  $('close').onclick = () => editor.close();
  $('reset').onclick = () => { $('title-input').value = defaults.title; if ($('name-input')) $('name-input').value = defaults.name; if ($('message-input')) $('message-input').value = defaults.message; };
  $('form').onsubmit = event => { event.preventDefault(); wishes.title = $('title-input').value.trim() || defaults.title; if ($('name-input')) wishes.name = $('name-input').value.trim() || defaults.name; if ($('message-input')) wishes.message = $('message-input').value.trim() || defaults.message; try { localStorage.setItem(key, JSON.stringify(wishes)); } catch {} updateText(); editor.close(); };
  let elapsed = 0, paused = false, last = performance.now(), rotation = 0, targetRotation = 0, uiTimer;
  function showUI() { if (document.body.classList.contains('force-clean')) return; $('controls').classList.add('shown'); clearTimeout(uiTimer); uiTimer = setTimeout(() => { if (!$('controls').matches(':hover,:focus-within')) $('controls').classList.remove('shown'); }, 1700); }
  document.addEventListener('pointermove', showUI);
  $('controls').onpointerenter = () => clearTimeout(uiTimer);
  $('controls').onpointerleave = showUI;
  function pause(value) { paused = value; $('pause').textContent = value ? '播放' : '暂停'; }
  function replay() { elapsed = 0; targetRotation = 0; rotation = 0; pause(false); }
  $('pause').onclick = () => pause(!paused); $('replay').onclick = replay;
  async function fullscreen() { try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch {} }
  $('fullscreen').onclick = fullscreen;
  $('clean').onclick = () => { document.body.classList.add('force-clean'); $('controls').classList.remove('shown'); };
  $('restore').onclick = () => { document.body.classList.remove('force-clean'); showUI(); };
  addEventListener('keydown', e => { if (editor.open || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return; if (e.code === 'Space') { e.preventDefault(); pause(!paused); } if (e.key.toLowerCase() === 'r') replay(); if (e.key.toLowerCase() === 'e') $('edit').click(); if (e.key.toLowerCase() === 'f') fullscreen(); if (e.key.toLowerCase() === 'h') { document.body.classList.toggle('force-clean'); showUI(); } });
  let pointer;
  $('scene').onpointerdown = e => { pointer = { id: e.pointerId, x: e.clientX }; $('scene').setPointerCapture(e.pointerId); };
  $('scene').onpointermove = e => { if (!pointer || pointer.id !== e.pointerId) return; targetRotation += (e.clientX - pointer.x) * .006 / viewScale; pointer.x = e.clientX; };
  const release = e => { if (pointer?.id === e.pointerId) pointer = null; };
  $('scene').onpointerup = release; $('scene').onpointercancel = release; $('scene').onlostpointercapture = release;
  document.addEventListener('visibilitychange', () => { last = performance.now(); });

  function renderer(vertexBody, points) {
    const canvas = $('scene');
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) { $('fallback').hidden = false; throw Error('WebGL is unavailable'); }
    const half = gl.getExtension('OES_texture_half_float');
    const halfLinear = gl.getExtension('OES_texture_half_float_linear');
    const halfColor = gl.getExtension('EXT_color_buffer_half_float');
    const textureType = half && halfLinear && halfColor ? half.HALF_FLOAT_OES : gl.UNSIGNED_BYTE;
    function shader(type, source) { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; }
    function program(v, f) { const p = gl.createProgram(); gl.attachShader(p, shader(gl.VERTEX_SHADER, v)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); return p; }
    const particleProgram = program(`
      precision highp float;
      attribute vec3 aPosition,aColor; attribute vec4 aInfo;
      uniform float uTime,uRotation,uScale;uniform vec2 uHead;
      varying vec3 vColor; varying float vAlpha,vAngle,vStretch;
      const float TAU=6.28318530718;
      float smooth(float a,float b,float x){return smoothstep(a,b,x);}
      float rand(float x){vec3 p=fract(vec3(x)*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
      void emit(vec2 pixel,float size,vec3 color,float alpha,float angle,float stretch){
        gl_Position=vec4(pixel.x/640.-1.,1.-pixel.y/360.,0.,1.);
        gl_PointSize=clamp(size*uScale,1.,1024.);
        vColor=color;vAlpha=max(0.,alpha);vAngle=angle;vStretch=stretch;
      }
      void main(){${vertexBody}}
    `, `
      precision mediump float; varying vec3 vColor;varying float vAlpha,vAngle,vStretch;
      void main(){vec2 p=gl_PointCoord*2.-1.;p=mat2(cos(vAngle),-sin(vAngle),sin(vAngle),cos(vAngle))*p;p.y*=vStretch;
        float r=dot(p,p);if(r>1.)discard;
        float a=exp(-r*6.)*.7+exp(-r*55.)*.3;
        if(vStretch<0.)a=exp(-r*40.)*.25+exp(-abs(p.x)*20.-abs(p.y)*4.)*.85+exp(-abs(p.y)*20.-abs(p.x)*4.)*.85;
        gl_FragColor=vec4(vColor,a*vAlpha);}
    `);
    const quadVertex = 'attribute vec2 aVertex;varying vec2 vUV;void main(){vUV=aVertex*.5+.5;gl_Position=vec4(aVertex,0.,1.);}';
    const blurProgram = program(quadVertex, `precision mediump float;varying vec2 vUV;uniform sampler2D uImage;uniform vec2 uStep;void main(){vec3 c=texture2D(uImage,vUV).rgb*.227027;c+=(texture2D(uImage,vUV+uStep*1.384615).rgb+texture2D(uImage,vUV-uStep*1.384615).rgb)*.316216;c+=(texture2D(uImage,vUV+uStep*3.230769).rgb+texture2D(uImage,vUV-uStep*3.230769).rgb)*.070270;gl_FragColor=vec4(c,1.);}`);
    const compositeProgram = program(quadVertex, `precision mediump float;varying vec2 vUV;uniform sampler2D uImage,uGlow;uniform vec2 uTexel;void main(){vec3 c=texture2D(uImage,vUV).rgb*.88;c+=(texture2D(uImage,vUV+vec2(uTexel.x,0.)).rgb+texture2D(uImage,vUV-vec2(uTexel.x,0.)).rgb+texture2D(uImage,vUV+vec2(0.,uTexel.y)).rgb+texture2D(uImage,vUV-vec2(0.,uTexel.y)).rgb)*.03;c+=texture2D(uGlow,vUV).rgb*${CONFIG.id==='pink'?'.32':'.22'};c=vec3(1.)-exp(-c*${CONFIG.id==='pink'?'1.8':'1.05'});gl_FragColor=vec4(c,1.);}`);
    const data = new Float32Array(points), particleBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, particleBuffer); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const attributes = { pos: gl.getAttribLocation(particleProgram, 'aPosition'), info: gl.getAttribLocation(particleProgram, 'aInfo'), color: gl.getAttribLocation(particleProgram, 'aColor') };
    const uniforms = Object.fromEntries(['uTime', 'uRotation', 'uScale','uHead'].map(n => [n, gl.getUniformLocation(particleProgram, n)]));
    const quadBuffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
    function target() { const texture = gl.createTexture(), fbo = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, texture); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0); return { texture, fbo }; }
    const image = target(), blurA = target(), blurB = target(); let width, height, blurWidth, blurHeight;
    function resize() {
      width = Math.max(640, Math.min(2560, Math.round(1280 * viewScale * Math.min(devicePixelRatio || 1, 2)))); height = Math.round(width * 9 / 16); canvas.width = width; canvas.height = height; blurWidth = Math.round(width / 3); blurHeight = Math.round(height / 3);
      for (const [t,w,h] of [[image,width,height],[blurA,blurWidth,blurHeight],[blurB,blurWidth,blurHeight]]) { gl.bindTexture(gl.TEXTURE_2D, t.texture); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, textureType, null);gl.bindFramebuffer(gl.FRAMEBUFFER,t.fbo);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incomplete rendering target'); }
    }
    addEventListener('resize', resize); resize();
    function texture(texture, unit) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, texture); }
    function quad(p) { gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer); const attr = gl.getAttribLocation(p, 'aVertex'); gl.enableVertexAttribArray(attr); gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0); }
    return {
      count: data.length / 10,
      draw(t, r, head = [0,0]) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, image.fbo); gl.viewport(0,0,width,height); gl.clearColor(CONFIG.id === 'pink' ? .009 : 0, CONFIG.id === 'pink' ? .006 : 0, CONFIG.id === 'pink' ? .014 : 0,1); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(particleProgram); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE); gl.bindBuffer(gl.ARRAY_BUFFER,particleBuffer);
        for(const [attr,num,offset] of [[attributes.pos,3,0],[attributes.info,4,12],[attributes.color,3,28]]){gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,num,gl.FLOAT,false,40,offset);}
        gl.uniform1f(uniforms.uTime,t);gl.uniform1f(uniforms.uRotation,r);gl.uniform1f(uniforms.uScale,width/1280);gl.uniform2f(uniforms.uHead,head[0],head[1]);gl.drawArrays(gl.POINTS,0,data.length/10);
        gl.disable(gl.BLEND);
        for(const [dest,input,dx,dy] of [[blurA,image.texture,1/width,0],[blurB,blurA.texture,0,1/blurHeight]]){
          gl.bindFramebuffer(gl.FRAMEBUFFER,dest.fbo);gl.viewport(0,0,blurWidth,blurHeight);quad(blurProgram);texture(input,0);gl.uniform1i(gl.getUniformLocation(blurProgram,'uImage'),0);gl.uniform2f(gl.getUniformLocation(blurProgram,'uStep'),dx*2.0,dy*2.0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,width,height);quad(compositeProgram);texture(image.texture,0);texture(blurB.texture,1);gl.uniform1i(gl.getUniformLocation(compositeProgram,'uImage'),0);gl.uniform1i(gl.getUniformLocation(compositeProgram,'uGlow'),1);gl.uniform2f(gl.getUniformLocation(compositeProgram,'uTexel'),.65/width,.65/height);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      }
    };
  }
  let randomState = CONFIG.id === 'gold' ? 286194 : 835445;
  function random() { randomState = (Math.imul(randomState,1664525)+1013904223)|0;return (randomState>>>0)/4294967296; }
  function animate(render, state) {
    function frame(now) { const delta = Math.min(.25,(now-last)/1000);last=now;if(!paused&&!document.hidden)elapsed+=delta;rotation+=(targetRotation-rotation)*(1-Math.exp(-delta*5));render(elapsed,rotation);requestAnimationFrame(frame); }
    requestAnimationFrame(frame);
    window.replica = { seek(t) { elapsed=Math.max(0,t);render(elapsed,rotation); }, pause, replay, getState() {return {id:CONFIG.id,time:elapsed,paused,renderWidth:$('scene').width,renderHeight:$('scene').height,wishes:{...wishes},...state};} };
  }
  return { $, renderer, random, animate, get wishes(){return wishes;} };
})();

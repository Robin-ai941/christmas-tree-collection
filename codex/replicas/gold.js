(() => {
  'use strict';
  const {renderer,random,animate}=Replica, points=[],TAU=Math.PI*2;
  function add(x,y,z,kind,size,alpha,color,seed=random()){points.push(x,y,z,kind,seed,size,alpha,...color);}
  // First clip: a small smooth spiral tree; no layered pine branches or heart.
  for(let i=0;i<42000;i++){
    const t=random(),a=t*TAU*4.65,r=(1-t)*.88+.012;
    const width=(random()-.5)*(.065+.105*(1-t));
    const rr=r+(random()-.5)*.055;
    const bright=random();
    add(Math.cos(a)*rr,t*2.75+width,Math.sin(a)*rr,0,2.2+Math.pow(random(),5)*5.5,.12+random()*.25,bright>.64?[1,.93,.90]:[1,.73,.85]);
  }
  for(let i=0;i<24000;i++){
    const t=1-Math.pow(random(),.55),a=random()*TAU,r=(1-t)*.83*Math.pow(random(),.38);
    add(Math.cos(a)*r,t*2.75,Math.sin(a)*r,1,2.6+random()*3.5,.12+random()*.20,[.96,.76,.84]);
  }
  // The reference has a wide gold vortex with many concentric, broken trails.
  for(let i=0;i<105000;i++){
    const r=.72+Math.pow(random(),.68)*5.8,a=random()*TAU;
    const bands=.22+.78*Math.pow(.5+.5*Math.cos(r*21+a*1.9),4);
    const edge=Math.min(1,(6.5-r)/1.3);
    add(Math.cos(a)*r,-.10+(random()-.5)*.09,Math.sin(a)*r,2,1.6+Math.pow(random(),3)*4.2,bands*edge*(.38+random()*.61),random()>.6?[1,.91,.74]:[.93,.70,.45]);
  }
  for(let i=0;i<14500;i++){
    add(random()*1280,random()*720,random(),3,2.5+Math.pow(random(),4)*8,.35+random()*.6,random()>.2?[.91,.91,.89]:[1,.87,.65]);
  }
  // Five-point gold tree topper plus its halo and lens cross.
  for(let i=0;i<1400;i++){
    const a=random()*TAU,r=(.46+.54*Math.pow(.5+.5*Math.cos(a*5-Math.PI/2),5))*.088*Math.sqrt(random());
    add(Math.cos(a)*r,2.94+Math.sin(a)*r,0,4,1+random()*2.4,.55,[1,.95,.62]);
  }
  add(0,2.94,0,5,49,.12,[1,.82,.26]);add(0,2.94,0,5,22,.55,[1,.96,.65]);add(0,2.94,0,5,7,1,[1,1,.92]);
  add(0,0,0,5,43,.25,[1,.78,.33]);add(0,0,0,5,12,.9,[1,.95,.72]);
  for(let i=0;i<120;i++){const a=random()*TAU;add(Math.cos(a)*.11,2.94+Math.sin(a)*.11,0,4,1.4,.26,[1,.9,.55]);}
  const render=renderer(`
    float t=uTime,k=aInfo.x,s=aInfo.y,size=aInfo.z,alpha=aInfo.w;
    vec3 p=aPosition,c=aColor;float angle=0.,stretch=1.;vec2 q;
    float twinkle=.68+.32*sin(t*(1.8+s*3.)+s*500.);
    if(k<3.){
      float rot=uRotation+t*(k>1.5?.048:.12);
      if(k>1.5){float radius=length(p.xz);float a=atan(p.z,p.x)+rot+sin(radius*2.+t*.2)*.012;p.xz=vec2(cos(a),sin(a))*radius;}
      else p.xz=mat2(cos(rot),-sin(rot),sin(rot),cos(rot))*p.xz;
      float depth=8.7-p.z*.91+p.y*.28;
      float scale=970./depth;
      q=vec2(694.+sin(t*.4)*3.,499.)+vec2(p.x,-p.y*.94+p.z*.38)*scale;
      size*=8.7/depth;
      if(k>1.5){alpha*=3.8;size*=1.1;c*=vec3(1.,.83,.77);}
    }else if(k<3.5){
      // Short diagonal streaks and flakes fill the whole view in the first video.
      q=p.xy;q.x=mod(q.x+t*(5.+s*8.),1320.)-20.;q.y=mod(q.y+t*(12.+s*16.),760.)-20.;
      angle=-.55;stretch=1.3+s*2.5;size*=1.5;
      alpha*=(.5+.5*s)*1.35;
    }else{
      float depth=8.7+p.y*.28;
      q=vec2(694.+sin(t*.4)*3.,499.)+vec2(p.x,-p.y*.94)*970./depth;
      alpha*=.83+.17*sin(t*3.+s*9.);
      if(k>4.5)twinkle=1.;
    }
    emit(q,size,c,alpha*twinkle,angle,stretch);
  `,points);
  animate((t,r)=>render.draw(t,r),{particleCount:render.count});
})();

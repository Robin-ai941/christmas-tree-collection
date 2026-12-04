(() => {
  'use strict';
  const {renderer,random,animate,$}=Replica, points=[],TAU=Math.PI*2;
  function add(x,y,z,kind,size,alpha,color,seed=random()){points.push(x,y,z,kind,seed,size,alpha,...color);}
  // Motion measured from the reference at 30 fps; interpolate between measurements.
  function headAt(t){
    if(t<=LIGHT_PATH[0][0])return LIGHT_PATH[0].slice(1);
    if(t>=LIGHT_PATH[LIGHT_PATH.length-1][0])return LIGHT_PATH[LIGHT_PATH.length-1].slice(1);
    let index=0;while(index<LIGHT_PATH.length-2&&LIGHT_PATH[index+1][0]<t)index++;
    const a=LIGHT_PATH[Math.max(0,index-1)],b=LIGHT_PATH[index],c=LIGHT_PATH[index+1],d=LIGHT_PATH[Math.min(index+2,LIGHT_PATH.length-1)],u=(t-b[0])/(c[0]-b[0]);
    return [1,2].map(k=>.5*((2*b[k])+(-a[k]+c[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(-a[k]+3*b[k]-3*c[k]+d[k])*u*u*u));
  }
  // Pale, sparse canopy underneath explicit curved branch filaments.
  for(let tier=0;tier<9;tier++){
    const baseY=651-tier*59.2,R=227*(1-tier/9),H=112-tier*6.3;
    const count=Math.round(12500*(1-tier/11));
    for(let i=0;i<count;i++){
      const a=random()*TAU,radial=Math.pow(random(),.42),r=R*radial;
      const lobes=1+.037*Math.sin(a*11+tier*1.6)+.018*Math.sin(a*23+tier);
      const x=Math.cos(a)*r*lobes,z=Math.sin(a)*r*lobes;
      let y=baseY-H*Math.pow(1-radial,.82)+(random()-.5)*12;
      // Curved tips and a soft skirt keep the silhouette close to a real pine.
      y+=Math.pow(radial,6)*(3+4*Math.sin(a*11+tier));
      const bright=random(),color=bright>.55?[1,.96,1]:bright>.20?[1,.78,.91]:[.96,.52,.75];
      add(x,y,z,0,1.7+Math.pow(random(),5)*4.3,.20+random()*.42,color);
    }
    // Shared curves give the needles a direction instead of a uniform powder surface.
    for(let fiber=0;fiber<900;fiber++){
      const a=random()*TAU,r0=R*(.25+.66*Math.pow(random(),.6));
      const reach=(9+random()*25)*(0.5+R/360),tip=r0/R;
      const y0=baseY-H*Math.pow(1-tip,.82)+(random()-.5)*10;
      const fall=12+random()*25,spin=(random()-.5)*.12;
      const power=1.05+random()*1.2;
      for(let j=0;j<18;j++){
        const u=j/17,r=r0+u*reach,theta=a+Math.sin(u*Math.PI)*spin;
        const x=Math.cos(theta)*r,z=Math.sin(theta)*r;
        const y=y0+u*fall+Math.sin(u*Math.PI)*3;
        add(x,y,z,8,1.6+random()*1.3,power*(.8-.48*u),[1,.89,.96]);
      }
    }
    for(let i=0;i<48;i++){
      const a=random()*TAU,r=R*Math.pow(random(),.45),y=baseY-H*Math.pow(1-r/R,.82);
      add(Math.cos(a)*r,y,Math.sin(a)*r,9,12+random()*12,4+random()*4,[1,.98,1]);
    }
  }
  for(let i=0;i<19000;i++){
    const t=1-Math.pow(random(),.5),a=random()*TAU,r=222*(1-t)*Math.pow(random(),.34);
    add(Math.cos(a)*r,651-t*526,Math.sin(a)*r,0,2.0+random()*2,.13,[.9,.66,.79]);
  }
  // Broad, feathery pink ribbon: independent from the tree's needle geometry.
  for(let i=0;i<40000;i++){
    const t=random(),a=-t*TAU*6.15+.75,r=232*Math.pow(1-t,.92)+3;
    const fuzz=(random()+random()+random()-1.5)*6.0;
    add(Math.cos(a)*(r+fuzz),650-t*526+(random()-.5)*10,Math.sin(a)*(r+fuzz),1,2.4+Math.pow(random(),3)*5.0,.24+random()*.42,random()>.7?[1,.91,.97]:[1,.47,.75],t);
  }
  // Thin initial corkscrew and its scattering dust are a separate animation.
  for(let i=0;i<11000;i++){
    const born=.78+(i<4500?i/4500:random())*1.95,p=headAt(born),dust=i>=4500;
    add(p[0]+(dust?(random()-.5)*14:0),p[1]+(dust?(random()-.5)*16:0),born,2,dust?2.5:1.8,dust?.25:.95,[1,.66,.85]);
  }
  for(let i=0;i<26000;i++){
    const a=random()*TAU,r=Math.pow(random(),.6)*610;
    const ring=.25+.75*Math.pow(.5+.5*Math.cos(r*.052+a*2),5);
    add(640+Math.cos(a)*r,685+Math.sin(a)*r*.105,(random()-.5)*3,3,.8+Math.pow(random(),4)*3,ring*(.12+random()*.24),[.88,.48,.65]);
  }
  for(let i=0;i<8500;i++)add(random()*1280,random()*720,random(),4,1.5+Math.pow(random(),6)*5.0,.3+random()*.65,[.95,.90,.94]);
  for(let i=0;i<5000;i++){
    const t=random()*TAU,inside=random()>.16?(.2+.8*Math.sqrt(random())):1;
    const x=16*Math.pow(Math.sin(t),3)*2.17*inside;
    const y=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*2.17*inside;
    add(640+x,75+y,0,5,2.1+random()*2.4,.30+random()*.4,[1,.57,.77]);
  }
  // Light-head billboards, including a long pink flare.
  for(const [size,alpha,color] of [[160,.13,[1,.36,.70]],[78,.45,[1,.62,.84]],[36,.9,[1,.94,1]],[14,1,[1,1,1]]])add(0,0,0,6,size,alpha,color);
  add(640,687,0,7,640,.19,[1,.54,.74]);add(640,687,0,7,200,.55,[1,.88,.94]);
  const render=renderer(`
    float t=uTime,k=aInfo.x,s=aInfo.y,size=aInfo.z,alpha=aInfo.w;
    vec3 p=aPosition,c=aColor;vec2 q;float angle=0.,stretch=1.;
    float twinkle=.66+.34*sin(t*(1.+s*3.)+s*713.);
    if(k<.5||k>7.5){
      float rot=uRotation+t*.055;
      p.xz=mat2(cos(rot),-sin(rot),sin(rot),cos(rot))*p.xz;
      float level=clamp((651.-p.y)/535.,0.,1.);
      alpha*=.38+.62*pow(1.-level,.65);
      c*=vec3(1.,.87,.91);
      float formed=smooth(4.95+level*2.2,5.8+level*2.2,t);
      // Expanding annulus above five turbulent, hollow vortices. No filled discs.
      float upper=step(.77,rand(s*71.));
      float a=rand(s*119.)*TAU+t*.48;
      float n=floor(rand(s*103.)*5.);
      float ca=n*TAU/5.+t*.24;
      float rr=55.+pow(rand(s*17.),.53)*230.;
      vec2 vortex=vec2(cos(ca),sin(ca))*270.+vec2(cos(a),sin(a))*rr;
      float funnel=0.,hollows=1.,rimLight=0.;
      for(int i=0;i<5;i++){
        float ha=float(i)*TAU/5.+t*.24;
        float d=length(vortex-vec2(cos(ha),sin(ha))*270.);
        funnel+=65.*exp(-d*d/18000.);
        hollows*=smooth(54.,109.,d);
        rimLight=max(rimLight,exp(-(d-125.)*(d-125.)/1444.));
      }
      float thickness=(rand(s*47.)+rand(s*59.)-1.)*40.;
      vec2 disc=vec2(640.+vortex.x,450.+vortex.y*.2+funnel+thickness);
      float turbulence=.55+.45*sin(rr*.048+a*2.+t*2.);
      float earlyAlpha=(.55+rand(s*53.)*.85)*hollows*(.45+.55*turbulence)*(.5+1.7*rimLight);
      if(upper>.5){
        float major=mix(200.,510.,smooth(2.65,3.45,t));
        float tube=(rand(s*31.)+rand(s*37.)-1.)*22.;
        disc=vec2(640.+cos(a)*(major+tube),mix(320.,227.,smooth(2.8,3.5,t))+sin(a)*major*.15+thickness*.6);
        earlyAlpha=(.45+rand(s*41.)*.5)*(.3+.7*smooth(-.5,.8,cos(a)));
      }
      earlyAlpha*=1.-step(.45,rand(s*127.));
      float gathering=smooth(4.1,5.2,t);
      vec2 cloud=vec2(640.+(rand(s*113.)+rand(s*437.)+rand(s*231.)-1.5)*110.,395.+(rand(s*91.)+rand(s*257.)+rand(s*719.)-1.5)*140.);
      vec2 scattered=mix(disc,cloud,gathering);
      q=mix(scattered,vec2(640.+p.x, p.y+p.z*.13),formed);
      q.x+=sin(level*8.+t*1.3)*2.4*formed;
      alpha=mix(mix(earlyAlpha,.002,gathering),alpha,formed)*smooth(2.45,2.9,t);
      c=mix(vec3(1.,.66,.86),c,formed);
      size=mix(2.0+pow(rand(s*211.),3.)*4.8,size,formed);
      angle=.5-sign(p.x)*.6;stretch=1.0+rand(s*56.)*.6;
      if(k>8.5){
        float flash=pow(.5+.5*sin(t*(1.5+s)+s*217.),4.);
        size=aInfo.z;alpha=aInfo.w*flash*formed*mix(.4,1.,smooth(-90.,50.,p.z));c=vec3(1.,.98,1.);stretch=-1.;
      }
    }else if(k<1.5){
      float rot=uRotation+t*.055;
      p.xz=mat2(cos(rot),-sin(rot),sin(rot),cos(rot))*p.xz;
      q=vec2(640.+p.x,p.y+p.z*.13);
      alpha*=smooth(8.05+s*2.1,8.45+s*2.1,t)*mix(.20,1.3,smooth(-40.,80.,p.z));
      size*=1.25;
      angle=-.3;stretch=1.15;
    }else if(k<2.5){
      float age=max(0.,t-p.z);q=p.xy;
      q.x=640.+(q.x-640.)*(1.+age*.13);q.y+=age*155.;
      if(aInfo.w<.3){q.x+=sin(s*934.)*age*14.;q.y+=s*age*90.;}
      alpha*=smooth(p.z-.025,p.z,t)*exp(-age*.6)*(1.-smooth(3.1,4.3,t));
    }else if(k<3.5){
      q=p.xy;float a=t*.025;vec2 d=q-vec2(640.,685.);q=vec2(640.+d.x*cos(a)-d.y*sin(a),685.+d.y);
      alpha*=smooth(5.6,8.5,t)*1.4;
    }else if(k<4.5){
      q=p.xy; q.x=mod(q.x+t*(1.+s*3.),1300.)-10.;q.y=mod(q.y+t*(2.+s*3.),740.)-10.;
      alpha*=mix(.025,.65,smooth(7.,11.,t));
    }else if(k<5.5){
      q=p.xy;float b=1.+sin(t*2.)*.013;q=vec2(640.,75.)+(q-vec2(640.,75.))*b;
      alpha*=smooth(10.5,11.1,t);
    }else if(k<6.5){
      q=uHead;
      alpha*=smooth(.35,.6,t)*(1.-smooth(3.1,3.9,t));
      twinkle=1.;
    }else{
      q=p.xy;alpha*=smooth(6.,8.,t);stretch=15.;
    }
    emit(q,size,c,alpha*twinkle,angle,stretch);
  `,points);
  const codeLines=[
    {text:'// Christmas Eve',start:0,end:0},
    {text:'const tree = new Pine();',start:0,end:0},
    {text:'',start:0,end:0},
    {text:'const light = gift.open();',start:.12,end:.6},
    {text:'await light.spiral();',start:.8,end:1.4},
    {text:'const dust = light.scatter();',start:2.7,end:3.35},
    {text:'await dust.gather();',start:3.45,end:4.15},
    {text:'',start:4.2,end:4.2},
    {text:'tree.formFrom(dust);',start:4.8,end:5.8},
    {text:'',start:8.2,end:8.2},
    {text:'await dust.trace(ribbon);',start:8.3,end:9.1},
    {text:'tree.tip = heart(dust);',start:10.2,end:10.8},
    {text:'write("Merry Christmas");',start:11.0,end:11.8}
  ];
  const nodes=codeLines.map((line,i)=>{const el=document.createElement('div');el.className='code-row';const num=document.createElement('span');num.className='line-number';num.textContent=i+1;const content=document.createElement('span');content.className='code-content';el.append(num,content);$('code-lines').append(el);return {el,content,last:''};});
  function highlight(node,text){
    node.replaceChildren();
    const chunks=text.split(/(\/\/.*|"[^"]*"|\b(?:const|await|new)\b|\b(?:Pine|heart|write|formFrom|spiral|scatter|gather|trace)\b)/g);
    for(const part of chunks){const s=document.createElement('span');s.textContent=part;if(part.startsWith('//'))s.className='comment';else if(part.startsWith('"'))s.className='string';else if(/^(const|await|new)$/.test(part))s.className='keyword';else if(/^(Pine|heart|write|formFrom|spiral|scatter|gather|trace)$/.test(part))s.className='function';node.append(s);}
  }
  function updateOverlay(t){
    let current=0;
    codeLines.forEach((line,i)=>{const n=nodes[i];const visible=t>=line.start;const progress=line.end<=line.start?1:Math.max(0,Math.min(1,(t-line.start)/(line.end-line.start)));const text=line.text.slice(0,Math.ceil(progress*line.text.length));n.el.style.visibility=visible?'visible':'hidden';if(visible)current=i;if(text!==n.last){highlight(n.content,text);n.last=text;}});
    nodes.forEach((n,i)=>n.el.classList.toggle('current',i===current));
    const titleProgress=Math.max(0,Math.min(1,(t-11.5)/1.35));$('heading').style.clipPath=`inset(0 ${(1-titleProgress)*100}% 0 0)`;
    $('recipient').style.clipPath=`inset(0 ${Math.max(0,1-(t-12.9)/.8)*100}% 0 0)`;
    const msg=String(Replica.wishes.message);const progress=Math.max(0,Math.min(1,(t-13.7)/3.5));const shown=msg.slice(0,Math.ceil(progress*msg.length));if($('message').textContent!==shown)$('message').textContent=shown;
    const gift=$('gift'),fall=Math.max(0,Math.min(1,(t-.55)/.9)),scale=1-Math.max(0,Math.min(1,(t-.9)/.65))*.66;
    gift.style.transform=`translate(-50%,-50%) translateY(${fall*280}px) scale(${scale})`;
    gift.style.opacity=t<4.5?String(1-Math.max(0,Math.min(1,(t-.7)/.8))):String(Math.max(0,Math.min(1,(t-5.6)/1.3)));
    $('gift-lid').style.transform=`translateY(${-Math.sin(Math.min(1,t/.8)*Math.PI)*29}px)`;
    $('gift-light').style.opacity=String(Math.max(0,Math.sin(Math.min(1,t/1.1)*Math.PI)));
  }
  animate((t,r)=>{const head=headAt(t);render.draw(t,r,head);updateOverlay(t);const flare=$('orb-flare');flare.style.left=head[0]+'px';flare.style.top=head[1]+'px';flare.style.opacity=String(Math.max(0,Math.min(1,(t-.4)*3))*Math.max(0,Math.min(1,(3.8-t)*2))*.4);},{particleCount:render.count});
})();

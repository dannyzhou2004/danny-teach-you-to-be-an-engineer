(window.SOFTSTAT = window.SOFTSTAT || {}).ch9 = {
  '最大的实部': '左右位置：管消得快慢', '最大的虚部大小': '上下高度：管晃得快慢'
};
(() => {
  const { values, stat, quiz, lessonStep, line3, xyRange }=ControlLesson;
  const ideal=Ctl.motor(), slow=Ctl.series(ideal,Ctl.tf([1],[.1,1]));
  const zero=Ctl.series(ideal,Ctl.tf([.25,1],[1]));
  const models=[ideal,slow,zero];
  const colors=['blue','gold','red'];
  const names=['理想测量','传感器 0.1 s','加实零点 −4'];
  const maxK=18;
  const paths=models.map(g=>Ctl.rootLocus(g,{max:maxK,special:[.5,2,12]}));
  const poles=(i,K)=>Ctl.roots(Ctl.add(models[i].den,models[i].num.map(c=>K*c)));
  const trace=(points,color='blue',dash)=>({points,color,dash});
  const branch=(b,color,dash)=>trace(b.map(z=>[z.re,z.im]),color,dash);
  const mark=(x,y,color='red')=>({x,y,color});
  const use=[
    ['根轨迹','改油门力度时，闭环的摆动方式会跟着变。','给不同增益留下极点脚印，能看清变化的方向。',['汽车定速从小补偿调到大补偿时比较回摆。','小电机把 K 从 1 调到 4，横坐标仍为 −1。']],
    ['相角检查','先找得到候选点，再按它需要的增益试车。','用开环各箭头的角度与长度判断一个点是否在轨迹上。',['先判断这个调节力度有没有可能让车速按预期摆动。','试验点 −1+j√3 在理想测量下对应 K=2。']],
    ['手画骨架','靠每次重解整条多项式，很难先说清点往哪去。','先画实轴段、分离点、远处方向和穿越处，再与数值轨迹叠在一起。',['调车速响应前，先从几个标志点判断变化趋势。','带测量惯性时，在 K=12 验证虚轴交点。']],
    ['零点和慢极点','加一个环节既会改变零极点，也可能改变稳定边界。','与原轨迹重叠比较，找到新分支靠近或远离虚轴的范围。',['速度表过慢时，比较同样补油力度下回摆如何变化。','为小电机比较实零点 −4 与测量极点 −10。']],
    ['按阻尼选增益','抵达目标快，还要把峰值与稳定余量纳入选择。','用一条阻尼射线选边界，再用时域响应确认。',['定速恢复时既要快，也别把车速推得太高。','若要求阻尼比至少 0.5，核对 K=2 的超调约 16.3%。']]
  ];
  M3D.story('gain-in-space',{
    title:'把每次调增益的脚印堆起来',cam:{th:.34,ph:.51},
    steps:[
      lessonStep('先在平面上放两个起点','增益为零时，两个点在哪里？',
        '把 s 平面铺平，实轴沿左右，虚轴沿前后。给定负反馈，闭环特征式为 D+KN=0。K 为零时只剩 D=0。蓝点从原点开始，金点从 −2 开始。',
        '两个点先站在地面上，一个在 0，一个在 −2。增益停在 0，它们还没走。',
        '开环极点是增益为零处的起点。',use[0],{note:'地面上的前后方向表示虚部，竖着的高度是增益 K。',ks:'转钮停在零，点还在起点。'}),
      lessonStep('一点一点加，先在实轴会合','哪个增益对应两点在 −1 见面？',
        '每加一点 K，把新的根放到同一增益层。两根先沿实轴靠近，K=0.5 时在 −1 重合。这个点满足特征式与对 s 求导的式子同时为零。两条空间线的脚印先在实轴上。',
        '蓝点往左走，金点往右走。增益到 0.5 时，两点在 −1 碰到一起。',
        '两根并为重根的位置叫分离点。',use[0],{g:quiz('两点在 −1 碰到一起时，虚部是多少？',['非零','为零','无法读出'],1,'两点仍在实轴上。'),gs:{q:'两点碰到一起时，离地面那条横线有多高？',o:['很高','就在横线上','看不出'],why:'两点这时还在同一条横线上。'},ks:'两点先靠近，再会合。'}),
      lessonStep('继续升高，往相反方向分开','两个点左右坐标还会变吗？',
        '超过分离增益后，共轭根分别向正、负虚部走。理想测量的二阶分母实部固定为 −1。提高 K 使两点离横轴更远，于是同一指数衰减速度下，振荡周期变短。',
        '再加大，两点一上一下分开，左右不再挪。所以晃得更快，收小的快慢不变。',
        '从上看可见同一实部上的一对脚印。',use[2],{note:'蓝金仅标记分支，点的高度代表增益，不代表时间响应的幅度。',ks:'点上下分开，晃得更快。'}),
      lessonStep('换成一只慢表','额外一根分支从哪里来？',
        '把时间常数 0.1 s 的传感器加到原回路，开环新增极点 −10。随 K 提高，前两根分离后向右弯。K=12 时两根同时抵达虚轴，虚部为 ±√20。继续提高，实部为正。',
        '换上慢表，两个点分开后往右拐。K = 12 时碰到中线，指针一直来回摆。',
        '用含测量动态的轨迹重判稳定边界。',use[3],{g:quiz('慢表闭环 K 从 12 再往上加，这一对点往哪边？',['向右','向左','消失'],0,'共轭对的实部变成正。'),gs:{q:'装着慢表，K 从 12 再加大，这两个点往哪走？'},note:'慢表是具有自身惯性的测量环节。',qs:'换上慢表，脚印有什么变化？',ks:'点跨过中线，就收不住了。'}),
      lessonStep('先选阻尼边界，再回到曲线','在理想测量轨迹上，哪一层对应阻尼比 0.5？',
        '在 s 平面从原点向左上和左下画 60° 射线。负实轴与射线的夹角余弦为 0.5。理想测量轨迹穿过射线时，K=2，首峰超调约 16.3%。把候选增益带回时域还要检查额外的约束。',
        '从地面中心斜着画两条线，当作“别晃太狠”的界线。点走到线上时增益约 2，再回指针看冲过多少。',
        '射线筛出候选增益，时域再核对峰值。',use[4],{note:'阻尼射线是针对这一对极点；其他极点和零点也可能影响真实超调。',qs:'晃得不太狠的界线在哪？',ks:'地图上挑一档，再看指针冲多少。'})
    ],
    build(W){
      const palette=[0x72b5ff,0xffcb71,0xf78580];
      const paths3=palette.map(c=>line3(W,c,250)), feet=palette.map(c=>line3(W,c,250));
      const axes=[line3(W,0x8292a8,2),line3(W,0x8292a8,2),line3(W,0x8292a8,2)];
      const rulers=[line3(W,0x67d9a8,2),line3(W,0x67d9a8,2)];
      const pins=palette.map(c=>{
        const mesh=W.add(new W.T.Mesh(new W.T.SphereGeometry(.095,16,12),new W.T.MeshBasicMaterial({color:c})));
        mesh.onBeforeRender=()=>{
          mesh.material.color.setHex(c);
          if(W.mode==='soft')mesh.material.color.multiplyScalar(.47);
        };
        return mesh;
      });
      let index,time,sx,span;
      function paint(){
        const k=span*(time/6), source=paths[index===3?1:0].branches;
        source.forEach((b,j)=>{
          const at=b.filter(z=>z.K<=k);
          const next=b[Math.min(b.length-1,at.length)], last=at.at(-1), u=next.K>last.K?(k-last.K)/(next.K-last.K):0;
          const tip={re:last.re+(next.re-last.re)*u,im:last.im+(next.im-last.im)*u,K:k};
          const coords=(z,y)=>[sx*z.re,y,.37*z.im];
          paths3[j].draw([...at,tip].map(z=>coords(z,2.4*z.K/span)));
          feet[j].draw([...at,tip].map(z=>coords(z,0)));
          pins[j].position.set(...coords(tip,2.4*k/span));
        });
        W.hud(M3D.rows([['增益 K',U.f(k,2)],['观察','地面投影与当前高度']]));
      }
      return {
        step(i){
          index=i;time=0;sx=i===3?.28:.88;span=[.001,.5,4,14,2][i];
          const low=i===3?-3.5:-2.3;
          axes[0].draw([[low,0,0],[.67,0,0]]);
          axes[1].draw([[0,0,-1.85],[0,0,1.85]]);
          axes[2].draw([[0,0,0],[0,2.56,0]]);
          paths3.forEach((o,j)=>{o.line.visible=feet[j].line.visible=pins[j].visible=j<(i===3?3:2);if(!pins[j].visible){o.draw([]);feet[j].draw([]);}});
          rulers.forEach((o,j)=>{
            o.line.visible=i===4;o.draw([[0,0,0],[-1.85*sx,0,(j?1:-1)*.37*1.85*Math.sqrt(3)]]);
          });
          W.extent=[[low,.72],[-.12,2.7],[-1.95,1.95]];
          W.label('re','实部',[.66,0,-.08]);
          W.label('im','虚部',[.09,0,1.8]);
          W.label('k','高度：增益 K',[.08,2.58,0]);
          if(i===0)pins.forEach(p=>{if(p.visible)W.pop(p,1.2);});
          if(i===4)W.label('zeta','阻尼边界',[-1.1,0,1.0]);
          paint();
        },
        update(dt){if(dt>0&&index){time=(time+dt)%6;paint();}}
      };
    }
  });

  function handData(i,st){
    const s=i?[-10,-2,0]:[-2,0], step=st;
    const traces=[],marks=s.map(x=>mark(x,0,'blue'));
    if(step>=1){
      traces.push(trace([[-2,0],[0,0]],'gold',[5,3]));
      if(i)traces.push(trace([[-14,0],[-10,0]],'gold',[5,3]));
    }
    if(step>=2){
      const x=i?-4:-1;
      marks.push(mark(x,0,'gold'));
      if(i){
        traces.push(trace([[x,0],[0,4*Math.sqrt(3)]],'mut',[6,4]),trace([[x,0],[0,-4*Math.sqrt(3)]],'mut',[6,4]));
      } else traces.push(trace([[x,-6],[x,6]],'mut',[6,4]));
    }
    if(step>=3)marks.push(mark(paths[i].breaks[0].s,0,'red'));
    if(step>=4&&i)marks.push(mark(0,Math.sqrt(20)),mark(0,-Math.sqrt(20)));
    if(step>=4)traces.push(...paths[i].branches.map(b=>branch(b,'blue')));
    return {traces,marks};
  }
  const texts=[
    ['先放开环极点 0、−2，开环没有有限零点。','地面先放两个起点：0 和 −2。'],
    ['在两根之间试一点，右边只剩一个实极点，所以是轨迹段。','两点先沿它们之间的直线靠近。'],
    ['两条分支沿 ±90° 到远处；交点为两极点实部平均 −1。','看虚线的朝向。两点从 −1 一前一后分开。'],
    ['将 K 写成 −s(0.5s+1)，斜率在 −1 处为零，算得 K=0.5。','两点在 −1 会合，转钮读 0.5。'],
    ['闭环二阶分母的 s 项恒正。K>0 时没有非零虚轴穿越；与逐点求根叠合。','不断加力会晃得更快，这个理想模型的两个点仍在左边。']
  ];
  const sensorTexts=[
    ['开环起点 0、−2、−10。三根分支都要跟踪。','慢表加入后，脚印多了 −10 这个起点。'],
    ['右边开环实点数为奇数的区间为 (−2,0) 与 (−∞,−10)。','中间两点之间可以走，最左边那个也会继续往左走。'],
    ['三条渐近方向是 180°、±60°；它们从实轴 −4 出发。','三条虚线从 −4 指向远处，给很大增益时的走向。'],
    ['实轴分离点由 dK/ds=0 得到；−0.945 在有效实轴段，K≈0.451。','走在中间的两个点约在 −0.945 碰到一起。'],
    ['K=12 时两点在 ±j√20。用实算足迹检验骨架；曲线并不沿虚线全程直走。','两个点最后碰到中线；这次的增益边界是 12。']
  ];
  function anglePoint(el,read,change) {
    const xr=[-5,1.5], yr=[-3.5,3.5];let F;
    const view=U.canvas(el,Ctl.complexHeight,({ctx,w,h})=>{
      const {x,y,z}=read();
      F=Ctl.equalFrame(ctx,{x:43,y:20,w:w-61,h:h-56},{xr,yr,xlabel:'实部',ylabel:'虚部', equal:true,axes0:true});
      const starts=z?[-2,0,-4]:[-2,0];
      F.clip();
      starts.forEach((a,i)=>{
        const c=colors[i], end=F.X(x), bottom=F.Y(y), yy=F.Y(0);
        U.text(ctx,i===2?'○':'×',F.X(a),yy,U.C[c],'center',16,700);
        U.arrow(ctx,F.X(a),yy,end,bottom,U.C[c],1.7);
      });
      U.dot(ctx,F,x,y,U.C.ink,4);F.unclip();
    });
    const cv=view.cv;
    cv.setAttribute('aria-label',$t('试验点，用鼠标拖动或按方向键'));
    cv.tabIndex=0;cv.style.touchAction='none';
    const set=(x,y)=>change(Math.max(xr[0],Math.min(xr[1],x)),Math.max(yr[0],Math.min(yr[1],y)));
    const shift=e=>{
      if(!F)return;
      const r=cv.getBoundingClientRect();
      set(F.xAt(e.clientX-r.left),F.yAt(e.clientY-r.top));
    };
    cv.addEventListener('pointerdown',e=>{cv.focus();cv.setPointerCapture(e.pointerId);shift(e);});
    cv.addEventListener('pointermove',e=>{if(cv.hasPointerCapture(e.pointerId))shift(e);});
    cv.addEventListener('keydown',e=>{
      const d={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowDown:[0,-.1],ArrowUp:[0,.1]}[e.key];if(!d)return;
      e.preventDefault();const p=read();set(p.x+d[0],p.y+d[1]);
    });
    return view;
  }

  Course.chapter({
    id:'ch9',n:9,lite:true,t:'根轨迹（进阶）',de:'Wurzelortskurve',s:'增益从零往上加，沿着极点的脚印选参数',
    h:'根轨迹 · 进阶，可以跳过',
    lede:['改变比例增益，闭环的极点会移动。先看每个增益留下的脚印，之后再用实轴段、分离点、渐近线和虚轴交点做一张手绘地图。最后用地图筛选增益，与电机的实算曲线互相核对。',
      '补油力度调大以后，车速可能晃得更快，也可能收不住。根轨迹就是把每一档力度的结果画成脚印。'],
    open:{q:['理想测量时，把小电机的比例增益从 1 调到 4，两个极点一定会更往左吗？','把电机的增益从 1 调到 4，图上两个点会往左走吗？'],
      o:['会，点一定更靠左','不会，只在同一条竖线上分开','两个点都回到横线上'],a:1,
      ans:['归一特征式为 s²+2s+2K，K>0.5 时两根的实部均为 −1。虚部分别从 ±1 变成约 ±2.65 rad/s，进一步改变的是周期。',
        '两档下两点都停在 −1 这一列，只是上下从 1 分到约 2.65。所以晃得更快，收小的快慢没变。'],
      can:['怎样只看增益的脚印读出极点走向？','怎样用试验点的相角和幅值反算 K？','怎样先用阻尼射线选档，再在时域验收？']},
    kp:['根轨迹脚印和条件','手绘骨架与分离点','新增零极点与模型','按阻尼选择增益'],
    pre:['ch3','ch5','ch6','ch7'],story:'gain-in-space',
    intu:{p:[
      ['根轨迹把不同 K 下特征式的根都画到同一张 s 平面。一次选定 K 就得到一整组极点。比如 K = 1 时，−1 + j 和 −1 − j 同时出现。换到 K = 4，这一对才移到 −1 ± j√7。图上保留了各档的路径。',
       '力度一变，回路的脾气就变，图上的点跟着搬家。点越靠左消得越快，越高晃得越快。'],
      ['角度的依据是负反馈特征方程。要让回路有一个模态，开环在试验点必须是负实数，增益 K 只改变长度。第 3 章的复数乘法给各零点的角度之和；分母相除，再扣去各极点的角度。',
       '把每一档的点连起来，就是一张拧旋钮的地图。点跑到中线右边，就收不住了。']
    ],why3:[use[0][0],[use[0][1],'力度一改，晃动的样子也跟着改。'],[use[0][2],'先看脚印，就知道往大拧会走向哪里。'],use[0][3]]},
    eq:[
      ['D(s)+K N(s)=0 ⇔ G(s)=−1/K','G=N/D 是去掉正比例增益后的开环，D、N 是分母和分子多项式，K>0，s 是试验的复数；改成右式时排除 G 无定义的点。'],
      ['∠G=(2m+1)π，K=1/|G|','m 为任意整数，∠G 为总相角，|G| 为复数模长；只有通过相角检查后才把倒数解释为增益。'],
      ['σ_a=(Σp−Σz)/(n−m)，θ_k=(2k+1)π/(n−m)','p、z 是开环极点和零点，n、m 是各自个数；k 从 0 数到 n−m−1，σ_a 是实轴交点，θ_k 是渐近方向。'],
      ['ζ=−Re(s)/|s|','ζ 是阻尼比，Re(s) 是实部；左半平面共轭点到原点的射线与负实轴夹角的余弦。']
    ],
    w:[
      {title:'1 · 先拖增益，再看脚印怎样连起来',ui:'ctls / plot / stats',lite:{ctl:['K']},
        guess:quiz('把 K 从 1 拖到 4，两个红点会往左走吗？',['会，越走越左','不会，只上下分开','会往右跑'],1,['理想测量下 K > 0.5 时实部恒为 −1。','两点都停在 −1 这一列，只是上下从 1 分到约 2.65。']),
        how:['每个档位都按特征式逐点求根。蓝、金两线分别连起邻近分支，看红点是本档的极点。先把增益留在 0，再慢拖到 0.5 两侧。',
          '从 0 慢慢往上拖。两个红点先靠近，过了 0.5 就上下分开。'],
        after:['红点显示的是这一档的根，蓝、金线记录过去各档。两根在 −1 重合后分向虚部相反的方向；K=4 的实部仍为 −1。','红点是现在的位置，线是走过的路。上下越分越开，晃得越快；左右没动，收小的快慢不变。'],
        try:[['先试 K=0.5，再试 K=1 与 K=4。','先看到红点合一，然后看到上下位置变远。']],why3:use[0],
        init(ui){
          const s=U.controls(ui.ctls,ui.id,[{k:'K',label:'比例增益 K',min:0,max:6,step:.05,v:1}],refresh);
          const view=Ctl.plot(ui.plot,()=>({xr:[-3,1],yr:[-3.6,3.6],xlabel:'实部',ylabel:'虚部', equal:true,
            traces:paths[0].branches.map((b,j)=>branch(b.filter(z=>z.K<=s.K),colors[j])),
            marks:poles(0,s.K).map(z=>mark(z.re,z.im))}));
          function refresh(){
            view.redraw();const p=poles(0,s.K);
            U.stats(ui.stats,[stat('最大的实部',Math.max(...p.map(v=>v.re)),3),stat('最大的虚部大小',Math.max(...p.map(v=>Math.abs(v.im))),3)]);
          }
          refresh();
        }
      },
      {title:'2 · 拖一个试验点，看箭头是否合成反向',only:'hard',ui:'chips / plot / stats',
        how:['蓝、金箭头为开环极点到试验点的向量；加零点时红箭头参与分子。拖点或聚焦后用方向键移动，比较分子总角减分母总角。',
          '把试验点往上或往下拖。两支箭头跟着你移动，读数显示它们的总转角。试着把读数对到反向，再看这一点要求多大的力度。'],
        after:['相角为反向时，开环复数落在负实轴；只改正增益便可把大小凑成 1。相角未达到时，调大小也不会把它扭成反向。','先看合成后的箭头有没有指向正左方。增益只改长度，方向偏了，再调长短也对不准。'],
        try:[['回到理想测量，把点放在 −1+j1 附近。','两箭头角度约为 45° 和 135°，总角度等效反向，候选 K 约为 1。']],why3:use[1],
        init(ui){
          const p={x:-1,y:1,z:false};
          const view=anglePoint(ui.plot,()=>p,(x,y)=>{p.x=x;p.y=y;refresh();});
          function refresh(){
            view.redraw();
            const arcs=[-2,0,-4].map(a=>Math.atan2(p.y,p.x-a)*180/Math.PI);
            const theta=(p.z?arcs[2]:0)-arcs[0]-arcs[1], residual=Math.abs(((theta%360+360)%360)-180);
            const singular=[-2,0,...(p.z?[-4]:[])].some(a=>Math.hypot(p.x-a,p.y)<1e-5);
            const m=singular?null:Ctl.evalAt(models[p.z?2:0],p.x,p.y).mag;
            U.stats(ui.stats,[stat('来自 −2 的箭头',arcs[0],1,'°'),stat('来自 0 的箭头',arcs[1],1,'°'),
              ...(p.z?[stat('来自零点的箭头',arcs[2],1,'°')]:[]),
              {l:'离反向还差',v:singular?'正落在开环极点或零点':U.f(residual,1,'°')},
              {l:'候选增益',v:m&&residual<1.5?U.f(1/m,3):'先对准反向'}]);
          }
          U.chips(ui.chips,[{k:'none',label:'理想测量'},{k:'zero',label:'加实零点 −4'}],k=>{p.z=k==='zero';refresh();},'none');refresh();
        }
      },
      {title:'3 · 手画骨架，一层一层叠上去',only:'hard',ui:'chips / chips2 / plot / row',
        how:['第一排切换模型；第二排从起点逐步加实轴段、渐近线、分离点、虚轴穿越。最后的蓝线由直接求根得到，用来核对橙色骨架。',
          '先只看点从哪里出发，再看地面上哪一小段允许走。逐步加上远处方向和会合点；最后把实算的蓝线盖上，看看标出的地方有没有对齐。'],
        after:'渐近线只抓远处方向，蓝线中途不需要贴着它。出现不同零点或极点时，先重新数分支，别继续套前一张图。',
        try:[['选择慢表，盯着最后一格的虚轴。','两处红点在 ±j4.47 附近，依然能在数值足迹上找到。']],why3:use[2],
        init(ui){
          let type=0, step=0;
          const view=Ctl.plot(ui.plot,()=>({xr:type?[-15,2]:[-3,1.5],yr:[-6,6],xlabel:'实部',ylabel:'虚部', equal:true,...handData(type,step)}));
          function refresh(){view.redraw();const [a,b]=(type?sensorTexts:texts)[step];
            ui.row.innerHTML='<p class="hard">'+KIT.sub($t(a))+'</p><p class="soft">'+$t(b)+'</p>';}
          U.chips(ui.chips,[{k:'0',label:'理想测量'},{k:'1',label:'加慢表'}],k=>{type=+k;refresh();},'0');
          U.chips(ui.chips2,['起点','实轴段','渐近线','分离点','穿越与叠图'].map((label,i)=>({label,k:String(i)})),k=>{step=+k;refresh();},'0');
          refresh();
        }
      },
      {id:'root-compare',only:'hard',title:'4 · 加一个零点，或多一个慢环节',ui:'chips / ctls / plot / stats',
        how:['原理想轨迹保留蓝线，选中模型用红线和点标出。比较同样 K=4 时的根；增加传感器时间常数后，再检查它在 K=12 时在哪里。',
          '先把增益放在 4，换两种接法。再选慢表，把增益从 10 拖到 12、14。盯着最靠右的红点，看看它在哪一档碰到实部为零的竖虚线。'],
        after:'蓝线保留理想轨迹，红虚线是改接后的路径，红点只标当前这一组根。慢表在 K = 12 时有一对根压到虚轴上。金点只在加零点时出现，标出零点 −4。',
        try:[['选加入零点，比较 K=4 共轭实部与原值。','原值 −1；加零点后为 −2。']],why3:use[3],
        init(ui){
          let i=2;
          const s=U.controls(ui.ctls,ui.id,[{k:'K',label:'比例增益 K',min:1,max:16,step:.1,v:4}],refresh);
          const view=Ctl.plot(ui.plot,()=>({xr:i===1?[-14,2]:[-6.5,1],yr:[-6,6],xlabel:'实部',ylabel:'虚部', equal:true,traces:[
            trace([[0,-6],[0,6]],'mut',[3,3]),...paths[0].branches.map(b=>branch(b)),...paths[i].branches.map(b=>branch(b,'red',[5,3]))],
            marks:[...poles(i,s.K).map(p=>mark(p.re,p.im)),...(i===2?[mark(-4,0,'gold')]:[])]}));
          function refresh(){view.redraw();U.stats(ui.stats,[{l:'当前模型',v:names[i]},stat('理想模型最大实部',Math.max(...poles(0,s.K).map(p=>p.re)),3),stat('改接后最大实部',Math.max(...poles(i,s.K).map(p=>p.re)),3)]);}
          U.chips(ui.chips,[{k:'2',label:'加入零点 −4'},{k:'1',label:'加入慢表 0.1 s'}],k=>{i=+k;refresh();},'2');refresh();
        }
      },
      {title:'5 · 沿 0.5 阻尼射线选增益，再读首峰',only:'hard',ui:'ctls / plot + plot2 / stats',
        how:['左图两条橙色射线与负实轴夹 60°；右图是单位阶跃。先把点拖到与射线相交，再记增益、阻尼比和首峰。保持在射线内侧时 ζ≥0.5。',
          '先选一个不会晃得太过的区间。把两点拖到金线上，再看右图第一次冲过目标多少。继续加一点，比较有没有越过自己定下的界线。'],
        after:['理想测量时边界在 K=2，超调约 16.3%。若真机另有零点、传感器或饱和，都要用完整模型再验收。','这台电机配理想位置传感器时，K 调到 2，指针会多冲约 16%。换慢表或碰到出力上限，都得重新试。'],
        try:[['在 K=2 和 K=4 之间切换。','K=2 位于边界，K=4 的点在射线外侧且峰更高。']],why3:use[4],
        init(ui){
          const s=U.controls(ui.ctls,ui.id,[{k:'K',label:'比例增益 K',min:.55,max:5,step:.05,v:2}],refresh);
          let pts=[];
          const a=Ctl.plot(ui.plot,()=>({xr:[-3,1],yr:[-3.5,3.5],xlabel:'实部',ylabel:'虚部', equal:true,traces:[
            ...paths[0].branches.map(b=>branch(b)),trace([[-2,-2*Math.sqrt(3)],[0,0],[-2,2*Math.sqrt(3)]],'gold',[5,3])],
            marks:poles(0,s.K).map(p=>mark(p.re,p.im))}));
          const b=Ctl.plot(ui.plot2,()=>({xr:[0,7],yr:[0,1.48],ylabel:'转角 / rad',traces:[trace(pts),trace([[0,1],[7,1]],'gold',[5,3])]}));
          function refresh(){
            pts=Ctl.step(Ctl.feedback(Ctl.series(ideal,Ctl.gain(s.K))),{end:7,dt:.01});
            a.redraw();b.redraw();
            U.stats(ui.stats,[stat('阻尼比',1/Math.sqrt(2*s.K),3),stat('实算首峰超调',Ctl.responseMetrics(pts,1).overshoot,1,'%')]);
          }
          refresh();
        }
      }
    ],
    derive:[
      ['先写特征式，零增益才有起点','负反馈把回路式写成 1+KG=0。乘开得到 D+KN=0；令 K=0，剩 D=0，就是开环的极点。增益趋向很大时，把整式除以 K，能留在有限位置的根会趋近 N 的零点；多出的根走向无穷。'],
      ['到实轴选一点，先数右边的实点','从右边的实极点或实零点指向试验点时，箭头掉了半圈。左边的实点贡献零度；非实共轭点在实轴上成对抵消。相减和相加在半圈的奇偶上结果一样，所以右侧实零极点个数为奇数，该段可画。理想模型只有 −2 到 0；慢表模型另外有 −10 的左侧。'],
      ['到远处用渐近线定方向','远处看，每个因子的方向都近似相同。分母比分子多 n−m 个因子，净转角要满足奇数倍半圈的条件，所以有 n−m 条渐近线。用极点之和减去零点之和，再除以渐近线条数 n−m，就得到实轴交点；慢表例由 (0−2−10)/3 得 −4，方向为 60°、180°、300°。'],
      ['分开以后为什么沿竖线走','根之和只由特征式最高两项的系数决定。理想例 s² + 2s + 2K 的两根之和恒为 −2，与 K 无关，所以一对共轭根的实部只能都是 −1。慢表例 0.05s³ + 0.6s² + s + K 的三根之和恒为 −12：远处那个根从 −10 往左走多少，另一对就往右挪一半。K = 12 时远根到 −12，这一对正好到虚轴。加零点后分母次数只比分子高一，根之和随 K 改变，点就能整体向左移。'],
      ['分离点在哪里','沿实轴把增益写为 −D/N。两个相邻实根见面时，同一个 K 对应重根，因此该式的导数为零。理想例 K=−s(0.5s+1)，变化率 −s−1 在 s=−1 为零。慢表例由 s³+12s²+20s 和其导数得到约 −0.945；另一个导数零点要经过实轴段与正增益检查。'],
      ['过虚轴必须带回特征式','慢表例把 s 换成 jω，实部给 K−0.6ω²，虚部给 ω−0.05ω³。若 ω 非零，解得 ω²=20、K=12，与第 7 章劳斯表一致。理想二阶的虚部是 ω，非零频率不能使它为零。'],
      ['用阻尼射线回到参数','用理想闭环极点的实部 −1 和到原点的距离 √(2K) 得 ζ=1/√(2K)。要求 ζ≥0.5 时 K≤2。K>0 是渐近稳定的必要条件；若取 K 很小，还应检查到目标的等待时间。']
    ],
    ex:{t:'用阻尼门槛选最大的允许增益',stem:'理想测量的小电机，要求 ζ 至少 0.5。求可选的最大 K，并估计该档的超调。',
      sol:['先沿理想测量轨迹移动，对 K>0.5 的共轭段实部恒为 −1；到原点的距离为 √(2K)。',
        '阻尼边界对应 ζ=0.5，因此距离为 2，得到 K=2。射线向左侧是符合条件的共轭区域。',
        '带回分母 s²+2s+4，虚部大小 √3，首峰余量为 exp(−π/√3)，约 16.3%。用第五张图验证峰和初段时间。']},
    mis:[
      ['增益加大时，所有点往左移',['极点随整个特征式改变。理想电机形成一对共轭根后实部固定，慢表电机的共轭根实部还能变正。','力度调大以后，先看图上的脚印；沿竖线走与往右走会有不同结果。']],
      ['脚印画好了，指针冲多高也就定了',['只看一对极点不够：零点、慢环节和出力上限都会改变首峰，要回到时域实算。','地图只管走向。选好一档，还要让指针实际跑一次。']],
      ['渐近线就是整个轨迹',['渐近线只在高增益、相应分支远离原点时接近实际位置。','虚线只指远处的大方向，在刚分开的地方仍要看真实脚印。'],'hard'],
      ['幅值合适就一定在轨迹上',['同时检查反向条件；K 为正只能缩放，不能提供额外相角。','把箭头拉长或缩短，原来的指向不会因此改变。'],'hard']
    ],
    flow:[['先放起点','标出开环极点和有限零点','先记每条脚印从哪儿出发'],['画出骨架','实轴用奇偶；分离点、虚轴交点各自验算','找到点会合和跨中线的地方'],
      ['反查一个点','角度判是否属于轨迹，幅值求 K','先检查指向，再调到合适的大小'],
      ['筛选再核对','用阻尼射线定候选，跑实际阶跃','从地图选一档，再看指针是否超出限制']],
    refs:{cn:'自动控制原理介绍根轨迹、分离点和渐近线。',de:'Wurzelortskurve、Verzweigungspunkt、Asymptote。',en:'Root locus、breakaway point、asymptote。',
      diff:'本章负反馈且 K 为正，并用 s 表示复频率；部分德国教材记 p，根轨迹的角度检查仍一样。'},
    key:[['先拖出不同增益的脚印','w0'],['手绘骨架与数值叠图','w2'],['用阻尼射线查 K','w4']],
    sum:'正增益根轨迹从开环极点出发，满足反向相角并由幅值决定 K。用选出的闭环点回到时域检查。',
    sumS:'先拖出脚印，看点走到哪边。找到能接受的一档，再看看指针实际冲多高。',
    cheat:[['D+KN=0','每一档的极点'],['相角等效反向','正增益轨迹'],['K=1/|G|','角度合格后反查增益'],['ζ=0.5 的射线','相对负实轴 60°']],
    quiz:[quiz('根轨迹这张图画的是什么？',['每一档增益下那些点走过的路','指针角度随时间的变化','电机两端的电压'],0,'每一档力度对应一组点，连起来就是脚印。'),
      quiz('图上有个点跑到中线右边，说明什么？',['更稳了','会越晃越大','停得更快'],1,'左边的点对应会消下去，右边的会越来越大。'),
      quiz('理想测量时两根在哪一档会合？',['<b>K=0</b>','<b>K=0.5</b>','<b>K=4</b>'],1,'在 −1 处恰好为重根。'),
      {...quiz('把一个正比例增益加大，会给回路新增什么？',['幅值倍数','半圈相角','纯延时'],0,'正实数只缩放长度。'),hard:true},
      {...quiz('加入 <b>0.1 s</b> 传感器，闭环在哪档首次穿到虚轴？',['<b>K=2</b>','<b>K=4</b>','<b>K=12</b>'],2,'与第三阶劳斯表吻合。'),hard:true},
      {...quiz('带 0.1 s 传感器的回路，某一档第三个根在 −11。另一对根的实部是多少？',['−0.5','−1','+0.5'],0,'三根之和恒为 −12，所以这一对实部各是 (−12 + 11)/2 = −0.5。'),hard:true}]
  });
})();

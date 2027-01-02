(() => {
  const {quiz,lessonStep,box,line3,values,xyRange}=ControlLesson;
  const {traces:tr,stat,chips,listing,frameTable,timer}=DigitalLesson;
  const f=U.f, T=.1, a=Math.exp(-2*T), b=1-a;
  const speed=Ctl.speedDiscrete(T), first=Ctl.discreteResponse(speed,()=>1,11);
  const closed=Array.from({length:11},(_,k)=>1-a**k);
  const keys=['差分递推与延迟','Z 变换表与还原','脉冲传递函数','离散终值与复核'];
  const use=[
    ['差分递推','电脑只能隔一拍拿到一个新数，仍要追踪装置正在变化的状态。','用保存的上一拍和本拍命令递推出下一次要读到的量。',['计步器按时间片更新计数。','驱动器每 100 ms 更新一次模型中的转速估计。']],
    ['一拍存储','公式容易把眼前刚读的数和上一次留下的数混起来。','把延迟当作一个存数格，沿索引检查每一项来得早还是晚。',['每隔一拍把上一条通知递给下一个人。','数字滤波器用寄存器保存前一拍测量。']],
    ['变换表','逐项递推容易看见前几拍，却难以直接看出整串数。','用移位记号作代数运算，再查表还原几个简单数列。',['看每次轮询后还剩多少未处理的任务。','验证数字模型的暂态究竟每拍收小多少。']],
    ['脉冲传递函数','设备在更新命令的间隙仍然连续运动。','先确定保持方式，再从输入序列到输出采样序列建立模型。',['定速器两次更新间的油门维持原档。','伺服驱动按实际保持器建立位置离散模型。']],
    ['离散终值','序列的末端可能是常值，也可能一直轮流跳。','先检查相关极点，再用终值定理核对长时间采样。',['读每晚同刻的温度，先看有没有隔天摆动。','检验数字速度控制器在持续负载下的末误差。']]
  ];
  const show=[
    ['沿传送带看每次存数','第二只盒子，怎么拿到第一只刚才的值？',
      '左端从刚读到的值入列。每推进一拍，现有标签及内容向右挪一格；第 j 格保存 j 拍以前的数。柱高用同一比例表示保存值，时间由节拍标记。',
      '每响一声，整排盒子一起向右挪一格。看第二只盒子，里面是上一声的数。','每格把数往后留一拍。',use[1],
      {note:'灰色直线是传送带轨道，蓝柱实际表示盒内的数值。'}],
    ['先停一拍再往前送','这一拍的读数会立刻出现在下一只盒子里吗？',
      '入口写入与右侧取旧值发生在同一个节拍；同拍右手不能读刚覆盖的新值。搬动过程是两次采样之间的演示，变量读数在整数拍更新。',
      '刚读到的数还在入口，右边用的仍是上一声留下的。要送过去，得等下一声。','同时写入以前要先保留旧值。',use[1],
      {g:quiz('本拍第二格的数来自哪里？',['上拍第一格','本拍刚到最左的数','两数平均'],0,'每移动一格就晚一拍。')}],
    ['把上一拍的速度送回去','电机这次起步，为何已经有的一点速度还能留下来？',
      '下方蓝色折线从刚往右挪了一格的盒子取数，把已经测得的速度送回乘法块，以 a=e^(−0.2)≈0.819 加权；金线为新输入的份额 1−a。相加给下一拍刚读出的转速。时间常数为 0.5 s，T=0.1 s。',
      '上一拍的速度不会一下子消失，还留下约八成。再加上这 0.1 秒新添的一点，就是下一拍的速度。','上一拍保留值与新输入合成下一拍。',use[0],
      {note:'金路是新增速度、蓝路是保留下来的量，表里以 rad/s 读数。'}],
    ['第一次、第二次算同一个动作','前几格的差，为什么越来越小？',
      '恒定 1 的输入，每拍一律增加同一份 b。绝对速度越来越大，而没有达标的差每拍再乘 a。两个算术结果叠在后面的实测采样点上。',
      '每响一声，和目标的差只剩上次的约八成。所以越靠近目标，每次长得越少。','收掉的是还没有达到的差。',use[2],
      {g:quiz('把同一个命令继续保持，下一拍与目标的距离会怎样？',['比上一拍小','每次固定增加','总是翻倍'],0,'小于 1 的保留比例使距离逐拍收小。')}],
    ['把整串盒子的顺序保存下来','只靠一行记录，怎样知道哪个数属于哪一拍？',
      '记号 z⁻¹ 表示晚一拍，将整串写成 v₀+v₁z⁻¹+v₂z⁻²+…，每个指数标记相对第零拍的位置。正向换写只给编号，初值和保持模型仍要单独交代。',
      '把整串数抄下来，每个数旁边写上它是第几拍。一长串数就能当成一个整体来算。','系数装数，次数装拍号。',use[2],
      {ks:'数记大小，编号记先后。',note:'这里只用右边一直排下去的序列。这里先记住怎么用。'}]
  ];
  const conveyor=Array.from({length:12},(_,k)=>.2+(.18*(k%5)));
  M3D.story('z-conveyor',{
    title:'把上一拍留在看得见的格子里',cam:{th:.32,ph:.43},
    steps:show.map(a=>lessonStep(...a)),
    build(W){
      box(W,[4.35,.17,.75],0x52667d,[0,.15,0]);
      const holders=Array.from({length:7},()=>box(W,[.49,.14,.56],0x667c91,[0,.26,0]));
      const posts=holders.map(()=>box(W,[.28,1,.28],0x3972ad,[0,.3,0]));
      const route=line3(W,0x68a9ff,5), add=line3(W,0xffc15d,4);
      route.line.userData.nofit=add.line.userData.nofit=false;
      route.draw([[-1.31,.36,.30],[-1.31,.36,1.05],[-2.40,.36,1.05],[-2.40,.36,.02],[-2.22,.36,.02]]);
      add.draw([[-2.40,1.25,.45],[-2.40,.80,.45],[-2.40,.47,.45]]);
      const multiply=box(W,[.62,.31,.36],0x3268a0,[-1.31,.31,1.05]);
      const mixer=box(W,[.37,.34,.33],0xa67129,[-2.40,.31,.45]);
      const direction=line3(W,0x9cadbd,5);
      direction.draw([[-1.70,.29,-.53],[1.60,.29,-.53],[1.39,.29,-.44],[1.6,.29,-.53],[1.39,.29,-.62]]);
      let i=0,time=0;
      const at=(seq,k)=>seq[Math.min(seq.length-1,Math.max(0,k))];
      function paint(){
        const phase=Math.min(time/.95,10), k=Math.floor(phase), fraction=phase-k;
        const seq=i<2?conveyor:first;
        holders.forEach((h,j)=>{
          const index=k-j, old=seq[index]||0, x=-1.96+(j+fraction)*.65;
          const visible=x<2.11&&index>=0;
          h.visible=posts[j].visible=visible;
          h.position.x=x;posts[j].position.set(x,.34+.53*old,0);posts[j].scale.y=Math.max(.016,1.06*old);
          if(j<4)W.label('v'+j,visible?f(old,2):'',[x,.42+1.06*old,0],'dim');
        });
        W.hud(M3D.rows(i<2?[['节拍 k',String(k)],['眼前的盒子',f(at(seq,k),3)],['第二格 · 上一拍',k?f(at(seq,k-1),3):'—']]:
          [['节拍 k',String(k)],['已读速度',f(at(first,k),4)],['旧数留下',f(a*at(first,k),4)],['新份额',f(b,4)],['下一拍',f(a*at(first,k)+b,4)]]));
      }
      return {step(s){
        i=s;time=0;route.line.visible=add.line.visible=multiply.visible=mixer.visible=i>=2;
        W.extent=[[i>=2?-2.62:-2.26,2.26],[0,1.55],[-.65,1.25]];
        W.label('input','新数进带',[-2.2,1.32,-.39]);W.label('delay','向右晚一拍',[.67,.31,-.62]);
        if(i>=2){W.label('multiply','乘 0.819',[-.95,.30,1.22]);W.label('sum','加上新份额',[-2.40,1.38,.45],'cur');}
        if(i===4)W.label('powers','每向右一格，多晚一拍',[1.28,1.30,-.20]);
        paint();
      },update(dt){if(dt>0){time=(time+dt)%10.5;paint();}}};
    }
  });

  const cards=[
    {label:'单个脉冲',rule:'δ[k] ↔ 1',say:'第零拍到一份，之后始终是零。',fn:k=>k===0?1:0},
    {label:'单位阶跃',rule:'1[k≥0] ↔ 1/(1−z⁻¹)',say:'第一声起每一拍都给一份。',fn:()=>1},
    {label:'单位斜坡',rule:'kT ↔ T z⁻¹/(1−z⁻¹)²',say:'起步是零，往后每拍长同样多。',fn:k=>k*T},
    {label:'指数数列',rule:'aᵏ ↔ 1/(1−az⁻¹)',say:'第一拍为一，随后每拍乘同一个比例。',fn:k=>a**k},
    {label:'晚 n 拍',rule:'x[k−n] ↔ z⁻ⁿ X(z)，拍前补零',say:'在原串前面放三个空格，原来的每个数都推迟。',fn:k=>k>=3?a**(k-3):0},
    {label:'衰减正弦（进阶）',rule:'rᵏ sin(kθ) ↔ r sinθ z⁻¹/(1−2r cosθ z⁻¹+r²z⁻²)',
      say:'每拍转一点，同时把振幅缩小。',fn:k=>.83**k*Math.sin(k*Math.PI/3)}
  ];
  const pin=(k,y,color='gold')=>({x:k,y,color});
  function sticks(data,color='blue') {
    return data.map(([k,y])=>tr([[k,0],[k,y]],color));
  }
  function ticks(el,read,end=10){
    return Ctl.plot(el,()=>{
      const {seq=[],other=[],legend='样本值',bound=[0,1]}=read();
      return {xr:[-.52,end+.52],yr:xyRange([...seq,...other].map(points=>({points})),bound),xlabel:'拍号 k',ylabel:legend,
        xticks:Array.from({length:end+1},(_,k)=>k),traces:[...seq.flatMap(pts=>sticks(pts)),
          ...other.flatMap(pts=>sticks(pts,'gold'))],
        marks:[...seq.flatMap(pts=>pts.map(([k,y])=>pin(k,y,'blue'))),...other.flatMap(pts=>pts.map(([k,y])=>pin(k,y)))]};
    });
  }
  const clockCode=['old = v;','kept = a * old;','newPart = b * u;','v = kept + newPart;','record(v);'];
  const table=(seq,last)=>seq.slice(0,last+1).map((y,k)=>[k,f(k*T,1),f(y,4)]);
  function motorDirect(end){
    return values(end,t=>Ctl.motorHold({y:0,v:0},1,t).v,140);
  }

  Course.chapter({
    id:'ch16',n:16,lite:true,t:'差分方程与 Z 变换',de:'Differenzengleichung und Z-Transformation',
    s:'先用手推十拍，再把整串数变过去算回来',h:'上一拍的值，电脑从哪里拿到？',
    lede:[
      '从同一台指针电机的转速通道开始。用保持输入解第一拍，再用递推、存数格与变换表推出整串数。最后把同样的记号用在带保持器的电机位置模型。',
      '电脑每隔 0.1 秒看一眼电机的转速。只要记住上一次的数，就能算出下一次。'],
    open:{q:['电机刚启动，保持的输入为 1，第一拍转速为 0.1813 rad/s。下一拍命令相同，转速会再增加整整 0.1813 吗？','电机刚通电，0.1 秒后转到 0.18 rad/s。电压不变，再过 0.1 秒，会再多整整 0.18 吗？'],
      o:['会，每拍增加同样多','不会，已有速度留下一部分，再加同一份新输入','下一拍立即到 1'],a:1,
      ans:['τ=0.5 s、T=0.1 s，速度递推为 v[k+1]=a v[k]+(1−a)u[k]。代入上一拍 0.1813 和 u[k]=1，得到约 0.3297。',
        '不会。旧的 0.18 只能留下约八成，再添上同样的 0.18，合起来约 0.33 rad/s。'],
      can:['怎样逐拍手推再查曲线？','怎样让一串数晚一拍？','怎样在差分方程和 G(z) 之间来回改写？']},
    kp:keys,pre:['ch4','ch5','ch8','ch15'],story:'z-conveyor',
    intu:{p:[
      ['把时钟按在第 k 拍。先读 v[k]，再送出 u[k]。这份电压在接下来的 T 秒里保持不变，转速却一直在变。下次读到的才是 v[k+1]。把这三个数的关系写下来，就是本例的差分方程。',
        '电机的速度不会突然变。所以下一拍的速度，是旧速度留下的一大部分，加上这 0.1 秒新添的一点。'],
      ['先把 3、5、2 三个读数写成 3 + 5z⁻¹ + 2z⁻²，后面各拍都为零。乘 z⁻¹ 后变成 3z⁻¹ + 5z⁻² + 2z⁻³。按拍号读回来是 0、3、5、2。每个数都晚了一拍，数值本身没变。',
        '电脑要做的只是存一个数。下一拍把它原样拿出来用，它只是晚了一拍。']],
      why3:[use[1][0],[use[1][1],'刚读到的数和上一拍留下的数，很容易弄混。'],[use[1][2],'把“晚一拍”想成一个存数的格子。'],use[1][3]]},
    eq:[
      ['v[k+1]=a v[k]+b u[k]，a=e^(−T/τ)，b=1−a','τ=0.5 s，u[k] 在区间 [kT,(k+1)T) 保持。a 表示一拍后还留下多少原来的速度，b 表示向本拍目标靠近的比例。这里的直流增益取 1。'],
      ['X(z)=x[0]+x[1]z⁻¹+x[2]z⁻²+…','用拍前补零的序列理解延迟，z⁻¹ X(z) 整串向后移一拍。'],
      ['G(z)=b z⁻¹/(1−a z⁻¹)=b/(z−a)','这是转速零初值脉冲传递函数。写成后移或正幂形式时，分子与分母必须同步乘同一个 z 幂。'],
      ['终值 = lim_{z→1}(1−z⁻¹)Y(z)','这里的 Y 为有理式。先约分，再检查剩下的每个极点到原点的距离都小于 1。只检查 +1 这一点还不够，−1 也能让序列一直跳动。']
    ],
    w:[
      {title:'一行行走，手推十拍',lite:{chip:['0','2','3'],hide:['plot2']},
        guess:quiz('一直推到第 10 拍，速度大约是多少？',['1.81 rad/s，就是 10 个 0.18','约 0.86 rad/s','正好 1 rad/s'],1,['v[10]=1−a^{10}=1−e^{−2}≈0.8647，差项每拍乘 a，永远剩一点。','旧速度每拍都要打折，离 1 越近长得越少，10 拍到约 0.86。']),
        ui:'chips / row / plot + plot2 / stats',
        how:['每点一次“下一行”，高亮推进一行。只在执行第四行时写入新速度，第五行才将样本追加到表和图。左边是 0.1 s 的记录与淡色的连续对象参照；右边显示已经保存的样本，未完成的拍仍空着。最后到 k=10。','每点一次“走一拍”，表里多记一个速度，图上多一个点。点“到第十拍”，看点爬到哪里。'],
        after:['左图连续曲线用拍间保持的精确公式计算，在本实验输入始终为 1，因此没有更改油门的折点。右图每条竖线只是一支样本标记。第零拍为 0，第一至第五拍为 0.1813、0.3297、0.4512、0.5507、0.6321。',
          '虚线是电机真正的转速，蓝点是每一拍记下的数。点一直往上爬，爬得越来越慢。'],
        try:[['先读 k=0，再走完第一拍的五行。','只有记录行之后出现 k=1 的 0.1813。'],
          ['去第 5 拍，再继续走到 k=10。','先到约 0.6321，再到约 0.8647。多推几拍只会逐点接近 1。']],why3:use[0],
        init(ui){
          let k=0,line=-1,sent=0;
          const group=ui.row.appendChild(document.createElement('div'));group.className='ctl-code-table';
          const extra=group.appendChild(document.createElement('div'));
          const code=group.appendChild(document.createElement('div'));code.className='hard';
          const actual=motorDirect(1);
          const curve=Ctl.plot(ui.plot,()=>({xr:[0,1.04],yr:[-.08,1.08],ylabel:'实际速度 / (rad/s)',
            traces:[tr(actual,'mut',[5,4])],marks:first.slice(0,sent+1).map((y,j)=>({x:j*T,y,color:'blue'}))}));
          const snap=ticks(ui.plot2,()=>({seq:[first.slice(0,sent+1).map((y,j)=>[j,y])]}));
          function run(n){
            if(n===0){k=0;sent=0;line=-1;}
            else if(n===3){k=10;sent=10;line=4;}
            else{
              const jumps=n===2?5:1;
              for(let j=0;j<jumps;j++){
                if(sent===10)break;
                if(line===4){k=sent;line=0;}else line++;
                if(line===4)sent=k+1;
              }
            }
            refresh();
          }
          chips(ui.chips,['从头','下一行','走一拍','到第十拍'],run);
          function refresh(){
            const prior=k===10?9:k;
            listing(code,clockCode,line,[['旧 v · rad/s',line>=0?f(first[prior],4):'—'],
              ['保留项 · rad/s',line>=1?f(first[prior]*a,4):'—'],['输入贡献 · rad/s',line>=2?f(b,4):'—'],
              ['新 v · rad/s',line>=3?f(first[prior+1],4):'—']]);
            frameTable(extra,['k','时刻 / s','速度 / (rad/s)'],table(first,sent),sent);
            curve.redraw();snap.redraw();stat(ui.stats,[['已记录到第几拍',String(sent)],['该拍速度',f(first[sent],4,'rad/s')]]);
          }
          refresh();
        }},
      {title:'让一排格子向后挪',lite:{chip:['0','1','2'],hide:['row']},
        guess:quiz('晚两拍以后，原来第 1 拍那个 1.00，数值会变吗？',['不变，只是挪到第 3 拍','变小一半','变成 0'],0,['延迟只改编号：x[k−2] 在 k=3 时取原来的 x[1]。','晚一拍只是往后挪，里面的数没变。']),
        ui:'chips / row / plot / stats',
        how:['从同一输入串出发，点晚 0、1、2、3 拍。表格把位置固定，一次推进给每个成员增加一个拍号。蓝点为原来的记录，金点为延迟后的记录；两串数叠在一起时可先比较表格。','点“晚一拍”“晚两拍”，整串数向后挪。蓝点是原来的，金点是挪过的。'],
        after:['拍前为零是本章计算传递函数的约定。延迟后的每个旧数字仍是原来的值。这个存储操作给下一步的 z⁻¹ 记号提供含义。','金点的高矮和蓝点一样，只是晚到。空出来的最前面几格，先填零。'],
        try:[['选晚两拍，问原第 1 拍的值现在在第几拍。','它出现在第 3 拍，前两拍为空。']],why3:use[1],
        init(ui){
          const seq=[.2,1,.6,.35,.8,.24], idx=Array.from({length:10},(_,k)=>k), data=idx.map(k=>[k,seq[k]||0]);
          let n=1;
          const delayed=()=>idx.map(k=>[k,seq[k-n]||0]);
          const fig=ticks(ui.plot,()=>({seq:[data],other:[delayed()]}));
          chips(ui.chips,['原串','晚一拍','晚两拍','晚三拍'],i=>{n=i;refresh();},1);
          function refresh(){
            frameTable(ui.row,['拍号','原串','移动后'],idx.map(k=>[k,f(data[k][1],2),f(delayed()[k][1],2)]));
            fig.redraw();stat(ui.stats,[['第一份非零移到第几拍',String(n)]]);
          }
          refresh();
        }},
      {title:'六对小抄，点开就能看整串',only:'hard',ui:'chips / plot / row / stats',
        how:['先看整拍的非零位置及符号，再看它的 Z 式。第六档是进阶衰减正弦，含多个旋转自由度的数列只需认形状。所有公式为右侧序列、拍前零的写法。','点一下脉冲、阶跃或斜坡，就能看到十拍的数。比较哪一串一直长，哪一串越来越小，再试试晚到一会儿的那条。'],
        after:['Z 式的分母经常透露重复规律。把缺掉的初始项先补零，晚 n 拍只在整串上再乘一个 z⁻ⁿ。这里先记住怎么用。','想找第几拍，就看它的编号。第一格可以是零，也可以放一个数。先认出你熟悉的形状。'],
        try:[['对比“每拍乘一个数”和“晚 n 拍”。','晚到以后，头三个样本为零，接下来的形状与原指数序列相同。']],why3:use[2],
        init(ui){
          let i=0;
          const fig=ticks(ui.plot,()=>({seq:[Array.from({length:11},(_,k)=>[k,cards[i].fn(k)])]}));
          chips(ui.chips,cards.map(c=>c.label),j=>{i=j;refresh();});
          function refresh(){
            const c=cards[i], soft=document.createElement('p'), hard=document.createElement('p');
            ui.row.innerHTML='';soft.textContent=$t(c.say);hard.textContent=$t(c.rule);
            hard.className='hard';ui.row.appendChild(soft);ui.row.appendChild(hard);
            fig.redraw();stat(ui.stats,[['首拍',f(c.fn(0),3)],['第五拍',f(c.fn(5),3)]]);
          }
          refresh();
        }},
      {title:'变过去、拆开、查回来，叠回十拍',only:'hard',ui:'chips / plot + plot2 / row / stats',
        how:['左图按顺序显示输入、差分结果或拆出的两串分量。右图统一放手推的蓝点与还原的金点；按钮走到最后，核对每一拍相等。零初值是这一趟的起点。','先看持续加同一份的输入，再把刚才的结果拆成两条熟悉的数列。左边看到一直不变的那条，以及越来越小的那条。右边把它们合回去，看能不能长成原来那样。'],
        after:['由 V(z)=G(z)/(1−z⁻¹) 整理出 1/(1−z⁻¹)−1/(1−az⁻¹)。两份分别还原为 1 和 −aᵏ，代入 k=0 也正确。','一份总是一，另一份一开始扣得多，后来扣得越来越少。拼完后跟你刚手推的十拍一对，重合了。'],
        try:[['点“相加叠回”，观察显示的最大差。','只剩计算机的小数舍入误差；两种算法的单位和起拍完全相同。']],why3:use[2],
        init(ui){
          const start=Array.from({length:11},(_,k)=>[k,1]), explicit=closed.map((y,k)=>[k,y]);
          const made=first.map((y,k)=>[k,y]), tail=start.map(([k])=>[k,-(a**k)]);
          const stages=[
            ['用恒定输入手推','输入 U(z)=1/(1−z⁻¹)'],
            ['按存储关系整理','(1−az⁻¹)V(z)=b z⁻¹ U(z)'],
            ['拆成查得到的两份','V(z)=1/(1−z⁻¹)−1/(1−az⁻¹)'],
            ['还原并对回每一拍','v[k]=1−aᵏ']
          ];
          let i=0;
          const left=ticks(ui.plot,()=>({seq:[i===1?made:start],other:i>=2?[tail]:[]}));
          const right=ticks(ui.plot2,()=>({seq:[made],other:i===3?[explicit]:[]}));
          chips(ui.chips,['看输入','写成代数','拆两份','相加叠回'],j=>{i=j;refresh();});
          function refresh(){
            const [plain,equation]=stages[i], a1=document.createElement('p'), b1=document.createElement('p');
            ui.row.innerHTML='';a1.textContent=$t(plain);b1.textContent=$t(equation);b1.className='hard';
            ui.row.appendChild(a1);ui.row.appendChild(b1);
            const err=Math.max(...first.map((y,k)=>Math.abs(y-closed[k])));
            left.redraw();right.redraw();stat(ui.stats,[['第 5 拍速度',f(first[5],4)],['逐拍最大差',i===3?f(err,13):'待复核']]);
          }
          refresh();
        }},
      {title:'从一个系数到整串自己写',only:'hard',adv:true,ui:'row / plot',
        how:'对象仍为 0.5 s 转速环节，T=0.1 s，初始静止。先填保留量和 G(z) 的系数，再用递推填前五拍。每组要通过才显示新样本。',
        after:'把你写的 G(z) 乘回分母，输出系数的时移应与递推对应。五拍序列与手推的那张图重合。',
        try:[['试把输入项误写在同拍。','零拍速度会被误写成非零，漏掉了保持器需要一段时间才作用。']],why3:use[0],
        init(ui){
          let shown=0;
          const view=ticks(ui.plot,()=>({seq:[first.slice(0,shown+1).map((y,k)=>[k,y])]}),5);
          const c=(s,v,h)=>[s,v,.0006,h];
          timer(ui.row,[
            ['先写一拍保留系数。',[c('a',a,'由 T/τ=0.2 求 exp(−0.2)。')]],
            ['用 G(z)=B/(z−A) 表示，再恢复递推。',[c('A',a,'分母常数是 −a，按式中的 A 填正的保留系数。'),
              c('B',b,'分子来自输入贡献 1−a。')]],
            ['从零拍起手推，填写第 1–5 拍。',first.slice(1,6).map((y,i)=>c($t`第 ${i+1} 拍`,y,'先读上一拍，再加同样的输入贡献，保留足够小数。'))]
          ],n=>{shown=n===3?5:0;view.redraw();});
        }},
      {title:'给位置通道装上保持器，再比较两种串法',only:'hard',ui:'chips / plot + plot2 / stats',
        how:['同一 T=0.2 s。位置档的左图是电机连续转角，金点是按 G(z) 推出的采样值，右图为保持输入。串联档的左图是两个一阶惯性连续串联后再采样；金点是分别离散后、在两个环节之间也加保持器的结果。','让第一台装置连续地推第二台，中间不插电脑，再记录第二台的变化。另一次中间放一个存数器，让第二台每隔一拍收到新值。用同一个节拍比较，第一拍就有不同。'],
        after:['位置输出的离散分子有 z 与常数两个项，分母为 (z−1)(z−a)。串联反例两段时间常数都为 0.5 s，第一拍连续串联再采样约 0.0616，分别离散相乘则为 0。中间多出来的保持使第二段头一拍没有输入。','原来两个装置之间一直能传值。多插一个存数器，后面那台会等一拍才收到变化。两个办法用的零件相同，连接方式变了。'],
        try:[['先核对位置档第 1 拍，再切换串联档。','位置约 0.03516 rad。串联档能在两幅图找到不同的第一拍结果。']],why3:use[3],
        init(ui){
          const h=.2,end=2,pg=Ctl.motorDiscrete(h), one=Ctl.speedDiscrete(h), product=Ctl.series(one,one);
          const traces=[values(end,t=>Ctl.motorHold({y:0,v:0},1,t).y,160),
            values(end,t=>1-Math.exp(-2*t)*(1+2*t),160)];
          const valuesAt=[pg,product].map(q=>Ctl.discreteResponse(q,()=>1,11));
          let i=0;
          const p=Ctl.plot(ui.plot,()=>({xr:[-.05,end+.04],yr:xyRange([tr(traces[i])],[0,1]),ylabel:i?'第二段速度':'连续位置',
            traces:[tr(traces[i])],marks:valuesAt[i].map((y,k)=>({x:k*h,y,color:'gold'}))}));
          const q=Ctl.plot(ui.plot2,()=>({xr:[0,end],yr:[-.1,1.12],ylabel:i?'真正送入第二段的量':'保持输入',
            traces:i?[tr(values(end,t=>1-Math.exp(-2*t))),tr(Ctl.staircase(Ctl.discreteResponse(one,()=>1,11).map((y,k)=>[k*h,y])),'gold')]:
              [tr([[0,1],[end,1]],'gold')]}));
          chips(ui.chips,['位置与保持','连续串联或中间再采样'],j=>{i=j;refresh();});
          function refresh(){
            p.redraw();q.redraw();
            stat(ui.stats,[['连续模型第 1 拍',f(i?1-Math.exp(-.4)*1.4:pg.num[0],5)],
              ['离散模型第 1 拍',f(valuesAt[i][1],5)],['采样周期','0.2 s']]);
          }
          refresh();
        }},
      {title:'终值先问：末尾是安定还是轮流跳',only:'hard',ui:'chips / plot / stats',
        how:['比较 1−0.819ᵏ 与 1−(−1)ᵏ。第一串有稳定的差项，第二串还含 z=−1 的交替极点。只对第一串代入离散终值关系。','先选稳定收拢，再换成每拍轮流跳。一串能在最后落到一条线，另一串过多久也会交替。先看末尾是否真的安定。'],
        after:['先算 (1−z⁻¹)Y(z) 并约分。对这里的有理式，剩下的每个极点都必须严格在单位圆内，才能代入 z=1。第二串还剩 z=−1，直接代入得到的 1 只是两个交替值的平均数。','还在来回跳时，不管平均看起来像多少，最后都没有一个固定的值。'],
        try:[['切换两种尾巴，比较第 9、10 拍。','稳定的一档越来越接近 1，交替的一档是 2 和 0。']],why3:use[4],
        init(ui){
          let i=0;
          const fig=ticks(ui.plot,()=>({seq:[Array.from({length:11},(_,k)=>[k,1-(i?-1:a)**k])],bound:[0,2]}));
          chips(ui.chips,['逐拍收住','两值轮流跳'],j=>{i=j;refresh();});
          function refresh(){fig.redraw();stat(ui.stats,[['能否取终值',i?'不能':'可以，趋向 1'],['差项每拍倍率',i?'−1':'0.819']]);}
          refresh();
        }},
      ControlPractice.block('inverseZ','从 G(z) 还原差分方程，推到第五拍',use[3]),
      PulseLab.z
    ],
    derive:[
      ['先从连续动力学得到正确的一拍','转速满足 τv̇+v=u。每一拍内 u[k] 恒定，精确解是 u[k]+(v[k]−u[k])exp(−h/τ)，其中 0 ≤ h ≤ T。令 h=T 得 v[k+1]=a v[k]+(1−a)u[k]，a=exp(−T/τ)。T=0.1 s、τ=0.5 s 时 a≈0.81873。拍间用前式画连续转速，样本是精确曲线的点。'],
      ['为什么不能拿差商顶替导数','把 v̇ 换成 (v[k+1]−v[k])/T，得 a′=1−T/τ。T=0.1 s 时 a′=0.8，第一拍算出 0.2000，准确值是 0.1813，第五拍 0.6723 对 0.6321。T=1.2 s 时 a′=−1.4，递推每拍变号还越来越大，可电机本身很稳，准确的 a=e^{−2.4}≈0.0907 始终在 0 到 1 之间。指数式没有这个问题，因为拍内的导数一直在变，它把这段变化整段积分进去了。'],
      ['所有项先改到同一个拍号','将 v[k+1]=a v[k]+b u[k] 的 k 整体移一格，得 v[k]=a v[k−1]+b u[k−1]。输入在本拍开始作用，但采到的 v[k] 已经发生，因而同拍没有直接传递。初始历史不为零时，还要把历史作为单独的响应项，不能塞进零初值传递函数的分子。'],
      ['将移位变成普通乘法，再读出 G(z)','晚一拍的整串乘 z⁻¹。把 v[k−1]、u[k−1] 都乘上这一记号，得 (1−az⁻¹)V=bz⁻¹U。乘 z 可写 G=b/(z−a)。再按分母移回时域，就得到同一差分式。例如分母是 1 − 0.6z⁻¹ + 0.08z⁻²，左边就有 v[k] − 0.6v[k−1] + 0.08v[k−2]。解出本拍值时，移到右边的两项都要变号。'],
      ['不用十次手推也能得到这十拍','单位输入序列的 Z 式由表得到 1/(1−z⁻¹)。相乘后拆成单独阶跃减每拍乘 a 的一串。第一项任何 k 都为 1；第二项在 k=0 为 1，随着 k 增大缩小。它们的差是 1−aᵏ，与旧式递推正好同一串。欲用脉冲输入检查传函，可令只有第零拍 u[0]=1，之后都为零。'],
      ['位置通道把每一拍的速度面积也算进去','令 a=e^(−T/τ)，速度旧样本的面积系数为 τ(1−a)。位置增量为 τ(1−a)v[k]+[T−τ(1−a)]u[k]。消去 v 并用相同的保持，可以写出 G(z) 的分母 (z−1)(z−a) 和分子 [T−τ(1−a)]z+τ(1−a)−Ta。T=0.2 s 给出 (0.03516z+0.03078)/[(z−1)(z−0.6703)]。'],
      ['串联前先问中间信号是不是连续','两个 1/(0.5s+1) 连续串联，中间速度在第一拍就渐渐增加，第二段也立即有输入。单位阶跃在 h=T 的输出为 1−(1+2T)e^(−2T)。若把每一段单独做带保持器的离散模型再相乘，内部那一级只能在新拍收到前段的样本，第一拍没有输入。两个拓扑合起来都合法，差异只来自中间的采样与保持安排。'],
      ['离散终值在单位圆内查剩下的根','如果输出由稳态常数和绝对值小于 1 的衰减模态组成，乘上 1−z⁻¹ 后去掉常数的单位根，其他极点仍在圆内，才可代 z=1。z=−1 会隔拍反号，圆周其他点也可能持续周期变化。即使代数式子在 z=1 有有限极限，先完成稳定性检查。用 z=e^(sT) 可把连续指数模式对应到一拍倍率，下一章再展开。'],
      ['终值和时长各自独立验算','让相邻两拍相等：v=a v+b u，得 v=b u/(1−a)=u，单位输入下终值是 1，不经过任何变换。差项是 a^k=e^{−kT/τ}，小于 2% 要 k>19.6，即第 20 拍，也就是 2 s=4τ。和第 2 章连续系统的读法一致。']
    ],
    ex:{t:'从差分式反写脉冲传递函数',stem:'零拍前初值为零，y[k]=0.7y[k−1]+0.3u[k−1]。求 G(z)，写出 u[k] 为单位阶跃时第 0–5 拍。',
      sol:['上一拍写成 z⁻¹，移项得到 (1−0.7z⁻¹)Y=0.3z⁻¹U。',
        'G(z)=0.3/(z−0.7)。本拍输出只用到上一拍的输入。题设 u[−1] 和 y[−1] 都为零，所以 y[0]=0。',
        '反代递推得 0、0.3、0.51、0.657、0.7599、0.83193。用 1−0.7ᵏ 再核对最后两拍。',
        '差项极点为 0.7。乘掉单位阶跃的 +1 单根后可取终值 1。']},
    mis:[
      ['命令一改，这一拍读到的速度就跟着跳',['当前输出由拍前状态决定；计算出来的控制量在下个间隔内起作用。','这一拍读到的速度，是旧命令跑出来的。新命令要跑一段时间，下一拍才看得见。']],
      ['晚一拍，数值也会跟着变',['延迟只改编号，z⁻¹ 不改系数。','晚一拍只是往后挪一格，里面的数没变。']],
      ['脉冲传递函数就是把式子里的 s 换成 z',['零阶保持必须先按连续对象推进再采样；不同近似还会给不同极点。','先看装置在间隔里怎么走，再给拍号编号。'],'hard'],
      ['计算出一个终值就说明回路稳定',['未消掉的边界极点会产生交替或持续摆动；先查稳定条件。','等它真的不再来回跳，才谈最后停在哪。'],'hard']
    ],
    flow:[['先推一拍','写清输入保持与输出起点','拿旧数、乘、加'],['存一格','z⁻¹ 标一拍延迟','整串同向晚一格'],
      ['查表拆回','把几串熟样本做代数和','找恒定那串，再扣掉慢慢变小的那串'],['写完整模型','用连续保持响应求 G(z)','把每拍中间的实际动作也算进去']],
    refs:{cn:'差分方程、Z 变换、脉冲传递函数。',de:'Differenzengleichung、z-Transformation、Pulsübertragungsfunktion。',en:'Difference equation、Z-transform、pulse transfer function。',
      diff:'有的书把采样编号写 n，本课用 k。德文旧符号 z 还可能指扰动，本章 z 是变换变量，扰动继续记 d。'},
    link: [['想知道为什么：z 是怎么冒出来的','../变换小课/index.html#ch7']],
    key:[['把五行推到十拍','w0'],['小抄六对','w2'],['叠回十拍','w3']],
    sum:'固定的拍内保持先给出差分模型。z⁻¹ 记一拍延迟，查表拆回每拍读数并用原递推核对。',
    sumS:'记住上一拍的数，就能算出下一拍。晚一拍只是往后挪一格，数本身不变。',
    cheat:[['晚一拍 z⁻¹','拍前补零，整串推迟'],['1/(1−az⁻¹)','从第零拍起为 aᵏ'],
      ['b/(z−a)','新一拍由 a 倍旧输出与 b 倍旧输入合成'],['先查剩余根，再读终值','圆周上还在跳的点要另外看']],
    quiz:[quiz('这一拍刚下的新命令，什么时候能从速度读数里看到？',['立刻','下一拍','永远看不到'],1,'速度要走过一段时间才会变。'),
      quiz('上一拍的速度只能留下约 0.15，这 0.1 秒又新添 0.18。下一拍约是多少？',['0.15','0.33','0.36'],1,'0.15 加 0.18 得约 0.33。'),
      {...quiz('在零拍前补零时，乘一个 z⁻¹ 做什么？',['给每项延后一拍','给所有值乘 2','移动小数点'],0,'多一个幂就多晚一拍。'),hard:true},
      {...quiz('a=0.8、b=0.2，前一拍速度 0，前一拍输入 1。现在的速度是多少？',['0','0.2','1'],1,'先取保留项 0，再加新份额 0.2。'),hard:true},
      {...quiz('序列在 0 与 2 之间轮流跳，终值能读为 1 吗？',['能，因为平均是 1','不能，因为数列不收敛','能，因为它有界'],1,'长期平均与极限是两回事。'),hard:true}]
  });
})();

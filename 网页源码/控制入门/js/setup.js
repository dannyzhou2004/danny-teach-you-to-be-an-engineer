Course.setup({
  root: '../../',
  title: '控制入门', sub: '自动控制原理与计算机控制',
  accent: 'blue', softTip: '从开车定速看信号怎么传，数字跟着图走。',
  home: {
    kicker: '控制入门',
    h: '从定速巡航，到让电脑管电机',
    p: '先学反馈和电机建模，用复数、拉普拉斯变换和方框图算出响应。然后判断稳不稳、误差多大，用频率图看还剩多少余量，再用 PID、校正和串级做设计。后半讲电脑怎么管：采样、Z 变换、数字 PID，一直到大滞后和平衡车。一共二十章，另有一个可以随便试的实验台。',
    paths: [
      { t: '从反馈到变换', p: '建模、读极点、求时间曲线。', go: ['ch1', 'ch2', 'ch3', 'ch4'] },
      { t: '连续控制的性能', p: '化简闭环，再量响应、判稳和算误差。', go: ['ch5', 'ch6', 'ch7', 'ch8'] },
      { t: '从增益到频率', p: '追极点，拆波形，量回路裕度。', go: ['ch9', 'ch10', 'ch11'] },
      { t: '控制器与实际装置', p: '调 PID、选校正和串级，再看限幅与开关。', go: ['ch12', 'ch13', 'ch14'] },
      { t: '只学计算机控制', p: '已会传递函数、判稳和 PI 的读者可从第 15 章开始。遇到生词时，按章首链接补对应的概念。', go: ['ch15', 'ch16', 'ch17', 'ch18', 'ch19', 'ch20'] },
      { t: '最短路线', p: '先学会反馈、判稳、频响，再把 PID 写进每一拍。', go: ['ch1','ch2','ch3','ch4','ch5','ch6','ch7','ch8','ch10','ch11','ch12','ch15','ch16','ch17','ch18'] },
      { t: '想先动手', p: '换对象、调参数，在同一窗口比波形和余量。', go: ['lab'] }
    ],
    soft: { t: '软核', p: '从目标车速、司机、油门和速度表入手。', rows: [
      ['给定 r', '想开的车速'], ['控制器', '司机'], ['执行器', '油门'],
      ['对象', '车'], ['传感器', '速度表'], ['扰动 d', '上坡']
    ] },
    hard: ['每个模型都写明假设和单位。', '推导、例题和习题可以独立核对。']
  },
  syms: [
    ['给定', 'r', 'w', 'r', 'r'], ['误差', 'e', 'e', 'e', 'e'],
    ['控制量', 'u', 'u（旧 y）', 'u', 'u'], ['输出', 'c 或 y', 'y（旧 x）', 'y', 'y'],
    ['扰动', 'n 或 d', 'z', 'd', 'd'], ['积分时间', 'T_i', 'T_n', 'T_i', 'T_n'],
    ['相位裕度', 'γ', 'φ_R', 'PM', 'γ']
  ]
});
Gloss.add([
  [['开环'], '控制动作不根据实际输出修正。', 'Steuerung', 'open-loop control', 1],
  [['闭环'], '实际输出经测量返回，参与控制决定。', 'Regelung', 'closed-loop control', 1],
  [['反馈'], '把输出的测量结果送回前面。负反馈用给定减去返回值，接反符号可能使偏差增大。', 'Rückführung', 'feedback', 1],
  [['控制器'], '按给定和测量等信息算出命令。例如定速巡航时，依据速度差决定补多少油。', 'Regler', 'controller', 1],
  [['执行器'], '把控制器的命令变成实际动作。例如把电信号变成阀门开度。', 'Stellglied', 'actuator', 1],
  [['被控对象'], '要让它按目标工作的装置或过程。例如用电压调转速时的电机。', 'Regelstrecke', 'plant', 1],
  [['增益'], '描述信号放大或缩小多少。比例增益为 4 时，误差增加 1 个单位，命令增加 4 个单位。', 'Verstärkung', 'gain', 1],
  [['阶跃', '阶跃输入'], '从一个值突然跳到另一个值，然后保持。例如把目标转速一次调高一档。', 'Sprung', 'step', 2],
  [['包络'], '沿着振荡波的外缘，观察振幅随时间是缩小、保持还是变大。', 'Hüllkurve', 'envelope', 3],
  [['初值'], '观察开始时已经存在的读数，例如通电前指针已有的转速。', 'Anfangswert', 'initial value', 4],
  [['部分分式'], '把复杂的有理式写成几个较简单分式的和，便于逐项查表还原。', 'Partialbruch', 'partial fraction', 4],
  [['终值定理'], '满足极点条件时，可以从变换式求出很久以后的读数。使用前先排除发散和持续振荡。', 'Endwertsatz', 'final value theorem', 4],
  [['阻尼比'], '二阶系统阻尼与临界阻尼的比值。标准二阶系统的阻尼比在 0 和 1 之间时，振荡会逐渐减小。', 'Dämpfungsgrad', 'damping ratio', 6],
  [['渐近稳定'], '在平衡点附近稍微推一下，撤掉外力后，偏差保持小并最终回到零。', 'asymptotische Stabilität', 'asymptotic stability', 7],
  [['PI', 'PI 控制器'], '用当前偏差和过去积累的偏差一起控制。误差回到零，积分贡献仍可以保留。', 'PI-Regler', 'PI controller', 8],
  [['傅里叶级数'], '把周期信号拆成平均值和不同频率的正弦、余弦，各频率是基频的整数倍。', 'Fourierreihe', 'Fourier series', 10],
  [['基波'], '与信号基本周期相同的正弦分量。方波只留下它，方角就会消失。', 'Grundschwingung', 'fundamental component', 10],
  [['谐波'], '频率为基频整数倍的正弦分量。三次谐波在基波转一圈的时间里转三圈。', 'Harmonische', 'harmonic', 10],
  [['波特图', '伯德图'], '把不同频率下的倍率和相位分成两张图，横轴每一大格代表频率乘十。', 'Bode-Diagramm', 'Bode plot', 10],
  [['分贝'], '用对数写倍率。幅值变成原来的 10 倍是增加 20 dB，变成一半约是减少 6 dB。', 'Dezibel', 'decibel', 10],
  [['奈奎斯特判据'], '结合开环右半平面极点数，以及完整开环频率曲线绕 −1 点的圈数，判断闭环稳定性。', 'Nyquist-Kriterium', 'Nyquist criterion', 11],
  [['增益交越频率'], '开环幅值等于 1，也就是 0 dB 时的频率。一个回路可能不止一个这样的频率。', 'Durchtrittsfrequenz', 'gain crossover frequency', 11],
  [['PID', 'PID 控制器'], '比例看现在差多少，积分记住积了多少偏差，微分看变化有多快。', 'PID-Regler', 'PID controller', 12],
  [['纯滞后'], '输入的形状保持原样，整体晚一段时间到达。例如水流从阀门走到探头的时间。', 'Totzeit', 'pure delay', 11],
  [['限幅'], '命令超出执行器能达到的范围时，实际输出停在上限或下限。', 'Begrenzung', 'saturation', 12],
  [['给定'], '希望系统达到的输入目标。', 'Führungsgröße', 'reference', 1],
  [['扰动'], '目标以外、会改变输出的输入。', 'Störgröße', 'disturbance', 1],
  [['复数'], '用实部和虚部两个坐标记下一个数。', 'komplexe Zahl', 'complex number', 3],
  [['极点'], '有理响应式约分后，使分母为零的位置。', 'Polstelle', 'pole', 3],
  [['拉普拉斯变换'], '把时间函数换成用复频率 s 描述的函数。', 'Laplace-Transformation', 'Laplace transform', 4],
  [['转动惯量'], '改变转速的难易程度；同样的净转矩作用于较大惯量时，加速度较小。', 'Trägheitsmoment', 'moment of inertia', 2],
  [['时间常数'], '一阶响应完成约 63.2% 总变化所需的时间。', 'Zeitkonstante', 'time constant', 2],
  [['工作点'], '做小范围近似所围绕的一个稳定工作状态。', 'Arbeitspunkt', 'operating point', 2],
  [['传递函数'], '线性时不变模型在零初值下，输出变换与输入变换的比。', 'Übertragungsfunktion', 'transfer function', 5],
  [['零点'], '有理传递函数约分后，使分子为零的位置。', 'Nullstelle', 'zero', 5],
  [['超调'], '响应峰值超过最终值的量，常用所完成总变化量的百分比表示。', 'Überschwingweite', 'overshoot', 6],
  [['调节时间'], '从阶跃开始到最后进入规定误差带的时间。', 'Einschwingzeit', 'settling time', 6],
  [['劳斯表'], '从多项式系数构成的表，用首列变号数判右半平面根数。', 'Routh-Schema', 'Routh table', 7],
  [['稳态误差', '静差'], '暂态衰减后，目标减去实际输出还差多少。持续振荡时不一定存在这个终值。', 'bleibende Regelabweichung', 'steady-state error', 8],
  [['积分时间'], '比例积分控制器的时间参数；时间越短，同一持续偏差积出的补偿越快。', 'Nachstellzeit', 'integral time', 8],
  [['系统型别'], '单位反馈的开环传递函数在原点的净极点数。', 'Systemtyp', 'system type', 8],
  [['根轨迹'], '用闭环极点的脚印记录增益变化。', 'Wurzelortskurve', 'root locus', 9],
  [['频率响应'], '正弦通过系统后的倍率与相位。', 'Frequenzgang', 'frequency response', 10],
  [['相位裕度'], '在单位开环倍率的频率，还能容忍的额外相位落后。', 'Phasenrand', 'phase margin', 11],
  [['幅值裕度'], '在开环相位反向的频率，让开环倍率到一还需要增加的倍数。', 'Amplitudenrand', 'gain margin', 11],
  [['测量微分'], '取实际测量量的负变化率来收力，通常配低通滤波。', 'Differentiation der Messgröße', 'derivative on measurement', 12],
  [['积分饱和'], '执行器已受限，积分状态仍朝同方向积累。', 'Integrator-Windup', 'integral windup', 12],
  [['超前校正'], '在一段频率范围内增加开环相位的校正。', 'Phasenvorhalt', 'lead compensation', 13],
  [['滞后校正'], '提高低频相对增益、在转折附近引入相位落后的校正。', 'Phasenverzögerung', 'lag compensation', 13],
  [['前馈'], '从已知给定或扰动直接算出附加控制量。', 'Vorsteuerung', 'feedforward', 13],
  [['串级'], '将较快的内环闭合后交给较慢外环产生给定。', 'Kaskadenregelung', 'cascade control', 13],
  [['相平面'], '用两个状态量组成坐标图，按时间方向描轨迹。', 'Phasenebene', 'phase plane', 14],
  [['回差'], '打开与关断的阈值不同，两者之间保留上一次状态。', 'Hysterese', 'hysteresis', 14],
  [['极限环'], '状态空间中孤立的闭合周期轨迹。', 'Grenzzyklus', 'limit cycle', 14],
  [['描述函数'], '把非线性输出的基波复幅值与输入正弦幅值相比。', 'Beschreibungsfunktion', 'describing function', 14],
  [['差分方程'], '用已有几拍的数和输入量逐拍计算新值。', 'Differenzengleichung', 'difference equation', 16],
  [['Z 变换'], '用 z 的负幂按拍号记住一串样本。', 'z-Transformation', 'Z-transform', 16],
  [['脉冲传递函数'], '在指定采样、保持和零初值下，输出与输入序列的 Z 式之比。', 'Pulsübertragungsfunktion', 'pulse transfer function', 16],
  [['单位圆'], 'z 平面上距原点为 1 的圆周，界定渐近稳定的离散极点区域。', 'Einheitskreis', 'unit circle', 17],
  [['朱利判据'], '用多项式系数判断根是否严格位于单位圆内。', 'Jury-Kriterium', 'Jury stability test', 17],
  [['增量式'], '从上一拍的实际命令加上变化量得到本拍命令。', 'Inkrementalform', 'incremental form', 18],
  [['定时中断'], '时钟到达设定节拍时触发读数、计算与输出。', 'Timer-Interrupt', 'timer interrupt', 18],
  [['抖动'], '更新时刻围绕预定节拍的偏差。', 'Zeitjitter', 'timing jitter', 18],
  [['最少拍'], '直接指定最早可实现的整拍输出，再倒算控制器。', 'Deadbeat-Regelung', 'deadbeat control', 19],
  [['史密斯预估'], '以无延迟模型作预测，用真输出与延迟模型之差修正。', 'Smith-Prädiktor', 'Smith predictor', 19],
  [['大林算法'], '为带运输时延的过程指定带延时的一阶闭环轨迹，再反算控制器。', 'Dahlin-Regler', 'Dahlin algorithm', 19],
  [['状态空间'], '用一组足够描述系统现在的内部量建立动态模型。', 'Zustandsraum', 'state space', 20],
  [['能控性'], '能否在有限时间内，选择合适的输入把系统从任意初始状态送到任意目标状态。', 'Steuerbarkeit', 'controllability', 20],
  [['能观性'], '能否从已知输入和输出区分所有状态方向。', 'Beobachtbarkeit', 'observability', 20],
  [['观测器'], '按模型预测状态，再用实测与预测输出之差修正。', 'Zustandsbeobachter', 'state observer', 20],
  [['采样'], '在指定时刻读取连续信号。', 'Abtastung', 'sampling', 15],
  [['混叠'], '不同频率在同一组采样时刻留下相同读数。', 'Aliasing', 'aliasing', 15],
  [['量化'], '把幅值归到有限档位。', 'Quantisierung', 'quantization', 15],
  [['零阶保持'], '下一次更新前，输出一直保持上一次计算的值。', 'Halteglied nullter Ordnung', 'zero-order hold', 15]
]);

const ControlLesson = (() => {
  const values = (end, f, n = 160) => Array.from({ length: n + 1 }, (_, i) => {
    const t = end * i / n;
    return [t, f(t)];
  });
  const stat = (l, value, digits = 2, unit) => ({ l, v: U.f(value, digits, unit) });
  const quiz = (q, o, a, why) => ({ q, o, a, why });
  const number = (l, a, u, tol) => ({ l, a, u, tol });
  const graph = (el, spec, height) => {
    let step = -1;
    const view = Ctl.plot(el, () => spec(step), height);
    return { step(i) { step = i; view.redraw(); } };
  };
  function lessonStep(t, q, hard, soft, k, use, extra) {
    const [yt, w, d, [daily, industry]] = use;
    return { t, q, hard: '<p>' + $t(hard) + '</p>', soft: '<p>' + $t(soft) + '</p>', k, yt,
      y: { w, d, u: $t(daily) + ' ' + $t(industry) }, ...extra };
  }
  function box(W, size, color, position = [0, 0, 0], parent) {
    const mesh = new W.T.Mesh(new W.T.BoxGeometry(...size), W.mat(color));
    mesh.position.set(...position);
    return W.add(mesh, parent);
  }

  function line3(W, color, capacity = 181, radius = 0.017, dash = 0) {
    const tube = W.tube(color, capacity, radius, dash), { line } = tube;
    line.userData.nofit = true;
    // 软核底色浅，亮色线会看不见：画之前按当前底色换深浅。onWheel 的线画在深色表盘上，不换。
    let base = color, shown = color;
    const hsl = {};
    line.onBeforeRender = () => {
      const c = line.material.color;
      if (c.getHex() !== shown) base = c.getHex();
      c.setHex(base);
      if (W.mode === 'soft' && !line.userData.onWheel) {
        c.getHSL(hsl);
        c.setHSL(hsl.h, hsl.s, Math.min(hsl.l, 0.36));
      }
      shown = c.getHex();
    };
    return tube;
  }
const at = (points, t) => {
    const i = Math.max(0, Math.min(points.length - 2, Math.floor(t * (points.length - 1) / points.at(-1)[0])));
    const [a, u] = points[i], [b, v] = points[i + 1];
    return u + (v - u) * Math.max(0, Math.min(1, (t - a) / (b - a)));
  };

  function xyRange(traces, fallback = [0, 1]) {
    const ys = traces.flatMap(trace => trace.points.map(([, y]) => y));
    const lo = Math.min(fallback[0], ...ys), hi = Math.max(fallback[1], ...ys);
    const pad = (hi - lo || 1) * 0.1;
    return [lo - pad, hi + pad];
  }

  function pointerBank(W, N, end, get) {
    const wheels = Array.from({ length: N }, () => {
      const wheel = W.add(new W.T.Mesh(new W.T.CylinderGeometry(0.5, 0.5, 0.19, 28), W.mat(0x4b6580)));
      wheel.rotation.x = Math.PI / 2;
      // 边上一圈刻度，转盘才像一块表
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, m = new W.T.Mesh(new W.T.BoxGeometry(k % 3 ? 0.02 : 0.035, 0.02, k % 3 ? 0.05 : 0.09), W.mat(0xc9d6e6)); m.position.set(0.44 * Math.sin(a), 0.1, 0.44 * Math.cos(a)); m.rotation.y = a; wheel.add(m); }
      // 曲线最前面的亮点：眼睛跟着它走
      const tip = W.add(new W.T.Mesh(new W.T.SphereGeometry(0.055, 16, 12), new W.T.MeshBasicMaterial({ color: 0xffffff })));
      return { wheel, tip, base: box(W, [1.08, 0.21, 0.72], 0x455b70, [0, 0, 0]),
        arrow: W.arrow(0xffffff), trace: line3(W, 0xffffff) };
    });
    // 两条曲线同一时刻差多少：在曲线前面拉一根红色竖尺
    const gap = W.gap(0xff4438, { w: 0.05, end: 0.16, min: 0.05 });
    const axis = line3(W, 0x798ca6, 3), goal = line3(W, 0xc7d4e4, 2);
    // 时间轴、读数轴和给定线都是图上的参照，与表盘一起参与取景。
    axis.line.userData.nofit = goal.line.userData.nofit = false;
    const wheelY = 0.77, wheelZ = 0.51, traceZ = -0.34, depthStep = 0.15, zeroY = 0.72;
    let time = 0, selected = [], halfX = 0;
    function paint() {
      const rows = [['时间', U.f(time, 2, 's')]];
      selected.forEach((item, j) => {
        const obj = wheels[j], y = at(item.points, time), a = item.angle ? item.angle(time, y) : y;
        W.setArrow(obj.arrow, [obj.x, wheelY, wheelZ + 0.14], [0.46 * Math.sin(a), 0.46 * Math.cos(a), 0]);
        obj.trace.draw(values(time, t => at(item.points, t), 110)
          .map(([t, v]) => [-halfX + t * 2 * halfX / end, zeroY + (item.scale ?? 0.93) * v, traceZ - j * depthStep]));
        obj.tip.position.set(-halfX + time * 2 * halfX / end, zeroY + (item.scale ?? 0.93) * y, traceZ - j * depthStep);
        rows.push([item.label, U.f(y, 3, item.unit || 'rad')]);
      });
      gap.visible = false;
      if (selected.length === 2) {
        const [p, q] = wheels.map(w => w.tip.position), z = (p.z + q.z) / 2;
        gap.set([p.x, p.y, z], [q.x, q.y, z]);
      }
      W.hud(M3D.rows(rows));
    }
    return {
      step(i) {
        selected = get(i); time = 0;
        const count = selected.length;
        halfX = count === 1 ? 1.02 : count === 2 ? 1.56 : 2.13;
        let low = 0, high = 1.36;
        wheels.forEach((obj, j) => {
          const item = selected[j];
          obj.wheel.visible = obj.base.visible = obj.arrow.visible = obj.trace.line.visible = obj.tip.visible = !!item;
          if (!item) { obj.trace.draw([]); return; }
          const size = (item.size || 1) * (count === 1 ? 1.14 : 1);
          obj.x = (j - (count - 1) / 2) * 1.42;
          obj.wheel.position.set(obj.x, wheelY, wheelZ);
          obj.wheel.scale.set(size, 1, size);
          obj.base.position.set(obj.x, 0.12, wheelZ - 0.04);
          obj.base.scale.x = count === 1 ? 1.16 : 1;
          obj.arrow.setColor(new W.T.Color(item.color));
          obj.trace.line.material.color.setHex(item.color); obj.tip.material.color.setHex(item.color);
          for (const [, v] of item.points) {
            const y = zeroY + (item.scale ?? 0.93) * v;
            low = Math.min(low, y); high = Math.max(high, y);
          }
          W.label('wheel' + j, item.label, [obj.x, wheelY + 0.56 * size, wheelZ + 0.06], item.labelClass);
        });
        axis.draw([[-halfX, high, traceZ], [-halfX, zeroY, traceZ], [halfX, zeroY, traceZ]]);
        const target = selected.find(item => item.target != null);
        goal.line.visible = !!target;
        if (target) {
          const y = zeroY + (target.scale ?? 0.93) * target.target;
          low = Math.min(low, y); high = Math.max(high, y);
          const z = traceZ - (count - 1) * depthStep - 0.1;
          goal.draw([[-halfX, y, z], [halfX, y, z]]);
          W.label('target', target.targetLabel, [halfX * 0.67, y + 0.08, z], 'dim');
        } else goal.draw([]);
        W.label('time', '时间', [halfX * 0.88, zeroY - 0.12, traceZ]);
        W.label('reading', '读数', [-halfX * 0.83, high, traceZ]);
        W.extent = [[-halfX, halfX], [low, high + 0.12], [traceZ - (count - 1) * depthStep - 0.11, wheelZ + 0.28]];
        paint();
      },
      update(dt) { if (dt > 0) { time = (time + dt) % end; paint(); } }
    };
  }

  /* 两辆车上坡：第 1 章和第 8 章共用。画面只收数，控制规律在各章自己算 */
  function carChase(W) {
      /* 镜头跟着“一直开 60 km/h 的影子车”走：影子不动，路往后退，掉速的车就一点点落到后面。
         车身、落后的距离、路面退后的快慢全用同一个比例，1 m 画成 S 个单位 */
      const S = 0.2, tilt = Math.PI / 15, front = 1.75, x0 = -2.75, x1 = 2.75, r = 60, colors = [0xff9a3d, 0x4fb0ff], lanes = [-0.52, 0.52];
      const T = W.T, flat = box(W, [1, 0.12, 2.1], 0x34455c), slope = box(W, [1, 0.12, 2.1], 0x4a5f7a);
      const makeCar = color => {
        const g = W.add(new T.Group()), body = new T.Group(), wheels = []; g.add(body);
        box(W, [0.9, 0.17, 0.42], color, [0, 0.19, 0], body); box(W, [0.46, 0.15, 0.36], 0x17212f, [-0.05, 0.345, 0], body); box(W, [0.40, 0.03, 0.37], color, [-0.05, 0.43, 0], body);
        for (const z of [-0.14, 0.14]) { box(W, [0.02, 0.05, 0.09], 0xfff3c4, [0.455, 0.2, z], body).material.emissive.set(0xfff3c4); box(W, [0.02, 0.05, 0.09], 0xff4a3d, [-0.455, 0.2, z], body).material.emissive.set(0xc02015); }
        for (const x of [-0.28, 0.28]) for (const z of [-0.2, 0.2]) { const w = new T.Group(); w.position.set(x, 0.1, z); g.add(w); const c = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.07, 18), W.mat(0x10161f)); c.rotation.x = Math.PI / 2; w.add(c); box(W, [0.15, 0.03, 0.075], 0xaab6c6, [0, 0, 0], w); wheels.push(w); }
        g.wheels = wheels; return g;
      };
      const cars = colors.map(makeCar), ghosts = cars.map(c => W.ghost(c, 0.3)), gaps = colors.map(() => W.gap(0xff4438, { w: 0.09, end: 0.3 }));
      const line = box(W, [0.05, 0.02, 2.1], 0xf5df9b); line.material.emissive.set(0x8a7434);
      /* 路面虚线和路边的杆子：一直往后退，眼睛靠它们判断快慢 */
      const marks = Array.from({ length: 8 }, () => box(W, [0.36, 0.015, 0.05], 0xe9edf3)), posts = Array.from({ length: 5 }, () => { const g = W.add(new T.Group()); box(W, [0.05, 0.42, 0.05], 0x8fa2ba, [0, 0.21, 0], g); box(W, [0.06, 0.09, 0.06], 0xff6b5e, [0, 0.38, 0], g); return g; });
      /* 补油：车尾喷出的绿色火苗，越长补得越多 */
      const jets = colors.map(() => W.add(new T.Mesh(new T.ConeGeometry(0.12, 1, 16), new T.MeshBasicMaterial({ color: 0x3fd47c, transparent: true, opacity: 0.9 }))));
      /* 两块速度表：30 到 70 km/h，指针每差 10 km/h 转 60° */
      const ang = v => Math.PI * 7 / 6 - (Math.max(30, Math.min(70, v)) - 30) * Math.PI / 30;
      const dials = colors.map((color, i) => {
        const g = W.add(new T.Group()); g.position.set(i ? 0.1 : -1.7, 1.62, -1.35);
        const face = new T.Mesh(new T.CircleGeometry(0.52, 48), W.mat(0x1b2738)); g.add(face); g.add(new T.Mesh(new T.RingGeometry(0.5, 0.55, 48), new T.MeshBasicMaterial({ color })));
        for (let v = 30; v <= 70; v += 5) { const k = v === 60, m = box(W, [k ? 0.17 : 0.08, k ? 0.045 : 0.02, 0.02], k ? 0xffd866 : 0x9db0c8, [Math.cos(ang(v)) * (k ? 0.4 : 0.44), Math.sin(ang(v)) * (k ? 0.4 : 0.44), 0.02], g); m.rotation.z = ang(v); if (k) m.material.emissive.set(0xa07a10); }
        const lost = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: 0xff4438, transparent: true, opacity: 0.55, side: T.DoubleSide })); lost.position.z = 0.012; g.add(lost);
        const nd = new T.Group(); nd.position.z = 0.04; g.add(nd); box(W, [0.42, 0.04, 0.02], 0xffffff, [0.19, 0, 0], nd); g.add(new T.Mesh(new T.CircleGeometry(0.05, 20), new T.MeshBasicMaterial({ color: 0xffffff }))).children.at(-1).position.z = 0.055;
        return { g, nd, lost, a: null };
      });
      let last = false;
      return {
        FAR: 14.5, front,
        reset(names, marks) {
          last = false; W.extent = [[x0, x1], [-0.12, 2.2], [-1.35, 1.05]];
          W.label('open', names[0], [-1.7, 2.32, -1.35], 'volt'); W.label('feedback', names[1], [0.1, 2.32, -1.35], 'blue');
          W.label('target', '目标 60 km/h', [front + 0.45, 0.5, -1.05], 'dim');
          if (marks) [0, 1].forEach(k => W.label('lag' + k, '', [0, 1, 0], 'red'));
        },
        /* go 影子车走了多少米；ahead 坡脚还在影子车头前面多少米（null = 全程平路）；dx 各车落后多少米；v 车速；fuel 多给的油门（等效 km/h）；done 停住给人看差距 */
        paint({ time, go, ahead, dx, v, fuel, done }) {
          const road = go * S, knee = ahead == null ? 99 : front + 0.45 + ahead * S;
          const H = x => Math.max(0, x - Math.max(knee, x0 - 0.6)) * Math.tan(tilt), k0 = Math.min(x1, Math.max(x0, knee));
          flat.visible = k0 > x0 + 0.01; flat.scale.x = Math.max(0.01, k0 - x0); flat.position.set((x0 + k0) / 2, -0.06, 0);
          slope.visible = k0 < x1 - 0.01;
          const L = Math.max(0.01, x1 - k0); slope.scale.x = L / Math.cos(tilt); slope.rotation.z = tilt; slope.position.set((k0 + x1) / 2, (H(k0) + H(x1)) / 2 - 0.06 / Math.cos(tilt), 0);
          const lay = (o, x, z, y) => { o.position.set(x, H(x) + (y || 0), z); o.rotation.z = x > knee ? tilt : 0; }, wrap = (x, len) => x1 - 0.1 - ((((road - x) % len) + len) % len);
          marks.forEach((m, i) => lay(m, Math.max(x0 + 0.2, wrap(i * 0.66, 5.28)), 0, 0.012)); posts.forEach((p, i) => { lay(p, wrap(i * 1.06, 5.3), -1.1); p.rotation.z = 0; });
          lay(line, front + 0.45, 0, 0.014);
          const far = [0, 1].map(i => front - dx[i] * S), end = front + 0.45;
          cars.forEach((car, i) => {
            const z = lanes[i], a = far[i] + 0.45; lay(car, far[i], z); lay(ghosts[i], front, z); ghosts[i].visible = dx[i] * S > 0.02;
            car.wheels.forEach(w => w.rotation.z = -(go - dx[i]) * S / 0.1 * 0.25);
            gaps[i].set([a, H(a) + 0.2, z], [end, H(end) + 0.2, z]);
            const D = dials[i], g = ang(v[i]), w = g - ang(r); D.nd.rotation.z = g;
            if (D.a !== g) { D.a = g; D.lost.geometry.dispose(); D.lost.geometry = new T.CircleGeometry(0.46, 24, Math.min(g, ang(r)), Math.max(1e-4, Math.abs(w))); D.lost.visible = Math.abs(w) > 0.01; }
            const len = Math.max(0, fuel[i]) / 8 * 0.85, jet = jets[i]; jet.visible = len > 0.03;
            if (jet.visible) { const fl = len * (1 + 0.08 * Math.sin(time * 38)), x = far[i] - 0.47 - fl / 2, up = far[i] > knee ? tilt : 0; jet.scale.set(1, fl, 1); jet.position.set(x, H(far[i]) + 0.17 - (0.47 + fl / 2) * Math.tan(up), z); jet.rotation.z = Math.PI / 2 + up; }
            if (W.labels['lag' + i]) { const m = (far[i] + front) / 2 + 0.45; W.label('lag' + i, $t`落后 ${U.f(dx[i], 1)} m`, i ? [m, H(m) - 0.05, 1.12] : [m - 0.1, H(m) + 0.62, z], 'red'); W.labels['lag' + i].on = dx[i] > 0.6; }
          });
          if (W.labels.target) W.label('target', null, [end, H(end) + 0.5, -1.05], 'dim');
          if (done && !last) gaps.forEach((g, i) => { if (dx[i] > 0.6 && g.visible) W.pop(g, 0.5); });
          last = done;
        }
      };
    }

  const worked = {
    numeric(id, lv, kp, t, vars, calc, stem, fields, sol, chk, way, trap, fig) {
      return { id, lv, kp, t, vars, calc, stem, ask: fields.map(([label, key, unit, tol]) => number(label, v => v[key], unit, tol)),
        sol, chk, way, trap, ...(fig ? { fig } : {}) };
    },
    choose(id, lv, kp, t, stem, o, a, why, sol, chk, way, trap, fig) {
      return { id, lv, kp, t, stem, ask: [quiz('选择结论。', o, a, why)], sol, chk, way, trap, ...(fig ? { fig } : {}) };
    },
    plot(el, spec) {
      const { xr, yr, xlabel, ylabel, equal, traces, marks = [] } = spec;
      return graph(el, i => ({ xr, yr: yr || xyRange(traces), xlabel, ylabel, equal,
        traces: traces.filter(trace => i >= (trace.from ?? -1)),
        marks: marks.filter(mark => i >= (mark.from ?? 1)) }), 184);
    },
    diagram(el, get) {
      let i = -1;
      const view = Ctl.diagram(el, () => get(i));
      return { step(n) { i = n; view.redraw(); } };
    },
    line(end, y, color = 'mut', from = 1) {
      return { points: [[0, y], [end, y]], color, from, dash: [4, 4] };
    },
    f(value, digits = 3) { return U.f(value, digits); }
  };
  return { values, stat, quiz, number, graph, lessonStep, box, line3, at, xyRange, pointerBank, carChase, worked };
})();

const DigitalLesson = (() => {
  const traces = (points, color = 'blue', dash) => ({ points, color, dash });
  const stat = (el, rows) => U.stats(el, rows.map(([l, v]) => ({ l, v })));
  const chips = (el, labels, pick, first = 0) =>
    U.chips(el, labels.map((label, i) => ({ k: String(i), label })), k => pick(+k), String(first));
  const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  function listing(el, code, active, values = []) {
    const lines = code.map((line, i) => '<code class="' + (i === active ? 'ctl-active' : '') + '"' +
      (i === active ? ' aria-current="step"' : '') + '>' + esc((i + 1) + '. ' + $t(line)) + '</code>').join('');
    const cells = values.map(([key, val]) => '<div><dt>' + esc($t(key)) + '</dt><dd>' + esc(val) + '</dd></div>').join('');
    el.innerHTML = '<div class="ctl-code">' + lines + '</div>' + (cells ? '<dl class="ctl-vars">' + cells + '</dl>' : '');
  }
  function frameTable(el, heads, rows, active = -1) {
    el.innerHTML = '<table class="ctl-grid"><thead><tr>' + heads.map(h => '<th scope="col">' + esc($t(h)) + '</th>').join('') +
      '</tr></thead><tbody>' + rows.map((row, i) => '<tr' + (i === active ? ' class="ctl-active"' : '') + '>' +
      row.map(x => '<td>' + esc(typeof x === 'string' ? $t(x) : x) + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  }
  function timer(el, prompts, onStep) {
    const form = document.createElement('form');
    let index = 0;
    function draw() {
      if (index >= prompts.length) { form.innerHTML = '<p role="status">' + esc($t('各步核对完成。')) + '</p>'; return; }
      const [question, cells] = prompts[index];
      form.innerHTML = '<p>' + esc($t(question)) + '</p>' + cells.map(([name]) =>
        '<label>' + esc($t(name)) + ' <input type="text" inputmode="decimal" size="7"></label> ').join('') +
        '<button type="submit">' + esc($t('检查')) + '</button><p role="status"></p>';
    }
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (index >= prompts.length) return;
      const inputs = [...form.querySelectorAll('input')], cells = prompts[index][1];
      const fail = cells.findIndex(([, answer, margin], i) => {
        const s = inputs[i].value.trim().replace('−', '-').replace(',', '.');
        return !s || !Number.isFinite(Number(s)) || Math.abs(Number(s) - answer) > margin;
      });
      if (fail >= 0) {
        form.querySelector('[role=status]').textContent = $t(cells[fail][3]);
        inputs[fail].focus();
        return;
      }
      index++;
      draw();
      form.querySelector('input')?.focus();
      onStep(index);
    });
    el.appendChild(form);
    draw();
  }
  return { traces, stat, chips, listing, frameTable, timer };
})();

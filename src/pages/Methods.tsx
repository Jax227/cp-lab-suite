export default function Methods() {
  return (
    <div>
      <h1 className="page-title">测试方法</h1>
      <p className="page-sub">临界功率（Critical Power, CP）与 W′ 的原理、测试方案与解读</p>

      <div className="card prose">
        <h2>什么是临界功率 CP 与 W′</h2>
        <p>
          <strong>临界功率 CP</strong> 是理论上可以无限持续的最高功率输出，是反映有氧能力与耐力阈值的关键指标。
          当运动强度高于 CP 时，超出部分由有限的<strong>无氧能量储备</strong>供给，无法长期维持。
        </p>
        <p>
          <strong>W′</strong>（读作「W-prime」）即<strong>无氧做功容量</strong>，代表在 CP 之上可输出的有限总做功量（单位：焦耳）。
          CP 与 W′ 共同完整刻画了「功率-时长」关系：功率越高，可持续时间越短；高出 CP 的功率会按比例消耗 W′。
        </p>

        <h2>功率-时长双曲线模型</h2>
        <p>临界功率模型可由双曲线关系描述（Monod &amp; Scherrer, 1965）：</p>
        <div className="formula">t = W′ / (P − CP)</div>
        <p>该式可线性化为两种等价形式，便于最小二乘拟合：</p>
        <div className="formula">总功-时间： W = W′ + CP · t 　（斜率 = CP，截距 = W′）</div>
        <div className="formula">功率-1/t： P = CP + W′ · (1/t) 　（截距 = CP，斜率 = W′）</div>
        <p>
          本工具默认采用<strong>总功-时间模型</strong>（最常用的拟合方式）做线性回归，同时给出 1/t 模型的交叉验证值。
        </p>

        <h2>测试方案：3–5 次恒定功率竭尽试验</h2>
        <ul>
          <li>选择 3–5 个不同的恒定功率输出，时长覆盖约 2–20 分钟。</li>
          <li>每次试验须在恒定功率下竭尽至主观力竭，记录时长与平均功率。</li>
          <li>各次试验之间至少间隔 24 小时，顺序随机安排。</li>
          <li>标准化热身、营养与环境条件，以降低干扰。</li>
          <li>将每条记录的时长与功率录入「测试数据」，工具会自动计算做功并拟合 CP 与 W′。</li>
        </ul>

        <h2>3 分钟全力测试（替代方案）</h2>
        <p>
          由 Vanhatalo 等（2007）提出的单次 3 分钟全力测试，可在一次竭尽中估算 CP 与 W′：
          充分热身后，以最大努力输出 3 分钟；终点功率 EP（最后 30 秒平均）≈ CP，高于 EP 的做功 ≈ W′。
          该方法更省时，适合快速筛查，但精度通常略低于多次竭尽试验。
        </p>

        <h2>结果解读与应用</h2>
        <ul>
          <li><strong>训练区间</strong>：按 CP 的百分比划分（Z1 恢复 &lt; 55%，Z2 耐力 55–75%，Z3 节奏 75–90%，Z4 阈值 90–105%，Z5 最大摄氧量 105–120%，Z6 无氧 &gt; 120%）。</li>
          <li><strong>配速与功率策略</strong>：CP 是长距离可持续配速的上限参考；W′ 决定短时冲刺与爆发段的能量预算。</li>
          <li><strong>训练监测</strong>：CP 提升主要反映有氧能力改善；W′ 变化反映无氧能力与疲劳状态的变化。</li>
        </ul>

        <h2>参考文献</h2>
        <ol className="refs">
          <li>Monod, H., &amp; Scherrer, J. (1965). The work capacity of a synergic muscular group. <em>Ergonomics</em>.</li>
          <li>Hill, D. W. (1993). The critical power concept. <em>Sports Medicine</em>.</li>
          <li>Morton, R. H. (2006). The critical power and related whole-body bioenergetic models. <em>European Journal of Applied Physiology</em>.</li>
          <li>Vanhatalo, A., Doust, J. H., &amp; Burnley, M. (2007). Determination of critical power using a 3-min all-out cycling test. <em>Medicine &amp; Science in Sports &amp; Exercise</em>.</li>
          <li>Jones, A. M., Vanhatalo, A., Burnley, M., Morton, R. H., &amp; Poole, D. C. (2010). Critical power: implications for determination of V̇O2max and exercise tolerance. <em>Medicine &amp; Science in Sports &amp; Exercise</em>.</li>
          <li>Poole, D. C., Burnley, M., Vanhatalo, A., Rossiter, H. B., &amp; Jones, A. M. (2016). Critical power: an important fatigue threshold in exercise physiology. <em>Medicine &amp; Science in Sports &amp; Exercise</em>.</li>
        </ol>
      </div>
    </div>
  )
}

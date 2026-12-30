# CP Lab Suite · Critical Power 分析

临界功率（Critical Power, CP）与 W′ 无氧做功容量分析工具。录入恒定功率竭尽试验，自动拟合 CP 与 W′，绘制功率-时长曲线。

## 功能

- **首页**：模型摘要与 CP / W′ / 储备时间 / R² 概览
- **测试数据**：录入 3–5 次恒定功率竭尽试验（时长 + 平均功率），自动计算做功，支持导入/导出 CSV、示例数据、本地持久化
- **CP 分析**：做功-时间回归（W = W′ + CP·t）与功率-时长双曲线（P = CP + W′/t），含标准误、R²、1/t 交叉验证、功率/时长预测表
- **3 分钟测试**：单次 3 分钟全力测试快速估算 CP（≈ EP）与 W′
- **报告**：结果汇总 + 训练区间，可打印/导出 PDF、JSON、CSV
- **测试方法**：CP/W′ 原理、测试方案与参考文献

技术栈：Vite + React + TypeScript，纯前端、无后端，数据存于 `localStorage`。图表为自绘 SVG，无第三方图表库。

## 启动

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # 类型检查 + 生产构建
node scripts/smoke.mjs   # SSR 运行时冒烟测试
```

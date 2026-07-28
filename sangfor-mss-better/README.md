# MSS 安全托管增长页

这是一个可直接部署的完整静态网站，不是截图。内容基于原站公开页面和公开静态资源逆向恢复，并重新做了视觉、交互和响应式升级。

## 文件结构

```text
sangfor-mss-better/
├── index.html                  # 网站入口页面
├── styles.css                  # 全站样式
├── app.js                      # 事件筛选、ROI 测算、风险自评、移动端菜单和动效
├── netlify.toml                # Netlify 部署配置
├── README.md                   # 使用说明
├── assets/
│   ├── events.js               # 江苏勒索事件脱敏样本库，35 条
│   ├── sangfor-security-logo.png
│   └── ransomware-risk.png
└── docs/
    └── 逆向分析.md
```

## 本地预览

```bash
cd /Users/lichaonan/Documents/逆向/sangfor-mss-better
python3 -m http.server 4173
```

浏览器打开：

```text
http://127.0.0.1:4173/index.html
```

## 部署到 Netlify

把整个 `sangfor-mss-better` 目录上传到 Netlify 即可。发布目录选择当前目录，也就是包含 `index.html` 的目录。

## 页面功能

- 首页首屏：安全托管价值主张和运营态势视觉。
- AI 风险：说明 AI 自动化攻击带来的风险变化。
- 经营痛点：解释勒索对业务、现金流和客户信任的影响。
- 事件查询：按行业、城市、失陷原因筛选勒索事件。
- MSS 方案：解释安全托管的核心能力。
- 关键价值：从采购效果、7×24、恢复成本、审计汇报四个角度说明价值。
- 客户案例：制造业、供应链、集团型企业场景。
- 投入产出测算：输入营收、中断天数、发生周期和托管投入，自动计算损失倍数。
- 30 秒风险自评：勾选风险项，自动输出风险建议。
- FAQ：常见问题解释。

## 验证记录

已验证：

- `index.html` 可通过本地 HTTP 服务访问。
- `styles.css`、`app.js`、`assets/events.js` 均可加载。
- `app.js` 通过 `node --check` 语法检查。
- 桌面端和移动端截图均已生成用于视觉确认。

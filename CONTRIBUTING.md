# 贡献指南（Contributing Guide）

欢迎来到 **ChrysoLab（药用菊花分子生物学实验手记）**！本项目面向科研实践持续开放维护，**不需要会 Git 命令行**也可以轻松提交新 SOP 或补充踩坑记录。

## 三种低门槛贡献方式

### 方式 1：网页 SOP 投稿入口（推荐，零 Git 门槛）
访问站点的 [在线投稿 / Contribute](https://mayujing0107-plantbio.github.io/chrysanthemum-molbio-sop/contribute) 页面，参考标准模板整理内容后，可直接预填 GitHub Issue 或生成标准 `.md` 文件发送给维护者。

### 方式 2：通过 GitHub Issue 表单提交
不会编辑 Markdown 也可以直接点击下面入口填写表单：
- [提交新实验方案（New SOP Protocol）](https://github.com/MaYujing0107-plantbio/chrysanthemum-molbio-sop/issues/new?template=new-protocol.yml)
- [反馈踩坑记录 / 参数优化（Troubleshooting）](https://github.com/MaYujing0107-plantbio/chrysanthemum-molbio-sop/issues/new?template=troubleshooting.yml)

### 方式 3：GitHub 网页在线编辑并提交 PR
1. 在任意手册页面底部点击 **「在 GitHub 上编辑此页」**。
2. 按 [SOP 写作模板](./docs/templates/sop-template.md) 修改内容并补充文末 **版本更新日志（Changelog）**。
3. 在页面下方填写简洁的修改说明并提交 Pull Request（PR）。

## 脱敏与合规红线（提交前必查）

本仓库为 **Public 公开仓库**，所有提交必须满足以下要求：
- **禁止上传**：未发表基因名称、具体引物序列、未公开载体图谱或原始实验/测序/质控数据。
- **禁止上传**：试剂合成订单、个人联系方式、课题组内部品种台账或受版权保护的教材/厂商原版说明书 PDF。
- **试剂标注**：已验证试剂盒型号请注明 **“已验证方案，可替换同类试剂”**。
- **图片规范**：示例电泳图、显微图或界面截图需先去除样本真实编号与个人信息。

## 协议说明

提交至本仓库的贡献默认遵循项目双协议：
- 文档与图片内容：`CC BY-SA 4.0`
- 组件与工具代码：`MIT`

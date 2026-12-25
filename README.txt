符景昱 · 个人作品集
双击 index.html 即可预览。可用顶部导航、滚轮、上下方向键或触屏滑动翻页。
动效默认开启。右上角切换中英文与日夜主题。悬停时显示半透明预览，移开淡出。点击固定为不透明窗口，可点外部、关闭或按 Esc 收起。个人简介里可查看及复制邮箱。
第二屏悬停或点击缩略图可直接切换展台，也可用左右键或左右滑动。
第三屏按游戏 Demo、游戏拆解和美术作品排列。悬停时相邻卡片轻微倾斜。点击作品会在原来的位置逐渐展开，其他卡片同步收窄。直接点击任意作品可切换，也可拖拽胶片、横向滑动、点两侧箭头或使用左右方向键浏览。再点选中的卡片、点空白处、点右上角收起详情或按 Esc 均可返回。点分区名展开分区，在总览右上角可查看全部目录。
页签标题统一为 jingyufu-portfolio。cursors.css 使用 Silver Wolfs Pixel Cursors ani.zip 中 Normal、Link、Move 的原始指针帧，区分常规、链接和拖拽。仅网页内生效，无需安装。触屏保留设备默认交互。

更新文字和链接请编辑 content.js，双语内容按中文、英文排列。
首页布局在 home.css。waves.js 控制开场、分色视差和上升水帘。makeLayers 中的 order 和 reach 控制从深色底层到黄色前景的绘制次序和位移比例，drift 中的 travel 控制跟随幅度，makeStreams 控制错峰上升。首页到工作经历的转场时长在 app.js 的 go 函数中。颜色和其余页面样式在 style.css、layout.css。滚动、展台和主题的视觉效果在 motion.css 和 menus.css。菜单内容在 menus.js。
作品布局和交互在 works.css 与 works.js。可在 content.js 的 works 数组添加 demo、study、art 三类作品。海报放入 assets，art 字段填文件名。第一件美术作品会自动取代三张布局示意图。设 showArtPreview=false 可隐藏空分区。示意图不计入目录和总数。
新作品格式示例
{type:'art',title:['名称','Title'],subject:['分类','Category'],art:'example.jpg',description:['作品介绍','Description'],links:[]}
如需自定义头像，请替换 assets/avatar.jpg。
2027 年的实习保留预计时间。计划中的项目和拆解保留状态，完成后可以在 content.js 补链接并移除 status。
网站下载使用精简版中文简历，未包含两段未来实习和待完成的项目、拆解。更新时请替换 assets/Jingyu-Fu-Resume.pdf 和对应的两页预览图 assets/resume-1.png、assets/resume-2.png。
为支持离线双击下载，在本目录的 PowerShell 中运行以下命令同步 resume.js
$pdf = [Convert]::ToBase64String([IO.File]::ReadAllBytes((Resolve-Path 'assets/Jingyu-Fu-Resume.pdf').Path))
Set-Content -LiteralPath 'resume.js' -Value "const resumeData='$pdf';" -Encoding ascii

网页目前仅用于本地预览。素材来源见 sources.txt，字体许可见 assets 目录中的 OFL 文件。

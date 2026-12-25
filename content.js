// 双语字段按 [中文, English] 排列。更新内容后直接刷新页面。
const wording = {
  bio:['个人简介','About Me'],nav0:['首页','Home'], nav1:['工作经历','Experience'], nav2:['个人作品','Works'],
  resume:['预览简历','Résumé'],bili:['B站主页','Bilibili'],gaming:['游戏经历','Gaming'],scroll:['向下滚动','Scroll down'],top:['回到顶部','Back to top'],
  day:['切换至日间模式','Switch to light mode'],night:['切换至夜间模式','Switch to dark mode'],
  language:['语言','Language'],palette:['显示模式','Appearance'],light:['日间','Light'],dark:['夜间','Dark'],
  mail:['写邮件','Email me'],back:['返回','Back'],jump:['跳转到','Go to'],
  work:['工作内容','My role'],later:['工作内容将在入职后补充。','Details will be added after the start date.'],
  visit:['前往官网','Open website'],download:['下载 PDF','Download PDF'],previous:['上一页','Previous'],next:['下一页','Next'],
  zoom:['放大','Zoom in'],fit:['适应宽度','Fit width'],art:['美术作品','Art'],
  roles:['系统策划 / 战斗策划','Systems & Combat Design'],
  university:['宾夕法尼亚大学','University of Pennsylvania'],
  degree:['计算机图形与游戏技术硕士','Master’s in Computer Graphics and Game Technology'],
  skills:['专业技能','Design skills'],
  index:['全部目录','Full index'],overview:['返回总览','Back to overview'],expand:['展开','View all'],
  collapseWork:['收起详情','Close details'],
  overviewLabel:['作品总览','Overview'],prevWork:['上一件','Previous'],nextWork:['下一件','Next'],mock:['示意','Sample'],
  artSoon:['美术作品待补充，当前封面仅用于展示分区布局。','Artwork will be added later. This cover is a layout sample.'],
  artPending:['筹备中','Coming soon'],emptyArt:['个人作品待补充','No artwork added yet'],
  fans:['粉丝','Followers'],views:['视频播放','Views'],creator:['《彩虹六号》视频创作者','Rainbow Six video creator'],
  openBili:['前往 B 站主页','Visit Bilibili'],openSteam:['前往 Steam 主页','Visit Steam'],games:['全平台游戏','Games played'],hours:['累计小时','Hours played'],
  history:['代表游戏与游玩时长','Selected games & playtime'],categories:['按游戏类型查看','Browse genres'],
  email:['复制邮箱','Copy email'],copied:['邮箱已复制','Email copied'],close:['关闭','Close'],
  all:['全部','All'],demo:['游戏 Demo','Demos'],study:['游戏拆解','Analyses'],
  planned:['计划中','Planned'],draft:['待写','Planned'],more:['查看详情','View details'],
  official:['游戏官网','Game website'],upcoming:['预计','Expected'],company:['选择工作经历','Choose experience'],
  filter:['筛选作品','Filter projects'],menu:['主导航','Main navigation'],
  wait:['项目尚未启动，暂时没有可玩的版本。','This project is planned. No playable version is available yet.'],
  unwritten:['这是计划中的拆解选题，文章尚未撰写。','This is a planned analysis. The article is not yet available.']
};

const profile={
  email:'jingyufu@engineering.upenn.edu',
  skills:[['核心循环设计','Core gameplay loops'],['玩法机制设计','Gameplay mechanics'],['新手引导','Player onboarding'],['UI/UX 设计','UI/UX design']],
  steam:'https://steamcommunity.com/profiles/76561198313678147/',bili:'https://space.bilibili.com/25542840',
  followers:['1.4 万+','14K+'],views:['400 万+','4M+'],games:'1,500+',hours:'20,000+',
  history:[
    [['彩虹六号：围攻','Rainbow Six Siege'],'3,000 h'],[['叛乱：沙漠风暴','Insurgency: Sandstorm'],'1,400 h'],
    ['CS2','700 h'],[['猎杀：对决','Hunt: Showdown'],'600 h'],['ARC Raiders','500 h']
  ],
  genres:[
    [['多人射击','FPS'],'50+'],[['单机 3A','Single-player AAA'],'300+'],[['类银河战士恶魔城','Metroidvania'],'100+'],
    [['类魂','Soulslikes'],'50+'],[['策略战棋','Tactics'],'50+']
  ]
};

// 工作经历。把 upcoming 改成 false 并补充 notes 即可更新入职后的内容。
const positions = [
 {id:'r6', company:['腾讯','Tencent'], title:['彩虹六号：攻势','Rainbow Six Siege'], role:['游戏策划','Game Designer'],
  time:'2026.5–2026.9', art:'r6.jpg', logo:'r6-logo.png', url:'https://r6.qq.com/index.shtml',
  notes:[
    ['针对新手入门难点，设计游戏内 AI 助手，覆盖地图攻防、干员选择与阵容克制。输出功能需求并与研发协作，推动首版 Demo 落地。','Designed an in-game AI assistant for new players, covering map strategies, operator choices and team matchups. Worked with engineers to deliver the first demo.'],
    ['参与营销网页小游戏策划，将战术机制转化为轻量玩法。设计分周解锁的活动任务与阶段奖励，并跟进玩家反馈。','Adapted tactical mechanics for a promotional web game, designed weekly missions and reward milestones, and tracked playtest feedback.']
  ]},
 {id:'mech', company:['紫龙游戏','ZLONGAME'], title:['钢岚','Mecharashi'], role:['战斗策划','Combat Designer'],
  time:'2027.1–2027.2',upcoming:true,art:'mech.png',url:'https://mecharashi.zlongame.com/',notes:[]},
 {id:'ink', company:['BROKENCIGS Games','BROKENCIGS Games'], title:['Inkression','Inkression'], role:['游戏策划','Game Designer'],
  time:'2027.2–2027.5',upcoming:true,art:'ink.gif',logo:'ink-logo.png',url:'https://brokencigs.com/inkression/',notes:[]}
];

// 放入第一件 type 为 art 的作品后自动移除示意图。设为 false 可隐藏空的美术分区。
const showArtPreview=true;
const artSamples=[
 {type:'art',sample:true,status:'mock',title:['场景概念','Environment'],subject:['环境设计','Concept art'],art:'art-layout-1.svg'},
 {type:'art',sample:true,status:'mock',title:['界面设计','Interface'],subject:['UI / UX','UI / UX'],art:'art-layout-2.svg'},
 {type:'art',sample:true,status:'mock',title:['像素美术','Pixel art'],subject:['像素场景','Pixel environments'],art:'art-layout-3.svg'}
];
const categories = ['all','demo','study','art'];
// 每格可配置 art 封面、subject 主题、description 说明和 links 链接。
// 已完成后移除 status 字段。PDF 放到 assets/，也可以填外部作品地址。
const works = [
 {type:'demo',status:'planned',title:['类魂箱庭','Soulslike'],subject:['3D 箱庭动作游戏','3D action · Interconnected levels'],art:'castle.svg'},
 {type:'demo',status:'planned',title:['战术射击','Tactical FPS'],subject:['第一人称射击游戏','First-person shooter'],art:'tactical.svg'},
 {type:'demo',title:["Insomnia’s Toll","Insomnia’s Toll"],subject:['Rogue-lite 第三人称射击','Rogue-lite third-person shooter'],art:'insomnia.gif',
  description:['负责商店、技能树与交互设计，参与技能效果和冷却规则设计。通过随机场景与固定关卡的交替，结合敌人组合、刷新点位和波次配置，调节战斗节奏。','Designed the shop, skill tree and interfaces. Helped define ability effects and cooldowns, then tuned encounter pacing across random and handcrafted levels through enemy combinations, spawns and waves.'],
  links:[[['项目海报与玩法介绍','Poster & features'],'https://drive.google.com/drive/folders/1oPt4qeuMdpLlX3uhP0kuMhfwmP3pMQua?usp=sharing']]},
 {type:'study',title:['彩虹六号：围攻','Rainbow Six Siege'],subject:['地图装修与信息博弈','Site setup & information play'],art:'r6.jpg',
  description:['防守方如何通过加固、开洞和道具布置改变地图？从一局攻防的流程出发，分析空间结构、信息差与玩家决策的关系。','How do reinforcements, rotations and gadget placement reshape a map? This analysis follows a round to examine how space and information affect tactical choices.'],
  links:[[['阅读 PDF','Read PDF'],'assets/r6-analysis.pdf'],[['查看思维导图','View mind map'],'https://miro.com/app/board/uXjVG0gmiiM=/']]},
 {type:'study',title:['ARC Raiders','ARC Raiders'],subject:['游戏整体与系统投放','Core systems & resource distribution'],art:'arc.jpg',
  description:['拆解主题涵盖局外整备、局内探索、资源投放与撤离结算。完整文档暂未收录在本站。','Topics include pre-raid loadouts, exploration, resource distribution and extraction. The full document is not yet on this site.']},
 {type:'study',title:['猎杀：对决','Hunt: Showdown'],subject:['核心游戏循环','Core gameplay loops'],art:'hunt.jpg',
  description:['从追踪目标、争夺赏金到撤离，梳理三层游戏循环，分析单场决策与长期进度的关系。','An analysis of three gameplay loops, from tracking targets and contesting bounties to extracting, and the connection between match decisions and long-term progression.'],
  links:[[['阅读 PDF','Read PDF'],'assets/hunt-analysis.pdf']]},
 {type:'study',status:'draft',title:['致命躯壳 II','Mortal Shell II'],subject:['构筑系统','Character builds'],art:'mortal.jpg'},
 {type:'study',status:'draft',title:['明日方舟：终末地','Arknights: Endfield'],subject:['箱庭关卡','Level design'],art:'end.jpg'},
 {type:'study',status:'draft',title:['鸣潮','Wuthering Waves'],subject:['战斗系统','Combat systems'],art:'wuwa.jpg'}
];

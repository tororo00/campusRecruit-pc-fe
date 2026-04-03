// 接口地址
export const API_ROOT = "";

export const OSS_IMG_ROOT = "//storage.360buyimg.com/jd-campus/images";

export const PCLINK = "http://campus.jd.com/";

/** 是否首次显示弹窗提示 */
export const COOKIE_NAME = 'zp.sso.bubble';
// 主域名
export const MAIN_DOMAIN = process.env.envConfig === 'prod' ? "https://campus.jd.com" : "https://campus-pre.jd.com";
export const M_MAIN_DOMAIN = process.env.envConfig === 'prod' ? "https://zhaopin.jd.com" : "https://campus-pre.jd.com";
export const REQUEST_DOMAIN = process.env.envConfig === 'prod' ? "https://tmarket-mobile.jd.com" : "https://f-rec.jd.com";
export const WUTONG_DOMAIN = process.env.envConfig === 'prod' ? "http://wutongzhaopin.jd.com" : "http://wutong-unify-beta.jd.com";
export const NEW_LOGIN_URL = process.env.envConfig === 'prod' ? "https://passport-wutong-zhaopin-login-pro.pf.jd.com" : "https://passport-wutong-zhaopin-login-beta.local-pf.jd.com";
// 登录配置地址
export const LOGIN_DOMAIN = MAIN_DOMAIN + "/passport";
export const LOGIN_DOMAIN_FIND = MAIN_DOMAIN + "/auth";
/** 登录页 */
export const LOGIN_URL = `${LOGIN_DOMAIN}/#/login`;
/** 登录换绑手机号 */
export const REPLACE_BIND_PHONE_URL = `${LOGIN_DOMAIN_FIND}/#/rebind?returnUrl=`;
/** 找回账号记录 */
export const Find_ACCOUNT_URL = `${LOGIN_DOMAIN_FIND}/#/find?returnUrl=`;

export const PAGESIZE = 10;

export const FILEMAX = 20;

export const NOFILTERNAME = "不限";

export const INTERSHIPIMG =
  "https://storage.360buyimg.com/public.wechat.resume/web/1.0/static/intershipCode.png";

export const ANA_RES = {
  id: null,
  memberId: null,
  accountId: null,
  resumeNo: null,
  name: "王晏昭",
  sex: "男",
  birthday: null,
  birthdayString: null,
  type: null,
  idType: null,
  idTypeName: "",
  idNo: "",
  height: null,
  weight: null,
  maritalStatus: "已婚",
  maritalStatusName: "",
  politicsStatus: null,
  politicsStatusName: "",
  mobile: "13910851273",
  city: null,
  cityName: "",
  selfEvaluation:
    "见字不如见面，真诚希望有机会面谈。如荣幸加入贵公司，必将带着十余年积累的教育资源、政府资源，以及成熟管理能力，全身心投入实际工作中，创造应有的价值。",
  email: "13910851273@163.com",
  nationality: null,
  nationalityName: "",
  emergencyContract: null,
  emergencyContactPerson: null,
  school: null,
  professionType: null,
  profession: null,
  professionName: null,
  country: null,
  countryCode: null,
  isEducation: null,
  isEnglishAbility: null,
  isInternship: null,
  isWork: null,
  isBursary: null,
  isOther: null,
  createTime: null,
  creator: null,
  modifier: null,
  modifyTime: null,
  status: null,
  resumeSource: null,
  jiccIdentityId: null,
  intentionalBusiness: null,
  educationInfos: [
    {
      id: null,
      baseId: null,
      startDate: 1346428800000,
      startDateString: "2012.09.01",
      startDateStr: "2012.09",
      endDate: 1404144000000,
      endDateString: "2014.07.01",
      endDateStr: "2014.07",
      school: null,
      schoolName: "北京师范大学",
      schoolNameBak: null,
      subCollegeName: null,
      professionType: null,
      professionTypeName: "",
      profession: "教育经济与管理",
      professionDictName: "",
      professionName: null,
      educationBackground: null,
      educationBackgroundName: "",
      degree: "研究生",
      majorCourse: null,
      certifier: null,
      certifierContactInfo: null,
      overseasExperience: null,
      isHighestEducation: null,
      isUnifiedEnrollment: null,
      isFullTime: null,
      educationType: null,
      createTime: null,
      creator: null,
      modifier: null,
      modifyTime: null,
      status: null,
      educationRank: null,
    },
    {
      id: null,
      baseId: null,
      startDate: 1030809600000,
      startDateString: "2002.09.01",
      startDateStr: "2002.09",
      endDate: 1151683200000,
      endDateString: "2006.07.01",
      endDateStr: "2006.07",
      school: null,
      schoolName: "华中师范大学",
      schoolNameBak: null,
      subCollegeName: null,
      professionType: null,
      professionTypeName: "",
      profession: "汉语言文学",
      professionDictName: "",
      professionName: null,
      educationBackground: null,
      educationBackgroundName: "",
      degree: "本科",
      majorCourse: null,
      certifier: null,
      certifierContactInfo: null,
      overseasExperience: null,
      isHighestEducation: null,
      isUnifiedEnrollment: null,
      isFullTime: null,
      educationType: null,
      createTime: null,
      creator: null,
      modifier: null,
      modifyTime: null,
      status: null,
      educationRank: null,
    },
  ],
  englishAbilitys: [],
  foreignLanguages: [],
  rewardRecords: [],
  bursarys: [],
  competitions: [],
  internshipExperience: [
    {
      id: null,
      baseId: null,
      startDate: 1535731200000,
      startDateString: null,
      startDateStr: "2018.09",
      endDate: 1559318400000,
      endDateString: null,
      endDateStr: "2019.06",
      companyName: "上海逐元教育科技有限公司",
      companyScale: null,
      companyScaleName: null,
      companyNature: null,
      companyNatureName: null,
      companyIndustry: null,
      companyIndustryName: null,
      department: null,
      jobTitle: "助理城市经理(主持工作)",
      jobDescription:
        "一、主要管理工作\r1、根据总部要求，负责华北区域团队组建，搭建KA团队和CA团队，招聘兼职企业导师及学生助教；\r2、带领KA团队，公关院校招生就业处、就业指导中心等就业主管部门共建职小牛工作室，开展校级就业指导活动，院系就业指导活动，就业师资培训，求职大赛，以及职小牛名企实习生计划项目招生。上学期开展工作以来，招生数约 ，合作院校从0增加至20所、官方合作院校14所、校企共建工作室深度合作8所；\r3、管理CA职业顾问团队，配合进行活动宣讲、公开课讲授、辅导学员数量约1800人。\r二、合作院校\r截止目前合作的院校约20所：北京物资学院、中国石油大学、北京建筑大学、北京外国语大学、北京第二外国语学院、中国社会科学院大学、中国农业大学、中央民族大学、北京科技大学、中华女子学院、北京工商大学、首都经济贸易大学、中央美术学院、北京服装学院、北京联合大学、中国政法大学、北京理工大学、北京林业大学、北京交通大学、中国劳动关系学院等.\r三、\r主修课程与活动\r1、就业指导系列讲座\r2、就业实战能力提升训练营\r3、就业师资培训(学院辅书记培训、辅导员培训)\r4、一对一就业咨询(驻点预约咨询)\r5、职崖选修课、必修课(选派师资授课)\r5、课题申报(含图书出版)\r6、职场模拟大赛\r7、企业参访\r8、就业研讨会议\r9、职小牛名企实习计划(学生自费或学校采购)\r10、企业品牌入驻工作室(企业雇主品牌曝光、企业校园招聘等)",
      certifier: null,
      certifierContactInfo: null,
      isWorkJd: null,
      experienceType: null,
      createTime: null,
      creator: null,
      modifier: null,
      modifyTime: null,
      status: null,
    },
    {
      id: null,
      baseId: null,
      startDate: 1517414400000,
      startDateString: null,
      startDateStr: "2018.02",
      endDate: 1533052800000,
      endDateString: null,
      endDateStr: "2018.08",
      companyName: "北京新众传媒科技有限公司",
      companyScale: null,
      companyScaleName: null,
      companyNature: null,
      companyNatureName: null,
      companyIndustry: null,
      companyIndustryName: null,
      department: null,
      jobTitle: "高校事业部总监",
      jobDescription:
        "创业型广告代理公司，以合伙人身份加入，组建高校事业部团队，成功获得新潮传媒一级代理资质。\r主要负责项目有中国农业银行独家冠名的央视《中国诗词大会第三季》品宣工作；新潮传媒高校广告电子屏投放项目策划，等。",
      certifier: null,
      certifierContactInfo: null,
      isWorkJd: null,
      experienceType: null,
      createTime: null,
      creator: null,
      modifier: null,
      modifyTime: null,
      status: null,
    },
    {
      id: null,
      baseId: null,
      startDate: 1356969600000,
      startDateString: null,
      startDateStr: "2013.01",
      endDate: 1514736000000,
      endDateString: null,
      endDateStr: "2018.01",
      companyName: "中译语通科技股份有限公司",
      companyScale: null,
      companyScaleName: null,
      companyNature: null,
      companyNatureName: null,
      companyIndustry: null,
      companyIndustryName: null,
      department: null,
      jobTitle: "院校事业部副总监",
      jobDescription:
        "一、策划实施跨语言大数据联盟项目\r主要负责“跨语言大数据联盟项目”(简称：LBDA)，开展新型全方位校企合作。LBDA是一个全球性、多领域、多语言的基于大数据资源开放与共享的政产学研多方合作平台。校企合作覆盖计算机、语言、法律、新闻、经管等垂直领域，涵盖实践型师资培训班、语言和大数据教学实验室、科研项目申报、双创项目以及实习实践等横向课题的共建。2017年底LBDA成员规模约200家。牵头负责或参与的主要项目如下：\r1、中译语通与中国人民大学新闻学院共建“国家传播战略研究中心”\r2、中译语通与中国人民大学新闻学院共建全球新闻大数据实验平台\r3、中译语通与维也纳大学共建联合实验室\r4、参与《陕西省“一带一路”语言服务及大数据平台》项目策划及申报\r5、中译语通与中国政法大学共建跨语言大数据教学实践基地和实验室\r6、中标澳门理工学院“中葡英语音识别同传系统”，项目金额约500万元\r7、中标天津外国语大学“日语纠错系统”项目，项目金额约300万元\r8、中译语通与黑龙江大学共建“黑龙江大学俄语研究与语言服务中心”，承接“俄语语音识别系统”项目金额约280万元\r9、策划中译语通—中国地质大学地学大数据实验室\r10、策划中译语通—中央财经大学金融大数据实验室\r11、策划北京第二外国语学院首都国际交往中心语言人才培养基地项目申报，项目预算约130万元\r二、其他主要项目经历\r1、负责“联合国语言人才培训体系(UNLPP)”项目运营团队及专家团队的组建和管理工作。UNLPP项目全国授权考试中心和全国授权培训中心的开发和管理。\r2、中国银行、中国农业银行、中国移动、中国出版集团等单位校园招聘项目外语综合能力测评工作。\r3、中国石油、中海油、北京经济技术开发区、佳能中国、中国银联等企事业员工外语培训。\r4、策划组织“中国翻译职业交流大会”(三届)。\r5、策划和实施英国诺丁汉特伦特大学“国际传播”硕士项目。\r6、参与筹建“中国作品对外传播中心”。\r7、参与筹建“中国翻译研究中心”\r8、参与“国际语言认证云教育平台及移动客户端应用”项目申报(国家新闻出版改革发展项目库入库项目)。",
      certifier: null,
      certifierContactInfo: null,
      isWorkJd: null,
      experienceType: null,
      createTime: null,
      creator: null,
      modifier: null,
      modifyTime: null,
      status: null,
    },
    {
      id: null,
      baseId: null,
      startDate: 1241107200000,
      startDateString: null,
      startDateStr: "2009.05",
      endDate: 1354291200000,
      endDateString: null,
      endDateStr: "2012.12",
      companyName: "中国对外翻译有限公司(原中国对外翻译出版有限公司)",
      companyScale: null,
      companyScaleName: null,
      companyNature: null,
      companyNatureName: null,
      companyIndustry: null,
      companyIndustryName: null,
      department: null,
      jobTitle: "培训中心副主任",
      jobDescription:
        "1、组建“中译”，直线汇报公司总经理助理。\r2、开展“全国翻译资格水平考试”培训项目，首获人社部和和外文局颁发的“CATTI指定培训机构”称号。\r3、与北大、北外、北语、天外、上外、外交学院等30余所知名院校建立校企合作关系，培训在校生人数约4000人。\r4、主导翻译硕士(MTI)考研培训项目，开展线上线下培训业务，实现初试通过率75%，复试通过率89%。\r5、与中国翻译协会合作，实施全国翻译院校师资培训项目，参训人次达1800。\r6、组织上海世博会、深圳大运会、南京青奥会、中非论坛等国际赛事和活动的语言服务支持工作。\r7、开发中译杯全国口译大赛项目，参赛院校达200余所。\r8、借调青岛分公司，督导分公司筹建工作，对接开发区政府部门，争取多项政府优惠政策。",
      certifier: null,
      certifierContactInfo: null,
      isWorkJd: null,
      experienceType: null,
      createTime: null,
      creator: null,
      modifier: null,
      modifyTime: null,
      status: null,
    },
    {
      id: null,
      baseId: null,
      startDate: 1151683200000,
      startDateString: null,
      startDateStr: "2006.07",
      endDate: 1238515200000,
      endDateString: null,
      endDateStr: "2009.04",
      companyName: "北京华夏方舟教育咨询有限公司",
      companyScale: null,
      companyScaleName: null,
      companyNature: null,
      companyNatureName: null,
      companyIndustry: null,
      companyIndustryName: null,
      department: null,
      jobTitle: "大区经理",
      jobDescription:
        "1、组建江苏、浙江、安徽、湖北等地区的招生团队，团队规模约 。\r2、成人自考项目学历教育招生，年均招生人数约800人。\r3、航空、游轮、高铁等行业非学历教育 培训项目，年均招生人数约1000人。",
      certifier: null,
      certifierContactInfo: null,
      isWorkJd: null,
      experienceType: null,
      createTime: null,
      creator: null,
      modifier: null,
      modifyTime: null,
      status: null,
    },
  ],
  familyMembers: [],
  otherInfos: [
    {
      id: null,
      baseId: null,
      isPostDeployment: null,
      hopeCity: "",
      hopeCityName: "",
      firstHopeCityCode: null,
      secondHopeCity: null,
      secondHopeCityCode: null,
      thirdHopeCity: null,
      thirdHopeCityCode: null,
      isRelationJd: null,
      infoSource: null,
      infoSourceName: null,
      expectedEnterTime: null,
      expectedEnterTimeString: null,
      createTime: null,
      creator: null,
      modifier: null,
      modifyTime: null,
      status: null,
      interviewCity: null,
      interviewCityName: null,
      isAdjust: null,
    },
  ],
  projectExperiences: [],
  resumeCertificates: [],
  englishAbility: null,
  rewardRecord: null,
  otherInfo: {
    id: null,
    baseId: null,
    isPostDeployment: null,
    hopeCity: "",
    hopeCityName: "",
    firstHopeCityCode: null,
    secondHopeCity: null,
    secondHopeCityCode: null,
    thirdHopeCity: null,
    thirdHopeCityCode: null,
    isRelationJd: null,
    infoSource: null,
    infoSourceName: null,
    expectedEnterTime: null,
    expectedEnterTimeString: null,
    createTime: null,
    creator: null,
    modifier: null,
    modifyTime: null,
    status: null,
    interviewCity: null,
    interviewCityName: null,
    isAdjust: null,
  },
  reAttachmentList: null,
  fullAttribute: 0,
  photoUrl: null,
  videoUrl: "http://storage.jd.local/rec.jd.com/20200608test02.doc",
  priPhotoUrl: null,
};
export const projectNoticeTGT =
  "如有问题，可联系TGT官方邮箱TGT@jd.com，我们将在48小时内回复，也欢迎向TGT官方邮箱进行简历推荐或自荐。紧急事宜，可致电校招官方电话400-618-5106（服务时间为工作日 9:00-18:00）。";
export const tabs = [
  {
    title: "实习生计划 JD YOUNG",
    shortTitle: "YOUNG",
    key: "1",
    content: {
      title: "实习生",
    },
    features: [
      {
        title: "Yes",
        content:
          "寻找对的你！作为优秀年轻人才的重点储备池，提前pick与京东价值观匹配的同学，有机会快人一步拿到应届生校招项目（JDS/TET/TGT）录用函噢~",
      },
      {
        title: "Outstanding",
        content:
          "期待优秀的你！经过面试层层选拔，遇见和见证能力突出、燃力实足的你。应届高留用率，非应届表现优异更能获得JDS/TET终面直通卡！",
      },
      {
        title: "Unlimited",
        content:
          "提供不设限的舞台！让更多优秀的同学有机会体验京东的核心业务、了解京东的价值主张，通过内部培养，让燃力飞扬~",
      },
      {
        title: "Numerous",
        content:
          "众多福利等你来打卡！你将获得心仪的报酬，更有节假日礼盒、餐补、福利券……总部的同学还能体验健身房、健康咨询室、数百档口的餐厅...！",
      },
      {
        title: "Grow up",
        content:
          "成长体验就等你来！为您准备专属成长计划、清晰的留用路径、Mentor的悉心带教，北京职场入职即有3天脱产培训！",
      },
    ],
    require: [
      {
        title: "本硕博在校生",
        content: "统招本硕博在校生",
      },
      {
        title: "燃力实足满怀热爱",
        content:
          "拥有长期投身零售、物流、科技、健康等业务的初心；不惧挑战，积极抗压，坚韧自律，追求个人价值实现与事业成功",
      },
      {
        title: "开朗乐观",
        content: "积极看待问题、快速适应多元化工作环境",
      },
      {
        title: "责任感",
        content: "强烈的责任意识，擅长多任务、跨部门的协同与推进",
      },
      {
        title: "好奇心",
        content: "渴望学习新知识、新技能、新经验并为己所用",
      },
    ],
    recruit: [
      {
        title: "网申/内推",
        content: "全年开放",
      },
      {
        title: "测评",
        content: "简历筛选通过后24h内发出",
      },
      {
        title: "远程面试",
        content: "全年开放",
      },
      {
        title: "Offer发放",
        content: "审批通过后随时发出",
      },
    ],
  },
  {
    title: "新星计划 JD STAR",
    shortTitle: "新星",
    key: "2",
    features: [
      {
        title: "全程辅导",
        content:
          "在JDS培养计划中，每一位同学都设有专属导师，帮助你快速融入公司、了解公司文化，导师也会持续关注每一位JD STAR的成长与发展，在每一个关键职业阶段都会为同学们提供辅导和专业训练，助你更快到达你想要的未来",
      },
      {
        title: "年轻活力",
        content:
          "在这里你将与数千位其他JD STAR一同成长，一起拼搏。近三年来JD STAR的同学平均年龄25岁，最小年龄20岁，95后占比超过80%，和年轻活力的我们一同创造更精彩的未来！",
      },
      {
        title: "新星训练营",
        content:
          "JD STAR新星训练营由集团统一开展，你将和来自全集团各业务单元的JD STAR们汇聚，通过课程、素拓、分享等多种形式，挑战自我精力、体力、脑力的极限，助力大家构建公司全览认知，跨业务单元融合，顺利完成学生到职场人的快速蜕变成长！",
      },
      {
        title: "快速发展",
        content:
          "在每个培养阶段中，公司会通过科学测评的方式，让你更明晰自己的特点及未来职业发展规划，并将根据你的意愿和综合能力，提供职务拓展、短期体验、项目历练等机会助你快速发展",
      },
    ],
    require: [
      {
        title: "2026届本科/硕士/博士毕业生",
        content:
          "2026届本科/硕士/博士毕业生（毕业时间：2025年10月-2026年9月；国内外高校毕业生，均以毕业证注明时间为准）",
      },
      {
        title: "热爱电商与互联网",
        content:
          "拥有长期投身零售、物流、科技、健康、国际化等业务的初心；不惧挑战，积极抗压，坚韧自律，追求个人价值实现与事业成功",
      },
      {
        title: "自我迭代",
        content: "强烈的自驱力、好奇心与求知欲，具备逻辑化与多元化的思考方式",
      },
      {
        title: "责任感",
        content:
          "出色的沟通能力，强烈的责任意识，擅长多任务、跨部门的协同与推进",
      },
      {
        title: "出色语言能力",
        content: "至少具备一门外语的良好沟通能力",
      },
    ],
    recruit: [
      {
        title: "实习留用",
        content: "3月9日-4月30日",
      },
      {
        title: "终面直通卡兑现",
        content: "已完成",
      },
      {
        title: "网申/内推",
        content: "3月9日-4月30日",
      },
      {
        title: "测评/笔试",
        content: "简历筛选通过后发送",
      },
      {
        title: "面试",
        content: "3月-6月",
      },
      {
        title: "Offer发放",
        content: "审批通过后随时发出",
      },
    ],
  },
  {
    title: "管理培训生 TET",
    shortTitle: "管理",
    key: "3",
    features: [
      {
        title: "全程指导",
        content:
          "在专属培养计划中，管培生项目组将全程与管培生一起，帮助其融入公司、了解公司文化，持续关注管培生的成长与发展，并在相应的阶段配备专属导师，以激发和培养在全局视野、思维决策、变革应对等领导能力。",
      },
      {
        title: "灵活轮岗",
        content:
          "根据你期望发展的业务方向为你提供京东集团全业务版块的轮岗机会，为期6个月的轮岗中将集中轮岗与自由轮岗相结合，深入的核心业务轮岗让你全方位了解公司运营价值链，并通过轮岗实践双向选择匹配的岗位，实现个人成长与价值创造！",
      },
      {
        title: "多元培训",
        content:
          "我们将管培生的培养划分为3个阶段“雏鹰、展翅、翱翔”，清晰定义每一培养阶段的目标、培养方式及内容。让你更加清晰自己的成长路径及每一培养阶段的能力要求，激励你不断挑战与突破自我。",
      },
      {
        title: "职业通道",
        content:
          "在每个培养阶段中，公司将根据你的能力诊断为您提供职务拓展、短期体验、项目历练等多种机会，并通过人才盘点、360评估、全景反馈等多种方式科学、客观进行评价，以提供横、纵向发展的机会。",
      },
    ],
    require: [
      {
        title: "2026届本科及硕士毕业生",
        content: "2026届本科及硕士毕业生（毕业时间：2025年10月-2026年9月；国内外高校毕业生，均以毕业证注明时间为准）",
      },
      {
        title: "热爱电商与互联网",
        content:
          "拥有长期投身零售、物流、科技、健康、国际化等业务的初心；不惧挑战，积极抗压，坚韧自律，追求个人价值实现与事业成功",
      },
      {
        title: "自我迭代",
        content: "强烈的自驱力、好奇心与求知欲，具备逻辑化与多元化的思考方式",
      },
      {
        title: "责任感",
        content:
          "出色的沟通能力，强烈的责任意识，擅长多任务、跨部门的协同与推进",
      },
      {
        title: "出色语言能力",
        content: "至少具备一门外语的良好沟通能力",
      },
    ],
    recruit: [
      {
        title: "实习留用",
        content: "2月26日-4月15日",
      },
      {
        title: "终面直通卡兑现",
        content: "已完成",
      },
      {
        title: "网申/内推",
        content: "2月26日-4月15日",
      },
      {
        title: "测评/笔试",
        content: "简历筛选通过后发送",
      },
      {
        title: "面试",
        content: "3月-4月",
      },
      {
        title: "Offer发放",
        content: "审批通过后随时发出",
      },
    ],
  },
  {
    title: "顶尖青年技术天才计划 TGT",
    shortTitle: "TGT",
    keyword: 'tgt',
    key: "4",
    content: {
      title: "博士管培生",
    },
    features: [
      {
        title: "丰富的技术应用场景和<p></p>海量优质产业数据",
        content:
          "<ul><li>作为一家以供应链为基础的技术与服务企业，京东在零售、物流、科技、健康、工业、产发等丰富的产业布局，积累了扎实的行业Know-How 和海量优质的产业数据</li><li>京东的AI大模型率先完成大规模产业实践，完备的供应链基础+充足的算力保障，为技术落地提供最广泛的应用场景和最有力的资源支持</li></ul>",
      },
      {
        title: "强调长期主义<p></p>的人才选拔与培养",
        content:
          "<ul><li>我们为毕业两年内的全球技术天才搭建广阔的平台，全方位助力TGT突破技术疆界，探索未来科技无限可能</li><li>“技术导师+业务导师+成长导师”三导师培养机制，全面助力你飞速成长</li></ul>",
      },
      {
        title: "行业顶级的薪酬回报和<p></p>全面的福利关怀",
        content:
          "<ul><li>薪酬不设上限</li><li>全面完备的福利体系和健全的生活保障助你心无旁骛投身技术突破</li></ul>",
      },
      // {
      //   title: "行业交流",
      //   content:
      //     "学术交流激励，“走出去”感受最前沿的技术氛围，有机会参与国际顶会与技术大牛近距离接触；领域顶尖大咖交流，“请进来”分享前沿技术的探索经验，与大咖过招。",
      // },
    ],
    require: [
      {
        title: "致力于用技术改变世界，也渴望用技术创造更多美好",
        content: "京东的AI技术不止是效率工具，也承载着「让生活更美好」的使命。和京东一起攻坚前沿技术难题、 探索未知边界的同时，希望你同样渴望用技术为社会带来更多可见、可感的美好",
      },
      {
        title: "过硬的技术实力和出色的研究潜力",
        content:
          "在权威期刊或顶级会议发表过高质量、有影响力的论文，获得过相关领域的技术专利或在知名赛事中取得过重量级的奖项",
      },
      {
        title: "颠覆性的技术思考和创新能力",
        content: "对某一技术领域或方向有深刻的见解，敢于突破传统的技术框架、探索技术边界，渴望用颠覆性的技术突破创造新的价值",
      },
    ],
    recruit: [
      {
        title: "网申/内推",
        content: "全年开放",
      },
      {
        title: "在线测评",
        content: "全年开放(TGT实习生无需测评)",
      },
      {
        title: "面试",
        content: "全年开放",
      },
      {
        title: "Offer发放",
        content: "审批通过后随时发出",
      },
    ],
    notice: projectNoticeTGT,
  },
  {
    title: "新锐之星",
    shortTitle: "新锐",
    keyword: 'newStar',
    key: "5",
    content: {
      title: "实习生",
    },
    recruit: [
      {
        title: "网申/内推",
        content: "3月9日-4月30日",
      },
      {
        title: "测评",
        content: "简历筛选通过后发送",
      },
      {
        title: "面试",
        content: "3月-5月",
      },
      {
        title: "Offer发放",
        content: "审批通过后随时发出",
      },
    ],
    features: [
      {
        title: "完善的培养体系和保障机制",
        content:
          "新锐入职后有完善的培养体系，包含从“文化融入”到“独当一面上台阶”五个培养阶段。全方位的保障机制，即五险一金等，给前进路上的你和家人提供最踏实、安心的保障。",
      },
      {
        title: "遍布全球的工作机会",
        content:
          "遍布全球的工作机会，国内外300+城市的灵活选择。家门口的工作，是生活的智慧之选。在这里，工作不仅是职责，更是融入日常生活的纽带，你能真切地看到自己工作的价值。",
      },
      {
        title: "成长在一线，成才不设限",
        content:
          "深入业务前线，在仓库、分拣中心、配送站、客服中心等岗位实操中锻炼成长，真正理解业务痛点、流程和团队运作。短期内可晋升为组长/主管，长期成为从基层做起“懂基层、能打仗、高成长”的管理者/骨干。",
      },

    ],
    require: [
        {
          title: "2026届专科/本科毕业生",
          content: "2026届专科/本科毕业生（毕业时间:2025年10月-2026年9月；国内外高校毕业生，均以毕业证注明时间为准）",
        },
        {
          title: "追求进步",
          content:
            "对自己有清晰认知，对现状永不满足，追求更高的发展与目标",
        },
        {
          title: "尽职尽责",
          content: "吃苦耐劳，积极作为，愿意担责和发起行动，能协调资源帮助大家解决问题",
        },
      {
        title: "主动思考",
        content: "有好奇心，遇到不懂的地方主动发问，通过独立思考与积极的态度保持高速成长",
      },
    ],
    notice:
      '如有问题，可联系京东校招官方邮箱campus@jd.com，我们将在工作日24小时内回复。',
  },
  //   {
  //     title: '零售未来之星',
  //     shortTitle: '未来之星',
  //     key: '7',
  //     recruit: [
  //       {
  //         title: '网申/内推',
  //         content: '2月13日-5月30日'
  //       },
  //       {
  //         title: '笔试',
  //         content: '2月-4月'
  //       },
  //       {
  //         title: '面试',
  //         content: '2月-5月'
  //       },
  //       {
  //         title: 'Offer发放',
  //         content: '面试通过后随时发放'
  //       }
  //     ],
  //     notice: "注：以上为北京时间，最终以实际通知为准，其它问题请点击上方\"问题答疑\";更多校招问题请邮件至sczpyy@jd.com咨询"
  //   },
];

export const projectNotice =
"如有问题，可联系京东校招官方邮箱campus@jd.com，我们将在工作日24小时内回复；紧急事宜，可致电校招官方电话400-618-5106（服务时间为工作日9:00-18:00）。";
export const newStarNotice =
"如有问题，可联系京东校招官方邮箱campus@jd.com，我们将在工作日24小时内回复。";
const imgList = {
  ppt:
    "https://img12.360buyimg.com/imagetools/jfs/t1/218495/1/30432/4904/647469f8F50081e58/f1fe7fbe68bb7c0c.png",
  excel:
    "https://img14.360buyimg.com/imagetools/jfs/t1/75280/30/21465/3136/647469f8F7d111173/8f46f4ce5caa710e.png",
  pdf:
    "https://img12.360buyimg.com/imagetools/jfs/t1/106522/24/21713/3849/647469f8F3bf6b5cd/76e265edc05edca3.png",
  image:
    "https://img11.360buyimg.com/imagetools/jfs/t1/104741/6/41062/4250/647469f8F46b01929/6812039cd12ec803.png",
};
export const fileTypeMap = {
  pdf: imgList["pdf"],
  png: imgList["image"],
  jpeg: imgList["image"],
  jpg: imgList["image"],
  xls: imgList["excel"],
  xlsx: imgList["excel"],
  excel: imgList["excel"],
  pptx: imgList["ppt"],
  ppt: imgList["ppt"],
};

export const closeImg =
  "https://img14.360buyimg.com/imagetools/jfs/t1/219574/1/30786/422/6475a59aF0dd3615e/9788f7535fe09b11.png";

export const fileTypeList = [
  "STAGE_PERSONAL_RESUME",
  "STAGE_PERSONAL_INFORMATION",
  "STAGE_PERSONAL_SHOW",
  "STAGE_PERSONAL_PHOTO",
  "STAGE_PERSONAL_CERTIFICATE",
  "STAGE_PERSONAL_TRANSCRIPT",
];
export const fileTypeNameMap = {
  STAGE_PERSONAL_RESUME: "个人最新简历",
  STAGE_PERSONAL_INFORMATION: "个人信息采集表",
  STAGE_PERSONAL_SHOW: "风采展示PPT",
  STAGE_PERSONAL_PHOTO: "生活照",
  STAGE_PERSONAL_CERTIFICATE: "证件照",
  STAGE_PERSONAL_TRANSCRIPT: "成绩单",
};

/**
 * 实习生计划
 */
export const INTERNSHIP_PLANS = ["JD_YOUNG", "WL_YOUNG"];


// 技术方向
export const technology = [
  {
    key: 'one',
    technologyTitle: '聚焦技术突破和社会价值的前沿课题',
    beautiful: '在京东做技术，探索未来的同时，也承载着「让生活更美好」的浪漫使命',
    technicalDirection: '多模态大模型与应用方向',
    technicalDirectionList: [
      '多模态理解与内容生成',
      '垂类行业大模型训练与应用',
      '基于强化学习与多Agent架构的应用探索',
    ]
  },
  {
    key: 'two',
    technologyTitle: '聚焦技术突破和社会价值的前沿课题',
    beautiful: '在京东做技术，探索未来的同时，也承载着「让生活更美好」的浪漫使命',
    technicalDirection: '机器学习方向',
    technicalDirectionList: [
      '分布式机器学习模型的部署与优化',
      '多智能体强化学习在决策与运筹领域的研究探索',
      '新一代机器学习统一框架的设计探索'
    ]
  },
  {
    key: 'three',
    technologyTitle: '聚焦技术突破和社会价值的前沿课题',
    beautiful: '在京东做技术，探索未来的同时，也承载着「让生活更美好」的浪漫使命',
    technicalDirection: '搜索推荐广告方向',
    technicalDirectionList: [
      '生成式大模型在搜推广领域中的研究探索',
      '大模型在计算博弈中的机制创新',
      '多语言多模态在搜推领域的前沿探索'
    ]
  },
  {
    key: 'four',
    technologyTitle: '聚焦技术突破和社会价值的前沿课题',
    beautiful: '在京东做技术，探索未来的同时，也承载着「让生活更美好」的浪漫使命',
    technicalDirection: '空间与具身智能方向',
    technicalDirectionList: [
      '多模态空间感知与重建',
      'VLA 端到端大模型',
      '世界模型的探索与应用研究',
    ]
  },
  {
    key: 'five',
    technologyTitle: '聚焦技术突破和社会价值的前沿课题',
    beautiful: '在京东做技术，探索未来的同时，也承载着「让生活更美好」的浪漫使命',
    technicalDirection: '高性能与云计算方向',
    technicalDirectionList: [
      '云原生异构AI算力调度与计算优化',
      'AI高性能存储',
      '高性能计算中的并行优化',
    ]
  },
  {
    key: 'six',
    technologyTitle: '聚焦技术突破和社会价值的前沿课题',
    beautiful: '在京东做技术，探索未来的同时，也承载着「让生活更美好」的浪漫使命',
    technicalDirection: '大数据方向',
    technicalDirectionList: [
      '大数据计算引擎优化',
      '大数据计算分析 SQL 代码生成',
      '大数据融合计算优化',
    ]
  },
  {
    key: 'seven',
    technologyTitle: '聚焦技术突破和社会价值的前沿课题',
    beautiful: '在京东做技术，探索未来的同时，也承载着「让生活更美好」的浪漫使命',
    technicalDirection: 'AI Infra 方向',
    technicalDirectionList: [
      '大规模分布式训练集群的优化',
      '大模型推理引擎软硬件编译优化',
      '异构计算设备推理引擎优化',
    ]
  },
  {
    key: 'eight',
    technologyTitle: '聚焦技术突破和社会价值的前沿课题',
    beautiful: '在京东做技术，探索未来的同时，也承载着「让生活更美好」的浪漫使命',
    technicalDirection: '安全方向',
    technicalDirectionList: [
      '多模态安全大模型',
      '大模型安全攻防研究',
      '多智能体在安全领域下的探索研究',
    ]
  },
];
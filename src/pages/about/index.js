import React from 'react'
import styles from './index.less'
import {OSS_IMG_ROOT} from '~/constrants'
import Swiper from '~/components/Swiper';
import {
    imgAboutIndex, imgAbout2, imgAbout3, imgAbout4,
    bj1Img, bj2Img, bj3Img, bj4Img, bj5Img,
    sh1Img, sh2Img, sh3Img, sh4Img, sh5Img,
    sz1Img, sz2Img, sz3Img, sz4Img, sz5Img,
    cd1Img, cd2Img, cd3Img, cd4Img, cd5Img,
    jk1Img, jk2Img, jk3Img,
    wl1Img, wl2Img, wl3Img,
    kj1Img, kj2Img, kj3Img,
} from '~/assets'
import {connect} from 'dva'
import {Anchor} from 'antd';

const {Link} = Anchor;

const imgAboutLS1 = `${OSS_IMG_ROOT}/about-ls-1.png`
const imgAboutLS2 = `${OSS_IMG_ROOT}/about-ls-2.png`
const imgAboutLS3 = `${OSS_IMG_ROOT}/about-ls-3.png`

const imgAboutKJ1 = `${OSS_IMG_ROOT}/about-kj-1.png`
const imgAboutKJ2 = `${OSS_IMG_ROOT}/about-kj-2.png`
const imgAboutKJ3 = `${OSS_IMG_ROOT}/about-kj-3.png`

const imgAboutWL1 = `${OSS_IMG_ROOT}/about-wl-1.png`
const imgAboutWL2 = `${OSS_IMG_ROOT}/about-wl-2.png`
const imgAboutWL3 = `${OSS_IMG_ROOT}/about-wl-3.png`

const imgAboutJK1 = `${OSS_IMG_ROOT}/about-ls-1.png`
const imgAboutJK2 = `${OSS_IMG_ROOT}/about-ls-2.png`
const imgAboutJK3 = `${OSS_IMG_ROOT}/about-ls-3.png`

const imgAboutWork1 = `${OSS_IMG_ROOT}/about-work-1.png`
const imgAboutWork2 = `${OSS_IMG_ROOT}/about-work-2.png`
const imgAboutWork3 = `${OSS_IMG_ROOT}/about-work-3.png`
const imgAboutWork4 = `${OSS_IMG_ROOT}/about-work-4.png`
const imgAboutWork5 = `${OSS_IMG_ROOT}/about-work-5.png`

const links = [
    {href: 'indroduce', title: '公司简介'},
    {href: 'cultrue', title: '企业文化'},
    {href: 'founder', title: '企业创始人'},
    {href: 'welfare', title: '薪酬福利'},
    {href: 'business', title: '业务平台'},
    {href: 'bigEvent', title: '大事记'},
    {href: 'environment', title: '工作环境'}
]

const mapProps = ({g: {showHead}}) => {
    return {
        showHead,
    }
}

@connect(mapProps, null)
class About extends React.PureComponent {
    anchorActive = React.createRef()
    eventSwiperRef = React.createRef()
    palceSwiperRef = React.createRef()

    constructor(props) {
        super(props)

        const bgs = [
            {
                title: '京东零售集团',
                intro: '京东零售集团坚持“以信赖为基础、以客户为中心的价值创造”的经营理念，持续创新，不断为用户和合作伙伴创造价值。京东零售集团致力于在不同的消费场景和连接终端上，通过强大的供应链、数据、技术以及营销能力，在正确的时间、正确的地点为客户提供适合他们的产品和服务。过去十七年，京东零售已完成电脑数码、手机、家电、消费品、时尚、家居、生鲜、生活服务、工业品等全品类覆盖。',
                imgs: [imgAboutLS1, imgAboutLS2, imgAboutLS3]
            },
            {
                title: '京东科技集团',
                intro: '京东科技是京东集团旗下专注于以技术为政企客户服务的业务子集团，秉承科技引领、助力城市及产业数智化升级的使命，致力于为政府、企业、金融机构等各类客户提供全价值链的技术性产品与服务。基于人工智能、云计算、大数据、物联网等前沿科技，依托京东多年耕耘供应链的积累，京东科技是最懂产业的数智化解决方案提供商，面向不同行业提供以供应链为基础的数智化解决方案。',
                imgs: [kj1Img, kj2Img, kj3Img]
            },
            {
                title: '京东物流集团',
                intro: '京东集团2007年开始自建物流，2017年4月25日正式成立京东物流集团。京东物流是中国领先的技术驱动的供应链解决方案及物流服务商，以“技术驱动，引领全球高效流通和可持续发展”为使命，致力于成为全球最值得信赖的供应链基础设施服务商。京东物流正坚持“体验为本、技术驱动、效率制胜”核心发展战略，携手社会各界共建全球智能供应链基础网络（GSSC），为客户提供一体化供应链解决方案，为消费者提供“有速度更有温度”的高品质物流服务。',
                imgs: [wl1Img, wl2Img, wl3Img]
            },
            {
                title: '京东健康集团',
                intro: '2020年12月，京东健康于香港联交所主板上市。基于“以供应链为核心、医疗服务为抓手、数字驱动的用户全生命周期全场景的健康管理平台”的战略定位，京东健康已经实现全面、完整的“互联网+医疗健康”布局，产品及服务可覆盖医药健康实物全产业链、医疗全流程、健康全场景、用户全生命周期。',
                imgs: [jk1Img, jk2Img, jk3Img]
            }
        ]

        this.state = {
            anchorActiveStyle: {},
            anchorIndex: 0,
            activeAnchor: 0,
            bgs,
            years: ['2020', '2017', '2014', '2010', '2004'],
            // activeYear: '2020',
            place: ['北京', '上海', '深圳', '成都'],
            activePlace: 0,
            placePic: [
                [bj1Img, bj2Img, bj3Img, bj4Img, bj5Img],
                [sh1Img, sh2Img, sh3Img, sh4Img, sh5Img],
                [sz1Img, sz2Img, sz3Img, sz4Img, sz5Img],
                [cd1Img, cd2Img, cd3Img, cd4Img, cd5Img],
            ],
            events: [
                {
                    year: "2025",
                    months: [
                        {
                            month: "9",
                            title: "京东在京投入70亿建青年人才公寓，首批实习生免费拎包入住。"
                        },
                        {
                            month: "8",
                            title: "京东集团连续四年位列中国民营企业500强第一。"
                        },
                        {
                            month: "7",
                            title: "京东排名2025年世界500强44位，连续10年上榜打造中国民企标杆力量。"
                        },
                    ]
                },
                {
                    year: "2024",
                    months: [
                        {
                            month: "10",
                            title: "《福布斯》发布了“2024年全球最佳雇主榜单”，京东连续八年上榜，也是全球零售行业唯一上榜的中国企业。"
                        },
                        {
                            month: '3',
                            title: "使命升级为“技术为本，让生活更美好”。"
                        },
                        
                    ]
                },
                {
                    year: '2023',
                    months: [
                        {
                            month: '6',
                            title: '提出下一个20年“35711”梦想。'
                        },
                    ]
                },
                {
                    year: '2022',
                    months: [
                        {
                            month: '3-5',
                            title: '京东累计投入20亿元用于多地抗疫保供，其中在上海，京东物流运送物资超15万吨，从全国调派5000多名快递员、分拣员等驰援。'
                        },
                    ]
                },
                {
                    year: '2021',
                    months: [
                        {
                            month: '5',
                            title: '京东物流正式于香港联交所主板上市。'
                        },
                    ]
                },
                {
                    year: '2020', months: [
                        {
                            month: '12',
                            title: '京东健康正式于香港联交所主板上市。'
                        },
                        {
                            month: '6',
                            title: '京东集团正式在香港联交所二次上市，募集资金近300亿港元，用于投资以供应链为基础的关键技术创新，以进一步提升用户体验及提高运营效率。'
                        }
                    ]
                }, {
                    year: '2019', months: [
                        {
                            month: '11',
                            title: '京东健康完成A轮优先股融资，投后估值约70亿美元。'
                        },
                        {
                            month: '10',
                            title: '全域社交电商平台 “京喜”正式接入“微信-发现-购物”一级入口，通过高质价比的好物及丰富的社交玩法，为用户带来省钱省心的购物体验。'
                        },
                        {
                            month: '8',
                            title: '京东集团入选科技部国家人工智能开放创新平台名单，领衔国家新一代智能供应链人工智能开放创新平台建设，推进智能供应链国家战略发展。'
                        },
                        {
                            month: '5',
                            title: '京东健康正式宣布独立运营，积极布局 “互联网+医疗健康”生态，为用户提供基于医药健康电商、互联网医疗、健康服务、智慧医疗解决方案四大业务板块的产品和服务。'
                        },
                        {
                            month: '3',
                            title: '京东零售集团正式成立，确定“以信赖为基础、以客户为中心的价值创造”的经营理念，不断为用户和合作伙伴创造价值。'
                        }
                    ]
                }, {
                    year: '2018', months: [
                        {
                            month: '11',
                            title: '京东金融完成品牌升级，京东数字科技成为整个公司的母品牌，旗下包括京东金融、京东城市、京东农牧、京东钼媒、京东少东家五大子品牌。'
                        },
                        {
                            month: '10',
                            title: '经中国银保监会批准，安联财产保险（中国）有限公司获准更名为京东安联财产保险公司。'
                        },
                        {
                            month: '7',
                            title: '京东金融签署B轮融资协议，融资130亿元人民币，估值1330亿元人民币。'
                        },
                        {
                            month: '6',
                            title: '与谷歌签订战略合作协议，双方将围绕零售创新展开全方位的深度合作，共同开拓国际零售市场。'
                        },
                        {
                            month: '2',
                            title: '京东物流获中国物流行业最大单笔融资25亿美元。'
                        }
                    ]
                }, {
                    year: '2017', months: [
                        {
                            month: '10',
                            title: '上线全资开发的全新奢侈品服务平台TOPLIFE，以品牌官方旗舰店的模式链接各大国际国内奢侈品牌，以高效、尊崇、体验至上的理念服务诸多精品品牌。'
                        },
                        {
                            month: '9',
                            title: '在泰国成立两家合资公司，分别提供电商服务和金融科技服务，投资总额为5亿美元。'
                        },
                        {
                            month: '6',
                            title: '与全球领先的时尚精品购物平台Farfetch达成战略合作协议，创建全国奢侈品网购首选平台。'
                        },
                        {
                            month: '4',
                            title: '京东物流子集团正式成立。\n京东服饰得到AAFA（美国服装和鞋履协会）认证，正式成为AAFA的官方会员。'
                        },
                        {
                            month: '3',
                            title: '京东集团正式签署关于重组京东金融的最终协议，6月完成重组交割。\n京东商城成立大服饰事业部和居家生活事业部。'
                        }
                    ]
                }, {
                    year: '2016', months: [
                        {
                            month: '7',
                            title: '入榜2016年《财富》全球500强，位列366位。'
                        },
                        {
                            month: '6',
                            title: '与沃尔玛达成深度战略合作，打造全球领先的融合线上线下的零售商业模式。'
                        },
                        {
                            month: '4',
                            title: '京东到家与达达合并。'
                        }
                    ]
                }, {
                    year: '2015', months: [
                        {
                            month: '12',
                            title: '京东商城成立生鲜事业部和新通路事业部。'
                        },
                        {
                            month: '11',
                            title: '与法孚集团签署合作意向书。'
                        },
                        {
                            month: '10',
                            title: '与腾讯联合宣布推出全新合作项目“京腾计划”。'
                        },
                        {
                            month: '8',
                            title: '与中信银行跨界合作，推出“互联网+”信用卡。\n京东商城宣布成立四大事业部：3C事业部、家电事业部、消费品事业部、服饰家居事业部。'
                        },
                        {
                            month: '5',
                            title: 'JD+智能奶茶馆正式开业。\n京东投资天天果园、途牛、金蝶、上海医药。'
                        },
                        {
                            month: '4',
                            title: '“京东整车频道”全新上线。\n全球购跨界电商平台上线。'
                        },
                        {
                            month: '3',
                            title: '设立O2O业务独立全资子公司。\n京东股权众筹平台上线。'
                        },
                        {
                            month: '1',
                            title: '京东投资易车。\n首家“京东派校园店”在北京工业大学开业。\n首家“县级服务中心”落户青岛平度市。'
                        }
                    ]
                }, {
                    year: '2014', months: [
                        {
                            month: '12',
                            title: '京东全国首个电商县落户四川，与仁寿县就农村电商达成战略合作。'
                        },
                        {
                            month: '10',
                            title: '京东首个“亚洲一号”现代化物流中心正式投入运营。'
                        },
                        {
                            month: '8',
                            title: '开通手机QQ购物一级入口。\n成立京东智能。'
                        },
                        {
                            month: '7',
                            title: '京东推出金融众筹业务“凑份子”。'
                        },
                        {
                            month: '6',
                            title: '开通微信 “购物”一级入口。\n推出“智能云”平台。'
                        },
                        {
                            month: '5',
                            title: '在美国纳斯达克上市。'
                        },
                        {
                            month: '4',
                            title: '京东集团架构调整，设立京东商城、京东金融、拍拍网和海外事业部。'
                        },
                        {
                            month: '3',
                            title: '腾讯达成战略性合作，收购腾讯部分电商业务和资产。'
                        },
                        {
                            month: '2',
                            title: '京东推出首个互联网金融信用支付产品：“京东白条”。'
                        },
                        {
                            month: '1',
                            title: '京东西北大区正式启动运营。\n京东率先试行新消法。'
                        }
                    ]
                }, {
                    year: '2013', months: [
                        {
                            month: '12',
                            title: '京东成为中国首批虚拟运营商。\n京东会员俱乐部上线。'
                        },
                        {
                            month: '11',
                            title: '发布JDPhone计划，整合产业链为用户打造最佳性价比手机。\n京东获基金支付牌照。\n京东正式推出“退换货运费险”，是电商业界首次退换货“双保险”。\n京东与太原唐久便利店合作上线O2O项目。'
                        },
                        {
                            month: '10',
                            title: '京东调整会员体系，推出“京豆”。\n京东首次面向海外招聘国际管培生。\n京东在自营家电品类率先推出“30天价保，30天只退不换，180天只换不修”特色服务承诺，远超国家三包法规定。'
                        },
                        {
                            month: '9',
                            title: '京东发布首份企业社会责任报告 提出“五为”理念。'
                        },
                        {
                            month: '7',
                            title: '京东“亚洲一号”上海物流中心（一期）完成建筑结构封顶。\n成功举办京东首届开放平台合作伙伴大会。'
                        },
                        {
                            month: '6',
                            title: '京东推出电商云的四大解决方案：宙斯、云鼎、云擎、云汇。\n京东开出中国电子商务领域首张电子发票。\n京东在北京、沈阳两地成功投放自提柜业务，消费者可24小时随时取货。'
                        },
                        {
                            month: '5',
                            title: '京东推出 “夜间配”、“极速达”等配送服务，树立电商物流配送的新标杆。\n京东超市业务上线。'
                        },
                        {
                            month: '3',
                            title: '京东完成价值观梳理：客户为先、诚信、团队、创新、激情。新企业价值观的核心是“客户为先”。\n京东域名正式更换为JD.COM，并推出名为“Joy”的吉祥物形象。\n京东与中国顶级足球赛事中超联赛牵手，成为中超联赛一级合作伙伴。'
                        }
                    ]
                }, {
                    year: '2012', months: [
                        {
                            month: '11',
                            title: '京东上线供应链金融服务“京保贝”，可以实现三分钟向供应商提供融资服务。\n京东正式开放物流服务系统平台。'
                        },
                        {
                            month: '10',
                            title: '京东海外站（英文网站）正式上线公测，迈出国际化重要一步。\n京东完成了对第三方支付公司网银在线的完全收购，正式布局支付体系。'
                        },
                        {
                            month: '1',
                            title: '京东在线客服正式上线，在网站访客与京东之间搭建起全新的即时沟通渠道。'
                        }
                    ]
                }, {
                    year: '2011', months: [
                        {
                            month: '11',
                            title: '京东进军奢侈品领域，正式推出奢侈品购物网站360Top.com。'
                        }
                    ]
                }, {
                    year: '2010', months: [
                        {
                            month: '12',
                            title: '京东开放平台正式运营。'
                        },
                        {
                            month: '11',
                            title: '京东图书产品上架销售，实现从3C网络零售商向综合型网络零售商转型。'
                        },
                        {
                            month: '6',
                            title: '京东开通全国上门取件服务，解决网购的售后之忧。'
                        },
                        {
                            month: '3',
                            title: '京东推出“211限时达”极速配送，引领并建立了中国B2C行业的全新标准。'
                        }
                    ]
                }, {
                    year: '2009', months: [
                        {
                            month: '10',
                            title: '京东呼叫中心由分布式管理升级为集中式管理，且由北京总部搬迁至江苏省宿迁市。'
                        },
                        {
                            month: '2',
                            title: '京东获得国家商务部发放的“家电下乡”零售商牌照，成为首个承担家电下乡任务的电子商务企业。'
                        }
                    ]
                }, {
                    year: '2008', months: [
                        {
                            month: '6',
                            title: '京东上线电视、空调、冰洗等大家电产品线，完成了3C产品的全线搭建。'
                        }
                    ]
                }, {
                    year: '2007', months: [
                        {
                            month: '10',
                            title: '京东在北京、上海、广州三地启用移动POS上门刷卡服务，开创了中国电子商务的先河。'
                        },
                        {
                            month: '7',
                            title: '京东建成北京、上海、广州三大物流体系。'
                        },
                        {
                            month: '6',
                            title: '京东正式启动全新域名www.360buy.com，并成功改版，正式更名为京东商城。'
                        },
                        {
                            month: '5',
                            title: '京东全力开拓华南市场，在广州成立华南分公司。'
                        }
                    ]
                }, {
                    year: '2006', months: [
                        {
                            month: '1',
                            title: '京东宣布进军上海，成立上海全资子公司。'
                        }
                    ]
                }, {
                    year: '2004', months: [
                        {
                            month: '1',
                            title: '京东涉足电子商务领域，京东多媒体网正式开通，启用域名www.jdlaser.com。'
                        }
                    ]
                }
            ]
        }
    }

    handleClickFun = (e, link) => {
        e.preventDefault();
        if (link.href) {
            // 找到锚点对应得的节点
            let element = document.getElementById(link.href.substr(1));
            // 如果对应id的锚点存在，就跳滚动到锚点顶部
            element && element.scrollIntoView({block: 'start', behavior: 'smooth'});
            let index = links.findIndex(item => item.title == link.title)
            this.setState({anchorIndex: index})
            this.injectActiveStyle(index)
        }
    }
    anchorChange = (value) => {
        let index = links.findIndex(item => '#' + item.href == value)
        this.setState({anchorIndex: index})
        this.injectActiveStyle(index)
    }

    injectActiveStyle = (index) => {
        index == undefined && (index = this.state.anchorIndex)
        if (index === -1) {
            return
        }
        this.setState({anchorActiveStyle: links[index].style})
    }

    resizeEvent = () => {
        this.getLinkPosition()
        this.injectActiveStyle()
    }

    getLinkPosition = () => {
        let doms = document.getElementsByClassName('ant-anchor-link')
        for (let i = 0; i < doms.length; i++) {
            let dom = doms[i]
            let left = dom.getBoundingClientRect().left
            let width = dom.offsetWidth
            links[i].style = {
                left: left + 'px',
                width: width + 'px'
            }
        }
    }

    componentDidMount() {
        this.getLinkPosition()
        const {location} = this.props
        if (location.state && location.state.bg) {
            this.setState({anchorIndex: 4})
            this.injectActiveStyle(4)
            this.anchorActive.current.scrollIntoView()
        }
        window.addEventListener('resize', this.resizeEvent)
    }

    componentWillUnmount() {
        window.removeEventListener('scroll', this.resizeEvent)
    }

    render() {
        const {location} = this.props
        const {
            bgs, years, activeYear, events, place,
            activePlace, placePic, anchorActiveStyle
        } = this.state
        let initialBgSlide = 0

        if (location.state && location.state.bg) {
            const i = bgs.findIndex(b => b.title === location.state.bg)

            if (i > 0) {
                initialBgSlide = i
            }
        }

        return (
            <div className={styles.aboutPage}>
                <div className={['anchorBox', !this.props.showHead ? 'hideHead' : ''].join(' ')}>
                    <Anchor affix={false} onClick={this.handleClickFun} onChange={this.anchorChange}>
                        {links.map(item => <Link key={item.title} href={'#' + item.href} title={item.title}/>)}
                    </Anchor>
                    <div className="anchorActiveContent"
                         style={anchorActiveStyle}>
                    </div>
                </div>
                <div className={styles.scrollBody} id="scrollBody"
                >
                    <img className={styles.full} src={imgAboutIndex} id="indroduce"/>
                    <div className={styles.intro}>
                        <div className={styles.top}>
                            <div>公司简介</div>
                            <div>OUR REQUIREMENT</div>
                        </div>
                        <div className={styles.descr}>
                        　　京东集团于2004年正式涉足电商领域。2014年5月，京东集团在美国纳斯达克证券交易所正式挂牌上市，是中国第一个成功赴美上市的综合型电商平台。2020年6月，京东集团在香港联交所二次上市，募集资金用于投资以供应链为基础的关键技术创新，以进一步提升用户体验及提高运营效率。<br/>
                        　　2017年初，京东集团全面向技术转型，迄今京东体系已经投入了超1600亿元用于技术研发。<br/>
                        　　京东集团定位于“以供应链为基础的技术与服务企业”，目前业务已涉及零售、科技、物流、健康、产发、工业和国际等领域。作为同时具备实体企业基因和属性、拥有数字技术和能力的新型实体企业，京东集团依托“有责任的供应链”，持续推进“链网融合”，实现了货网、仓网、云网的“三网通”，不仅保障自身供应链稳定可靠，也带动产业链上下游合作伙伴数字化转型和降本增效，更好服务实体经济高质量发展。<br/>
                        　　京东集团奉行客户为先、创新、拼搏、担当、感恩、诚信的价值观，以“技术为本，让生活更美好”为使命，坚持“成本、效率、产品、价格、服务”的核心经营理念，愿景是成为全球最值得信赖的企业。
                        </div>
                    </div>
                    <div className={styles.colorsLine}>
                        <div></div>
                        <div></div>
                        <div></div>
                    </div>
                    <div className={styles.culture} id="cultrue">
                        <div className={styles.topDescr}>COMPANY CULTURE</div>
                        <div className={styles.topTitle}>企业文化</div>
                        <div className={styles.cultureDetail}>
                            <div>
                                <img src={imgAbout2}/>
                            </div>
                            <div>
                                <div className={styles.item}>
                                    <div>使命</div>
                                    <div>技术为本，让生活更美好</div>
                                </div>
                                <div className={styles.item} data-top-line={true}>
                                    <div>愿景</div>
                                    <div>成为全球最值得信赖的企业</div>
                                </div>
                                <div className={styles.item} data-top-line={true}>
                                    <div>核心价值观</div>
                                    <div>客户为先、创新、拼搏、担当、感恩、诚信</div>
                                </div>
                                <div className={styles.item} data-top-line={true}>
                                    <div>经营理念</div>
                                    <div>京东坚守“正道成功”的价值取向，坚定地践行用合法方式获得商业成功。自创立之初，京东就秉持诚信经营的核心理念，坚守正品行货、倡导品质经济，成为中国备受消费者信赖的零售企业；京东坚定“客户为先”的服务理念，大力发展自建物流，保障用户体验，成为领先全球的新标杆。</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className={styles.founder} id="founder">
                        <div>
                            <div className={styles.topDescr}>BUSINESS FOUNDER</div>
                            <div className={styles.topTitle}>企业创始人：刘强东</div>
                            <div className={styles.detail}>
                                刘强东，京东集团创始人、董事局主席，兼任首席执行官直到2022年4月。刘先生于2004年创立JD.com，自此领导其发展和增长。刘先生获中国国家电视网络中国中央电视台颁授「2011中国经济年度人物」称号。刘先生是《财富》杂志于2015年公布的「全球50位最伟大领导者」之一。刘先生自2020年6月担任京东科技控股股份有限公司董事会主席及董事，自2020年9月担任京东健康股份有限公司（股份代号：6618）董事会主席及非执行董事。刘先生现亦担任京东物流股份有限公司（股份代号：2618）董事会主席及非执行董事。刘先生于1996年获得中国人民大学社会学学士学位及于2011年获得中欧国际工商学院高级工商管理硕士(EMBA)学位。
                            </div>
                        </div>
                        <div>
                            <img src={imgAbout3}/>
                        </div>
                    </div>
                    <div className={styles.welfare} id="welfare">
                        <div className={styles.topDescr}>SALARY AND BENEFITS</div>
                        <div className={styles.topTitle}>全面薪酬福利</div>
                        <div className={styles.cultureDetail}>
                            <div>
                                <img src={imgAbout4}/>
                            </div>
                            <div>
                                <div className={styles.item2}>
                                    <div>优厚薪资</div>
                                    <div>标准薪酬+季度&年度绩效奖金、员工内购福利、节日礼物</div>
                                </div>
                                <div className={styles.item2} data-top-line={true}>
                                    <div>保险福利</div>
                                    <div>五险一金、爱心救助基金、老员工医疗保险</div>
                                </div>
                                <div className={styles.item2} data-top-line={true}>
                                    <div>员工关怀</div>
                                    <div>健康体检、员工免费班车、免费员工餐/健身房/托儿中心</div>
                                </div>
                                <div className={styles.item2} data-top-line={true}>
                                    <div>学习成长</div>
                                    <div>E-Learning在线课程、校招生培养计划</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div style={{position: 'relative'}} className={styles.business} id="business"
                         ref={this.anchorActive}>
                        <Swiper config={{
                            initialSlide: initialBgSlide,
                            loop: true,
                            autoplay: {
                                delay: 5000
                            },
                            loopedSlides: bgs.length
                        }} showPage showArrow items={bgs.map(bg => {
                            const {title, intro, imgs} = bg
                            return <div key={title} className={styles.businessSlider}>
                                <div>
                                    <div className={styles.topDescr}>ABOUT US</div>
                                    <div className={styles.topTitle}>{title}</div>
                                    <div className={styles.detail}>
                                        {intro}
                                    </div>
                                </div>
                                <div>
                                    {
                                        imgs.map(src => {
                                            return <img key={src} src={src}/>
                                        })
                                    }
                                </div>
                            </div>
                        })}/>
                    </div>
                    <div style={{position: 'relative'}}>
                        <div className={styles.bigEvent} id="bigEvent">
                            <div className={styles.top}>
                                <div>
                                    <div className={styles.topDescr}>COMPANY HISTORY</div>
                                    <div className={styles.topTitle}>大事记</div>
                                </div>
                                {/* <div className={styles.years}>
                                    {
                                        years.map((year, i) => {
                                            return <React.Fragment key={year}>
                          <span onClick={e => {
                              let activeIndex = events.findIndex(e => e.year === year)
                              this.eventSwiperRef.current.slideTo(activeIndex)
                          }} className={styles.year} data-active={activeYear === year}>{year}</span>
                                                {i < years.length - 1 && <span className={styles.yearSplit}>/</span>}
                                            </React.Fragment>
                                        })
                                    }
                                </div> */}
                            </div>
                            <div className={styles.bottom}>
                                <Swiper showArrow ref={this.eventSwiperRef}
                                        // onReachEnd={() => {
                                        //     const year = years[years.length - 1]
                                        //     this.setState({activeYear: year})
                                        // }}
                                        // onChangeActive={(index, swiper) => {
                                        //     const ev = events[index]
                                        //     debugger

                                        //     if (swiper.isEnd) {
                                        //         const year = years[years.length - 1]
                                        //         this.setState({activeYear: year})
                                        //         return
                                        //     }

                                        //     years.forEach((year, i) => {
                                        //         if (year === ev.year) {
                                        //             this.setState({activeYear: year})
                                        //         } else if (ev.year < year && ev.year > years[i + 1]) {
                                        //             this.setState({activeYear: year})
                                        //         }
                                        //     })
                                        // }}
                                        config={{
                                            slidesPerView: 'auto',
                                            centeredSlides: false,
                                            spaceBetween: 48,
                                            autoplay: {
                                                delay: 5000
                                            }
                                        }}
                                        items={events.map((event, i) => {
                                            const months = event.months

                                            return <div className={styles.eventItem} key={event.year}>
                                                <div className={styles.title}>{event.year}</div>
                                                <div className={styles.line} data-index={i % 3}></div>
                                                <div className={styles.months}>
                                                    {
                                                        months.map((m, i) => {
                                                            return <div className={styles.monthItem} key={m.month}>
                                                                <div>{m.month}月</div>
                                                                <div>{m.title.split('\n').map(t => <div
                                                                    key={t}>{t}</div>)}</div>
                                                            </div>
                                                        })
                                                    }
                                                </div>
                                            </div>
                                        })}/>
                            </div>
                        </div>
                    </div>
                    <div className={styles.environment} id="environment">
                        <div className={styles.top}>
                            <div>
                                <div className={styles.topDescr}>WORKING ENVIRONMENT</div>
                                <div className={styles.topTitle}>工作环境</div>
                            </div>
                            <div className={styles.years}>
                                {
                                    place.map((p, i) => {
                                        return <React.Fragment key={p}>
                        <span onClick={e => {
                            this.palceSwiperRef.current.slideTo(i)
                        }} className={styles.year} data-active={activePlace === i}>{p}</span>
                                            {i < place.length - 1 && <span className={styles.yearSplit}>/</span>}
                                        </React.Fragment>
                                    })
                                }
                            </div>
                        </div>
                        <div className={styles.bottom}>
                            <Swiper
                             config={{
                                autoplay: {
                                    delay: 5000
                                }
                            }}
                            ref={this.palceSwiperRef} onChangeActive={index => {
                                this.setState({activePlace: index})
                            }} items={placePic.map((pics, i) => {
                                return <div className={styles.pic} key={i}>
                                    <div>
                                        <img src={pics[0]}/>
                                    </div>
                                    <div>
                                        <div>
                                            <img src={pics[1]}/>
                                            <img src={pics[2]}/>
                                        </div>
                                        <div>
                                            <img src={pics[3]}/>
                                            <img src={pics[4]}/>
                                        </div>
                                    </div>
                                </div>
                            })}/>
                        </div>
                    </div>
                </div>
            </div>
        )
    }
}

export default About

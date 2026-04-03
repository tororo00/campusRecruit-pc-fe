import React from 'react'
import styles from './index.less'
import {Tabs} from 'antd';

const {TabPane} = Tabs;
import {tabs, technology} from '~/constrants'
import {connect} from 'dva'
import Star from './components/Star'
import JdRun from "~/pages/talentProject/components/JdRun";
import Tet from './components/Tet';
import Dmt from "~/pages/talentProject/components/DMT";
import NewStart from '~/pages/talentProject/components/NewStart'
import Bottom from './components/Bottom'
import ProjectCharacteristics from './components/projectCharacteristics'

import {
    webTGT,
		one,
		two,
		three,
		four,
		five,
		six,
		seven,
		eight
  } from "~/assets";
const mapProps = ({g: {planList, showHead}}) => {
    return {
        planList,
        showHead
    }
}

const mapActions = dispatch => {
    return {
        getPlanList: payload => dispatch({type: 'g/getPlanList', payload})
    }
}

function callback(key) {
    // console.log(key);
}

@connect(mapProps, mapActions)
class TalentProject extends React.PureComponent {
    tabHeader = React.createRef()

    constructor(props) {
        super(props)
        let tabKey = this.props.location.query.tabKey || tabs[0].key

        this.state = {
            activeKey: tabKey,
            animationData: null,
            animateStyle: {},
						imgList:[one,
                                two,
                                three,
                                four,
                                five,
                                six,
                                seven,
                                eight
							],
						imgIndex:one,
            activeIndex: 'one',
            studyIndex: 0,
        }
    }

    async componentDidMount() {
        await this.props.getPlanList()
        tabs.filter(t => {
            return t.features && t.features.length > 0
        }).forEach(item => {
            let findPlan = this.props.planList.filter(data => data.planName.includes(item.shortTitle))
            if (findPlan) {
                if(item.keyword){ // 两个按钮用来区分id
                    item.id = findPlan
                }else{
                    if(findPlan?.length === 1){
                        item.id = findPlan[0].id
                    }else{
                        let id = findPlan.reduce(function(init,next){
                            return init >= next.id ? init : next.id 
                        })
                        item.id = id
                    }
                }
            }
        })
        this.calcAnimation()
        window.addEventListener('resize', this.calcAnimation)
    }

    componentWillUnmount() {
        window.removeEventListener('resize', this.calcAnimation)
    }

    deliver = (id) => {
        let href = window.location.href
        href = href.split('#/')[0] + '#/jobs?selProjects=' + id
        window.open(href)
    }

    calcAnimation = () => {
        let animationData = []
        let tabsNav = (document.getElementsByClassName('ant-tabs-nav')[0])
        let baseLeft = parseFloat(((tabsNav.currentStyle
            || window.getComputedStyle(tabsNav))["padding-left"]))
        let tabBox = document.getElementsByClassName('ant-tabs-parent')
        for (let i = 0, len = tabBox.length; i < len; i++) {
            let contentWidth = tabBox[i].getElementsByClassName('ant-tabs-tab')[0].offsetWidth
            let parentWidth = tabBox[i].offsetWidth;
            animationData.push({
                offsetLeft: (baseLeft + (parentWidth - contentWidth) / 2),
                left: (baseLeft + (parentWidth - contentWidth) / 2),
                width: contentWidth,
                parentWidth: parentWidth
            })
        }
        animationData.forEach((item, index, arr) => {
            if (index) {
                let left = arr.slice(0, index).reduce((all, val) => (all + val.parentWidth), 0) + item.offsetLeft
                item.left = left;
            }
        })
        this.setState({animationData: animationData})
        setTimeout(() => {
            this.move(Number(this.state.activeKey) - 1)
        })
    }

    move = (index) => {
        const {animationData} = this.state
        if(animationData){
            this.setState({
                animateStyle: {
                    left: `${animationData[index].left}px`,
                    width: `${animationData[index].width}px`
                }
            })
        }
        
    }

    customBar = (props, DefaultTabBar) => {

        return <div
            className={['ant-tabs-nav ant-tabs-nav-animated', !this.props.showHead ? 'hideHead' : ''].join(' ')}>
            {tabs.filter(t => {
                return t.features && t.features.length > 0
            }).map(item => <div key={item.key} className={'ant-tabs-parent'}>
                <div
                    className={['ant-tabs-tab', this.state.activeKey == item.key ? 'ant-tabs-tab-active' : ''].join(' ')}
                    onClick={() => this.customTabClick(item.key)}>{item.title}</div>
            </div>)}
            <div className={"bar-animated"} style={this.state.animateStyle}></div>
        </div>
    }

    customTabClick = (key) => {
        window.scrollTo(0, 0)
        this.setState({activeKey: key})
        this.move(key - 1)

    }

    matchTabPane = (key, id) => {
        switch (key) {
            case '1':
                return <JdRun deliver={() => this.deliver(id)} history={this.props.history}/>
            case '3':
                return <Tet deliver={() => this.deliver(id)} history={this.props.history}/>
            case '4':
                return <Dmt deliver={(code) => this.deliver(code)} id={id} history={this.props.history}/>
            case '2':
                return <Star deliver={() => this.deliver(id)} history={this.props.history}/>
            case '5':
                return <NewStart deliver={(code) => this.deliver(code)} id={id} history={this.props.history}/>
            }
    }

    studyClick = (key,index) =>{
        this.setState({
            activeIndex: key,
            imgIndex: this.state.imgList[index],
            studyIndex: index
        })
    }

    render() {
        const {activeKey, activeIndex, studyIndex, imgIndex} = this.state;
        return (
            <>
            <div className={[styles.talentPage, 'customTabPage'].join(' ')} >
                <div id="topAnchor" ref={this.tabHeader}></div>
                <Tabs 
                    activeKey={activeKey} 
                    onChange={callback}
                    renderTabBar={this.customBar}
                >
                    {tabs.filter(t => {
                        return t.features && t.features.length > 0
                    }).map((item, index) => <TabPane tab={item.title} key={item.key}>
                        {this.matchTabPane(item.key, item.id)}
                    </TabPane>)}
                </Tabs>
                <ProjectCharacteristics history={this.props.history} data={tabs.find(item=>item.key == activeKey)||{}} />
            </div>
            {activeKey === '4' && <div 
                className={`${styles.learningDirection}`.trim()}
            >
                <div className={styles.studyWarp}>
                    <div className={styles.technologyTitle}>聚焦技术突破和社会价值的前沿课题</div>
                    <div className={styles.beautiful}>在京东做技术，探索未来的同时，也承载着「让生活更美好」的浪漫使命</div>
                    <div className={styles.technicalDirection}>{technology[studyIndex].technicalDirection}</div>
                    <ul>
                        {
                            technology[studyIndex].technicalDirectionList.map((ite)=>{
                                        return <li>{ite}</li>
                            })
                        }
                    </ul>
                    <div className={styles.tablist}>
                        {
                            technology.map((item,index)=>{
                                return <div className={item.key===activeIndex&&`${styles.active}`} onClick={()=>this.studyClick(item.key,index)}>{item.technicalDirection}</div>
                            })
                        }
                    </div>
                </div>
								<img src={imgIndex} className={styles.requireImg}/>
            </div>}
            {
                activeKey === '4' && <div className={`${styles.learningDirectionTGT}`}>
                    <div className={styles.studyWarp}>
											<div className={styles.require}>
												<div className={styles.section}>
													<div>
														<div className={styles.headTitle}>我们渴望这样的技术天才</div>
													</div>

													<div className={styles.requireContent}>
														<div>
														<img src={webTGT} className={styles.requireImg}/>
														</div>

														<div className={styles.requireDetail}>
															{
																tabs[3].require.map((item, index) => (
																	<div key={index}
																		className={[styles.requireItem, index > 0 ? styles.secondItem : ''].join(' ')}
																	>
																		<h2>{item.title}</h2>
																		<div className={styles.requireDesc}>{item.content}</div>
																	</div>
																))
															}
														</div>
													</div>
												</div>
											</div>
									</div>
                </div>
            }
            <div  className={[styles.talentPage, 'customTabPage'].join(' ')} >
                <Bottom history={this.props.history} data={tabs.find(item => item.key == activeKey) || {}}/>
            </div>
            </>
        )
    }
}

export default TalentProject

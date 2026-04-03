import React from 'react'
import {connect} from 'dva'
import styles from './index.less'
import {Input, Icon, Menu, Tooltip, Pagination, Select, Carousel } from 'antd'
import {noDataImg, jdWechatImg} from '~/assets'
import router from 'umi/router'
import {PAGESIZE, NOFILTERNAME} from '~/constrants'
import {transferCity, updateShareLink, urlParams} from '~/global'
import MySwiper from '~/components/MySwiper'
import UpgradePosition from '~/components/UpgradePosition';

import {
    TGTBanner,
    indexLeftImg,
    indexRightImg,
    JDYBanner,
    TGTINTERNSHIP,
    JDS,
    TETBanner
  } from "~/assets";

const headImg = [
    JDYBanner, 
    TGTINTERNSHIP,
    TETBanner,
    JDS,
]

const {SubMenu} = Menu
const {Option} = Select

const mapProps = ({
                      g: {
                          lists, pageIndex, total, entryType, projectDicts, cityDicts,
                          hotCityList, bgDicts,bgbuConfig, selProjects, positionDicts, selBgs, selPostions,
                          selCitys, positionName, showHead
                      }
                  }) => {
    return {
        lists,
        pageIndex,
        total,
        entryType,
        projectDicts,
        cityDicts,
        hotCityList,
        bgDicts,
        bgbuConfig,
        selProjects,
        positionDicts,
        selBgs,
        selPostions,
        selCitys,
        positionName,
        showHead
    }
}

const mapActions = dispatch => {
    return {
        changeSearchIndex: payload => dispatch({type: 'g/changeSearchIndex', payload}),
        getList: payload => dispatch({type: 'g/getList', payload}),
        initPositionList: payload => dispatch({type: 'g/initPositionList', payload}),
        changePosName: payload => dispatch({type: 'g/changePosName', payload}),
        changeItemSearch: payload => dispatch({type: 'g/changeItemSearch', payload}),
        configEntry: payload => dispatch({type: 'g/configEntry', payload}),
        setStore: payload => dispatch({type: 'g/setStore', payload})
    }
}

@connect(mapProps, mapActions)
class Jobs extends React.PureComponent {
    wraperContainer = React.createRef()
    imgRef = React.createRef()
    scrollTopRef = React.createRef()

    constructor(props) {
        super(props)
        this.bgSwiper = React.createRef();
        this.state = {
            scrollLimit: null,
            menuLimit: null,
            showFooter: false,
            scrollTop: null,
            showFix: false,
            filterCities: null,
            defaultOpenKeys: [],
            checkFromHome: false,
            channelId:'',
            urlSelProjects:''
        }
    }

    async componentDidMount() {
        this.props.setStore({jobFilterCities: null})
        updateShareLink('list', this.props.entryType)
        let selProjects = urlParams(window.location).selProjects
        if (selProjects) {
            this.props.setStore({selProjects: [selProjects]})
            this.setState({urlSelProjects:selProjects})
        }
        let channelId = urlParams(window.location).channelId
        if (channelId) {
            this.setState({channelId: channelId})
            sessionStorage.setItem('channelId',channelId)
        }
        this.handlerFromHome()
        await this.props.initPositionList()
        window.addEventListener('scroll', this.scrollEvent)
        window.addEventListener('resize', this.resizeEvent)
        this.getScrollLimit()
        let projectId = urlParams(window.location).selProjects
        if(projectId){
            this.props.changeItemSearch([projectId, '', '1'])
        }
    }

    componentWillUnmount() {
        window.removeEventListener('scroll', this.scrollEvent)
        window.removeEventListener('scroll', this.resizeEvent)
    }

    componentDidUpdate() {
        this.handlerFromHome()
        this.getScrollLimit()
    }

    resizeEvent = () => {
        this.getScrollLimit(true)
        this.isShowFix()
    }

    bgSwiperChange = (arg) => {
        let to = (this.state.bgCurrent + arg) % 4;
        if (to < 0) {
          to = 3;
        }
        this.setState({ bgCurrent: to });
        if (arg == 1) {
          this.bgSwiper.current.next();
        } else {
          this.bgSwiper.current.prev();
        }
      };
    handlerFromHome = () => {
        if (this.state.checkFromHome) {
            return
        }
        let homeTo = this.props.history.location.query.to
        if (homeTo) {
            this.props.configEntry(homeTo)
            const {projectDicts, setStore} = this.props
            if (projectDicts && projectDicts.length) {
                const filterPLan = projectDicts.find(item => item.code === homeTo).groupList[0].planMapList[0]
                setStore({
                    selProjects: [filterPLan.id]
                })
                this.setState({checkFromHome: true})
                this.props.changeItemSearch([filterPLan.id, filterPLan.planName, '1'])
            }
        } else {
            this.setState({checkFromHome: true})
        }
    }

    getScrollLimit = (isResize) => {
        if (!this.state.scrollLimit || this.state.scrollLimit <= 145 || isResize) {
            setTimeout(() => {
                if (this.imgRef && this.imgRef.current) {
                    let imgHeight = this.imgRef.current.offsetHeight
                    this.setState({scrollLimit: +imgHeight + 145, menuLimit: +imgHeight + 205})
                }
            })
        }
    }

    scrollEvent = () => {
        let scrollTop = document.documentElement.scrollTop || document.body.scrollTop
        // this.setState({scrollTop: scrollTop})
        this.scrollTopRef.current = scrollTop
        // this.isShowFix()
    }

    isShowFix = () => {
        if (this.props.lists.length >= 1) {
            if (this.scrollTopRef.current > this.state.scrollLimit) {
                this.setState({showFix: true})
            } else if (this.scrollTopRef.current <= this.state.scrollLimit) {
                this.setState({showFix: false})
            }
            if (this.scrollTopRef.current > this.state.menuLimit) {
                this.setState({menuFix: true})
            } else if (this.scrollTopRef.current <= this.state.menuLimit) {
                this.setState({menuFix: false})
            }
        }
        let footer = document.getElementById('footer')
        if (footer) {
            if (footer.getBoundingClientRect().y <= window.innerHeight) {
                this.setState({showFooter: true})
            } else {
                this.setState({showFooter: false})
            }
        }
    }

    toRouterDetal = (item) => {
        const {publishId} = item
        const {channelId, urlSelProjects } = this.state
        const {selProjects} = this.props
        const urlId =  urlSelProjects && parseInt(urlSelProjects)
        if(selProjects && selProjects.includes(urlId) && channelId){
            window.open(`/#/details?id=${publishId}&channelId=${this.state.channelId}`)
        }else {
            window.open(`/#/details?id=${publishId}`)
        }
        //router.push({pathname: '/details', query: {id: publishId}})
    }

    onChange = (e) => {
        const value = e.target.value
        if (this._timer1) {
            window.clearTimeout(this._timer1)
            this._timer1 = null
        }
        this._timer1 = setTimeout(() => {
            this._timer1 = null
            this.props.changePosName(value)
        }, 100)
    }

    clickSearch = (type) => {
        this.props.changeSearchIndex(type)
    }

    handleClick = e => {
        let keys = e.keyPath;
        this.props.configEntry(keys[keys.length - 1])
    }

    pageChange = (page, pageSize) => {
        this.props.getList(page - 1)
    }

    handleSearch = value => {
        let filterCities = this.props.cityDicts.filter(item => item.name.includes(value) || value.includes(item.name))
        this.setState({filterCities: filterCities})
    };
    selectCity = (value) => {
        this.props.changeItemSearch([value, null, ''])
        this.setState({filterCities: null})
    }
    fixSelectChange = (value, type) => {
        let name = value
        if (value < 0) {
            name = NOFILTERNAME
        }
        this.props.changeItemSearch([value, name, type])
    }

    render() {
        const {
            lists, projectDicts, cityDicts, hotCityList, bgDicts,bgbuConfig, selProjects, entryType,
            positionDicts, selBgs, selCitys, selPostions, total, positionName
        } = this.props
        const {showFix, filterCities, checkFromHome, menuFix} = this.state
        let defaultOpenKeys = [];
        if (projectDicts.length) {
            projectDicts.forEach(item => {
                defaultOpenKeys.push(item.code + '')
                item.groupList.forEach(data => {
                    if (data.name === '专项招聘') {
                        defaultOpenKeys.push(data.no + '_' + item.code)
                    }
                })
            })
        }
        const settings = {
            autoplay: true,
            autoplaySpeed: 3000,
          };

        return (
            <>
                <div className={[styles.wrapper, showFix ? styles.showFix : ''].join(' ')} ref={this.wraperContainer}>
                <div className={styles.bgBox}>
                    <UpgradePosition/>
                    <Carousel {...settings} className={styles.headImg} ref={this.bgSwiper}>
                        {headImg.map((item)=>{
                         return <img src={item} ref={this.imgRef}/>
                        })}
                    </Carousel>

                    <img
                        className={styles.opImg}
                        src={indexLeftImg}
                        onClick={() => this.bgSwiperChange(-1)}
                    />
                    <img
                        className={styles.opImg}
                        src={indexRightImg}
                        onClick={() => this.bgSwiperChange(1)}
                    />
                    </div>
                    <div
                        className={[styles.fixBox, showFix ? styles.showSelf : styles.hideSelf, this.props.showHead ? styles.showHead : ''].join(' ')}>
                        <Input
                            style={{width: '260px'}}
                            onChange={this.onChange}
                            placeholder="搜索职位或关键词"
                            onPressEnter={() => this.clickSearch('0')}
                            // value={positionName}
                            prefix={<Icon type="search" style={{color: 'rgba(0,0,0,.25)'}}
                                          onClick={() => this.clickSearch('0')}/>}
                        />
                        <div className={styles.dropMenuBox}>
                            <Select style={{width: '33%', marginLeft: '48px'}} placeholder="职位类别"
                                    value={selPostions}
                                    onSelect={(value) => this.fixSelectChange(value, '2')}>
                                <Option value="-1" key="-1">不限</Option>
                                {positionDicts.map(item => <Option value={item.code}
                                                                   key={item.code}>{item.name}</Option>)}
                            </Select>
                            <Select style={{width: '33%', marginLeft: '48px'}} placeholder="工作地点"
                                    showSearch onSearch={this.handleSearch} filterOption={false}
                                    value={selCitys}
                                    onSelect={(value) => this.fixSelectChange(value, '3')}>
                                <Option value="-1" key="-1">不限</Option>
                                {(filterCities || cityDicts).map(item => <Option value={item.code}
                                                                                 key={item.code}>{item.name}</Option>)}
                            </Select>
                            <Select style={{width: '33%', marginLeft: '48px'}} placeholder="所属业务"
                                    value={selBgs}
                                    onSelect={(value) => this.fixSelectChange(value, '4')}>
                                <Option value="-1" key="-1">不限</Option>
                                {bgbuConfig.map(item => <Option value={item.queryName} key={item.queryName}>{item.name}</Option>)}
                            </Select>
                        </div>
                    </div>
                    <div className={styles.pageMain}>
                        <div className={styles.searchBox}>
                            <Input
                                onChange={this.onChange}
                                onPressEnter={() => this.clickSearch('0')}
                                // value={positionName}
                                placeholder="搜索职位或关键词"
                                prefix={<Icon type="search" style={{color: 'rgba(0,0,0,.25)'}}/>}
                                suffix={<span className={styles.searchText}
                                              onClick={() => this.clickSearch('0')}>搜索职位</span>}
                            />
                        </div>
                        <div className={styles.pageContainer}>
                            <div className={styles.left}>
                                <div className={[styles.menuBox, menuFix ? styles.fixed : '',
                                    this.props.showHead ? styles.showHead : '',
                                    this.state.showFooter ? styles.showFooter : ''].join(' ')}>
                                    {projectDicts.length && checkFromHome ? <Menu
                                        onClick={this.handleClick}
                                        style={{width: '256px'}}
                                        defaultSelectedKeys={[selProjects[0] + '']}
                                        defaultOpenKeys={defaultOpenKeys}
                                        mode="inline"
                                        className={styles.menu}
                                    >
                                        {projectDicts.map(item => <SubMenu
                                            key={item.code}
                                            title={item.type}
                                        >
                                            {item.groupList.map(data => data.id
                                                ? <Menu.Item key={data.id + ''}
                                                             onClick={() => this.props.changeItemSearch([data.id, data.planName, '1'])}>
                      <span className="thirdMenu">
                        <span>{data.planName}</span>
                          {data.description ? <Tooltip title={data.description}>
                              <Icon type="info-circle"/>
                          </Tooltip> : null}
                      </span>
                                                </Menu.Item> : <SubMenu
                                                    key={data.no + '_' + item.code}
                                                    title={data.name}
                                                    className={styles.secondMenu}
                                                >
                                                    {
                                                        data.planMapList.map(val => <Menu.Item key={val.id + ''}
                                                                                               onClick={() => this.props.changeItemSearch([val.id, val.planName, '1'])}>
                            <span className="thirdMenu">
                              <span>{val.planName}</span>
                                {val.description ? <Tooltip title={val.description}>
                                    <Icon type="info-circle"/>
                                </Tooltip> : null}
                            </span>
                                                        </Menu.Item>)
                                                    }
                                                </SubMenu>
                                            )}
                                        </SubMenu>)}
                                    </Menu> : null}
                                    <div className={styles.officialCodeBox}>
                                        <img src={jdWechatImg}/>
                                        <p>京东招聘公众号</p>
                                        <p>关注了解最新资讯</p>
                                    </div>
                                </div>
                            </div>
                            <div className={styles.right}>
                                {!showFix ? <div className={styles.dimensionContainer}>
                                    <div className={styles.dimensionBox}>
                                        <span>职位类别</span>
                                        <span className={selPostions.length ? styles.notActive : ''}
                                              onClick={() => this.props.changeItemSearch([-1, NOFILTERNAME, "2"])}>不限</span>
                                        {
                                            !!positionDicts?.length&& <MySwiper showSlideBar={true} list={positionDicts}
                                                      changeItemSearch={this.props.changeItemSearch} type="2"
                                                      selPostions={selPostions}/>
                                        }
                                    </div>
                                    <div className={styles.dimensionBox}>
                                        <span>工作地点</span>
                                        <span className={selCitys.length ? styles.notActive : ''}
                                              onClick={() => this.props.changeItemSearch([-1, NOFILTERNAME, "3"])}>不限</span>
                                        {
                                            !!cityDicts?.length&&<MySwiper showSearch={true} list={cityDicts} hotList={hotCityList}
                                                      changeItemSearch={this.props.changeItemSearch} type="3"
                                                      selCitys={selCitys}/>
                                        }
                                    </div>
                                    <div className={styles.dimensionBox}>
                                        <span>所属业务</span>
                                        <span className={selBgs.length ? styles.notActive : ''}
                                              onClick={() => this.props.changeItemSearch([-1, NOFILTERNAME, "4"])}>不限</span>
                                       {
                                        !!bgbuConfig?.length&&<MySwiper showSlideBar={true} list={bgbuConfig}
                                                  changeItemSearch={this.props.changeItemSearch} type="4"
                                                  selBgs={selBgs}/>
                                       }
                                    </div>
                                </div> : null}
                                <p className={styles.positionTitle}>
                                    <span>{(selProjects.length || positionName || selPostions.length || selCitys.length || selBgs.length) ? '在招职位' : '职位推荐'}</span>
                                    <span>{total}个</span>
                                </p>
                                {total ? <div className={styles.positionList}>
                                    {
                                        lists.map((item) => {
                                            const {publishId, positionName, address, bgList, jobCategory, workContent, isHot} = item
                                            return <React.Fragment key={publishId}>
                                                <div className={styles.item}
                                                     onClick={this.toRouterDetal.bind(this, item)}>
                                                    <div>
                                                        <span>{positionName || ''}</span>
                                                        {isHot ? <span>热门</span> : null}
                                                    </div>
                                                    <div className={styles.content}
                                                         dangerouslySetInnerHTML={{__html: workContent ? workContent.replace(/\n/g, "<br/>") : null}}>
                                                    </div>
                                                    <div className={styles.addrBox}>
                                                        <span>工作地点</span>{transferCity(address.join('/'), 5)}</div>
                                                    <div className={styles.bgBox}><span>所属业务</span>
                                                        {
                                                            jobCategory ? jobCategory + ' / ' : null
                                                        }
                                                        {
                                                            bgList.join(' / ')
                                                        }
                                                    </div>
                                                </div>
                                            </React.Fragment>
                                        })
                                    }
                                </div> : <div className={styles.noDataBox}>
                                    <img src={noDataImg}/>
                                    <p>没有对应职位，看下其他的结果吧～</p>
                                </div>}
                                {total ? <div className={styles.paginationBox}>
                                    <Pagination defaultCurrent={1} defaultPageSize={PAGESIZE} total={total}
                                                onChange={this.pageChange}/>
                                </div> : null}
                            </div>
                        </div>
                    </div>
                </div>
            </>
        )
    }
}

export default Jobs

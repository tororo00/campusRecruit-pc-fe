import {GetDicts, GetProjectDicts, GetPositionList, GetResumeDicts, ValidIfEntry, GetPlanList} from '~/apis'
import {urlParams} from '~/global'
import {NOFILTERNAME} from '~/constrants'
import {toTop} from '../global'
import {message} from 'antd'
import { convertProvinceCity } from "~/utils";

export default {
    namespace: 'g',
    state: {
        jobFilterCities: null, //招聘职位，搜多地点的城市列表
        saveAction: false, //点击保存简历后变为true
        planList: [], // 官网首页要展示的招聘计划，4个 新星计划 京锐实习夏令营 管理培训生 博士管培生
        // 默认内推码
        defaultCode: '',
        showHead: true, // true 显示，flase 不显示
        // 是否登录
        hadEntry: false,
        userName: null,
        // 入口类型：present应届，internship实习
        entryType: '',
        lists: [], // 职位列表
        pageIndex: 0,
        total: 0,
        positionName: '', // 搜索框
        searchShowIndex: '0', // 展示哪个搜索下拉框
        // 招聘类型字典
        projectDicts: [],
        selProjects: [],
        selProNames: [],
        // 职位类别字典
        positionDicts: [],
        selPostions: [],
        selPosNames: [],
        // 城市字典
        cityDicts: [],
        hotCityList: [], //热门城市
        selCitys: [],
        selCityNames: [],
        // 招聘部门字典
        bgDicts: [],
        bgbuConfig: [],
        selBgs: [],
        lastSearch: '', // 上一次列表搜索条件
        resumeDictsName: {},
        resumeDicts: {
            resumeSourceList: [
                {label: '招聘网站', value: '1'},
                {label: '内部推荐', value: '2'},
                {label: '官方微信公众号', value: '3'},
                {label: '宣讲会', value: '4'},
                {label: '高校就业网', value: '5'},
                {label: '实习僧平台', value: '7'},
                {label: '其他', value: '6'}
            ],
            cityList: [],
            certificateType: [],
            countryList: [],
            nationalityList: [],
            educationList: [],
            englishGrade: [],
            sexDicts: [
                {label: '男', value: 'male'},
                {label: '女', value: 'female'}
            ],
            ifnoDicts: [
                {label: '是', value: '1'},
                {label: '否', value: '0'}
            ],
            educationType: [
                {label: '统招全日制', value: '统招全日制'},
                {label: '统招非全日制', value: '统招非全日制'},
                {label: '第二学位', value: '第二学位'},
                {label: '交换项目', value: '交换项目'},
                {label: '自考', value: '自考'},
                {label: '其他', value: '其他'}
            ],
            educationRank: [
                {label: '前5%', value: '前5%'},
                {label: '前10%', value: '前10%'},
                {label: '前20%', value: '前20%'},
                {label: '前50%', value: '前50%'},
                {label: '其他', value: '其他'}
            ]
        },
        timeZoneDict:{
            'UTC/GMT+1':'东一区',
            'UTC/GMT+2':'东二区',
            'UTC/GMT+3':'东三区',
            'UTC/GMT+4':'东四区',
            'UTC/GMT+5':'东五区',
            'UTC/GMT+6':'东六区',
            'UTC/GMT+7':'东七区',
            'UTC/GMT+8':'东八区',
            'UTC/GMT+9':'东九区',
            'UTC/GMT+10':'东十区',
            'UTC/GMT+11':'东十一区',
            'UTC/GMT+12':'东十二区',
            'UTC/GMT-1':'西一区',
            'UTC/GMT-2':'西二区',
            'UTC/GMT-3':'西三区',
            'UTC/GMT-4':'西四区',
            'UTC/GMT-5':'西五区',
            'UTC/GMT-6':'西六区',
            'UTC/GMT-7':'西七区',
            'UTC/GMT-8':'西八区',
            'UTC/GMT-9':'西九区',
            'UTC/GMT-10':'西十区',
            'UTC/GMT-11':'西十一区',
            'UTC/GMT+0':'零时区',
        }
    },
    reducers: {
        setState(state, {payload}) {
            return {...state, ...payload}
        }
    },
    subscriptions: {
        setup({dispatch}) {
            dispatch(({type: 'ifEntryValid'}))
            dispatch(({type: 'setEntry'}))
        }
    },
    effects: {
        // 判断是否登录
        * ifEntryValid({payload}, {call, put}) {
            let res = yield call(ValidIfEntry)
            let hadEntry
            if (res) {
                if (typeof res === 'string' || typeof res === 'number') {
                    yield put({ type: 'setState', payload: { userName: res } });
                    hadEntry = true;
                } else if (res?.body?.code === 0 && res?.body?.message) {
                    message.error(res.body.message);
                    hadEntry = false;
                }
            } else {
                hadEntry = false;
            }
            yield put({type: 'setState', payload: {hadEntry}})
        },
        * setEntry({payload}, {call, put}) {
            // 获取入口
            let search = urlParams(window.location)
            yield put({type: 'setState', payload: {entryType: search.type || 'present'}})
            if (search?.emplErp) {
                sessionStorage.setItem('recommendCode', search.emplErp);
                yield put({type: 'setState', payload: {defaultCode: search.emplErp || ''}})
            } else if (window.opener) {
                yield put({ type: 'setState', payload: { defaultCode: sessionStorage.getItem('recommendCode') || '' } });
            }
        },
        * configEntry({payload}, {call, put}) {
            yield put({type: 'setState', payload: {entryType: payload}})
        },
        * initPositionList({payload}, {call, put, select}) {
            yield put({type: 'setState', payload: {selPostions: [], selPosNames: null}})
            yield put({type: 'setState', payload: {selCitys: [], selCityNames: null}})
            yield put({type: 'setState', payload: {selBgs: []}})
            yield put({type: 'setState', payload: {searchShowIndex: null}})
            let lists = yield select(({g}) => g.lists)
            let entryType = yield select(({g}) => g.entryType)
            if (!entryType) {
                yield put({type: 'setEntry'})
            }
            if (!lists.length) {
                yield put({type: 'getDicts'})
            }
        },
        * getDicts({payload}, {call, put, select}) {
            const dicts = yield call(GetProjectDicts, payload)
            const {bgList = [], projectList = {},bgbuConfig=[]} = dicts
            bgList.push("京东健康")
            let projectDicts = projectList || []
            // 二级菜单下的三级菜单为空，则不显示此二级菜单
            // 二级菜单下的三级菜单个数为1且标签相同，则合并这两级。
            projectDicts.forEach(item => {
                item.groupList = item.groupList.filter(data => {
                    if (data.planMapList.length === 1
                        && data.name === data.planMapList[0].planName) {
                        data.id = data.planMapList[0].id
                        data.planName = data.planMapList[0].planName
                        data.description = data.planMapList[0].description
                    }
                    return data.planMapList && data.planMapList.length
                })
            })
            yield put({type: 'setState', payload: {projectDicts, bgDicts: bgList,bgbuConfig:bgbuConfig}})
            // 默认选中第一个计划
            // if (projectDicts.length) {
            //   let selProjects = []
            //   let selProNames = []
            //   selProjects[0] = projectDicts[0].groupList[0].planMapList[0].id
            //   selProNames[0] = projectDicts[0].groupList[0].planMapList[0].planName
            //   yield put({ type: 'setState', payload: { selProjects, selProNames } })
            // }
            yield put({type: 'getDictsByPro'})
            yield put({type: 'getList', payload: 0})
        },
        // 请求职位类别和地点的字典列表
        * getDictsByPro({payload}, {call, put, select}) {
            yield put({
                type: 'setState', payload: {
                    positionDicts: [], selPostions: [],
                    selPosNames: [], cityDicts: [], selCitys: [], selCityNames: [], hotCityList: []
                }
            })
            let selProjects = yield select(({g}) => g.selProjects)
            let entryType = yield select(({g}) => g.entryType)
            const dicts = yield call(GetDicts, {selProjects, type: entryType})
            const {campusJobCategory = [], campusJobHotCity = [], hotCityList} = dicts

            //去掉“方向”
            campusJobCategory.forEach((item) => {
                item.name.endsWith('方向')
                && (item.name = item.name.substring(0, item.name.length - 2))
            })
            // 字典里去掉DMT
            const filteredCampusJobCategory = campusJobCategory.filter(item=>item.name!=='DMT')
            // 去掉“市”
            campusJobHotCity.forEach((item) => {
                item.name = convertProvinceCity(item.name);
            })
            hotCityList.forEach((item) => {
                item.name = convertProvinceCity(item.name);
            })
            yield put({
                type: 'setState', payload: {
                    cityDicts: campusJobHotCity,
                    positionDicts: filteredCampusJobCategory, hotCityList: campusJobHotCity
                }
            })
        },
        // 请求职位类别和地点的字典列表
        * getPlanList({payload}, {call, put, select}) {
            yield put({type: 'setState', payload: {planList: []}})
            const res = yield call(GetProjectDicts, payload)
            let planList = []
            res.projectList.forEach(item => {
                item.groupList.forEach(data => {
                    planList = [...planList, ...data.planMapList]
                })
            })
            yield put({type: 'setState', payload: {planList}})
        },
        * getList({payload}, {call, put, select}) {
            let {
                entryType, lists, selBgs, selProjects, selPostions, selCitys, positionName,
                lastSearch, cityDicts
            } = yield select(({g}) => g)
            let params = {
                pageIndex: payload,
                positionName,
                planIdList: selProjects,
                jobDirectionCodeList: selPostions,
                workCityCodeList: selCitys,
                positionDeptList: selBgs,
                type: entryType
            }
            // 如果选中的城市为其他，则workCityCodeList为其他所有城市的code列表，
            // 并且再加一个参数workCityCode： 'other'
            if (selCitys[0] && selCitys[0] === 'other') {
                params.workCityCode = 'other'
                params.workCityCodeList = []
                cityDicts.forEach((city) => {
                    if (city.code !== 'other') {
                        params.workCityCodeList.push(city.code)
                    }
                })
            }
            if (JSON.stringify(params) !== lastSearch) {
                let needToTop = params.pageIndex || lastSearch && JSON.parse(lastSearch).pageIndex
                yield put({type: 'setState', payload: {lastSearch: JSON.stringify(params)}})
                try {
                    const res = yield call(GetPositionList, {...params})
                    const {items = [], totalNumber} = res
                    items.map((item) => {
                        item.address = []
                        item.bgList = []
                        if (item.requirementVoList && item.requirementVoList.length) {
                            item.requirementVoList.forEach((require) => {
                                if (require.workCity && item.address.indexOf(require.workCity) < 0) {
                                    item.address.push(require.workCity)
                                }
                                if (require.positionBg && item.bgList.indexOf(require.positionBg) < 0) {
                                    item.bgList.push(require.positionBg)
                                }
                            })
                        } else {
                            item.requirementVoList = []
                        }
                    })
                    yield put({
                        type: 'setState', payload: {
                            lists: items,
                            total: totalNumber,
                            pageIndex: payload
                        }
                    })
                    if (needToTop) {
                        toTop()
                    }
                } catch (err) {
                    yield put({type: 'setState', payload: {lists: [], total: 0, pageIndex: 0}})
                }
            }
        },
        * changePosName({payload}, {call, put, select}) {
            yield put({type: 'setState', payload: {positionName: payload}})
        },
        * setStore({payload}, {call, put, select}) {
            yield put({type: 'setState', payload: payload})
        },
        // 点击四个标签
        * changeSearchIndex({payload}, {call, put, select}) {
            let searchShowIndex = yield select(({g}) => g.searchShowIndex)
            yield put({type: 'setState', payload: {searchShowIndex: searchShowIndex === payload ? '0' : payload}})
            if (searchShowIndex === payload || payload === '0') {
                yield put({type: 'getList', payload: 0})
            }
        },
        // 更改职位类别，地点，招聘部门
        * changeItemSearch({payload}, {call, put, select}) {
            let selects = []
            let selectsNames = []
            const [value, name, type] = payload
            if (type === '2') {
                selects = yield select(({g}) => g.selPostions)
                selectsNames = yield select(({g}) => g.selPosNames)
            } else if (type === '3') {
                selects = yield select(({g}) => g.selCitys)
                selectsNames = yield select(({g}) => g.selCityNames)
            } else if (type === '4') {
                selects = yield select(({g}) => g.selBgs)
            } else if (type === '1') {
                selects = yield select(({g}) => g.selProjects)
                selectsNames = yield select(({g}) => g.selProNames)
            }
            let selPostionsIndex = selects.indexOf(value)
            if (selPostionsIndex >= 0) {
                // selects = []
                // selectsNames = []
                // // 取消
                //   selects.splice(selPostionsIndex, 1)
                //   selectsNames.splice(selPostionsIndex, 1)
            } else if (name === NOFILTERNAME) {
                selects = []
                selectsNames = []
            } else {
                selects = []
                selectsNames = []
                selects.push(value)
                selectsNames.push(name)
            }
            if (type === '2') {
                yield put({type: 'setState', payload: {selPostions: selects, selPosNames: selectsNames}})
            } else if (type === '3') {
                yield put({type: 'setState', payload: {selCitys: selects, selCityNames: selectsNames}})
            } else if (type === '4') {
                yield put({type: 'setState', payload: {selBgs: selects}})
            } else if (type === '1') {
                yield put({type: 'setState', payload: {selPostions: [], selPosNames: null}})
                yield put({type: 'setState', payload: {selCitys: [], selCityNames: null}})
                yield put({type: 'setState', payload: {selBgs: []}})
                yield put({type: 'setState', payload: {searchShowIndex: null}})
                yield put({type: 'setState', payload: {selProjects: selects, selProNames: selectsNames}})
                yield put({type: 'getDictsByPro'})
            }
            yield put({type: 'getList', payload: 0})
        },
        // 获取简历的字典
        * getResumeDicts({payload}, {call, put, select}) {
            let resumeDicts = yield select(({g}) => g.resumeDicts)
            if (!resumeDicts.certificateType.length) {
                const dicts = yield call(GetResumeDicts, payload)
                let {professionList = [], cityList = [], certificateType = [], countryList = [], nationalityList=[], educationList = [], englishGrade = []} = dicts
                let professionListNew = []
                let cityListNew = []
                let certificateTypeNew = []
                let countryListNew = []
                let nationalityListNew = []
                let educationListNew = []
                let englishGradeNew = []
                professionList.forEach((item) => {
                    professionListNew.push({
                        label: item.name,
                        value: item.code,
                        isLeaf: false,
                        key: item.code
                    })
                })
                cityList.forEach((item) => {
                    cityListNew.push({
                        label: item.name,
                        value: item.code
                    })
                })
                certificateType.forEach((item) => {
                    certificateTypeNew.push({
                        label: item.name,
                        value: item.code
                    })
                })
                countryList.forEach((item) => {
                    countryListNew.push({
                        label: item.jdFieldDescr,
                        value: item.jdFieldValue
                    })
                })
                nationalityList.forEach((item) => {
                    nationalityListNew.push({
                        label: item.name,
                        value: item.code
                    })
                })
                educationList.forEach((item) => {
                    educationListNew.push({
                        label: item.name,
                        value: item.code
                    })
                })
                englishGrade.forEach((item) => {
                    englishGradeNew.push({
                        label: item.name,
                        value: item.code
                    })
                })
                let dictsObj = {
                    ...resumeDicts,
                    professionList: professionListNew,
                    cityList: cityListNew,
                    certificateType: certificateTypeNew,
                    countryList: countryListNew,
                    nationalityList: nationalityListNew,
                    educationList: educationListNew,
                    englishGrade: englishGradeNew
                }
                let resumeDictsName = {}
                for (let arrName in dictsObj) {
                    let arr = dictsObj[arrName]
                    resumeDictsName[arrName] = {}
                    arr.forEach((item) => {
                        resumeDictsName[arrName][item.value] = item.label
                    })
                }
                yield put({type: 'setState', payload: {resumeDicts: dictsObj, resumeDictsName}})
            }
        }
    }
}

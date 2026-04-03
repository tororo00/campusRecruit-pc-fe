import React from 'react'
import { connect } from 'dva'
import styles from './searchDrawer.less'
import {getImageBlob, getImage,dataURItoBlob} from '~/global'
import {intershipCode} from '~/assets'
import { UploadCanvas } from '~/apis'
import {NOFILTERNAME,INTERSHIPIMG} from '~/constrants'
const mapProps = ({g: {projectDicts,searchShowIndex,positionDicts,bgDicts,cityDicts,selPostions,selBgs,selProjects,selCitys}}) => {
  return {
    projectDicts: projectDicts || [],
    searchShowIndex,
    positionDicts,
    cityDicts,
    bgDicts,
    selPostions,
    selBgs,
    selProjects,
    selCitys
  }
}
const mapActions =  dispatch => {
  return {
    changeItemSearch:payload => dispatch({type: 'g/changeItemSearch', payload}),
    changeSearchIndex:payload => dispatch({type: 'g/changeSearchIndex', payload})
  }
}
@connect(mapProps, mapActions)
class SearchDrawer extends React.Component {
  state={
    showSecSelects:{}
  }

  componentDidMount(){
    //初始化showSecSelects
    const {projectDicts, selProjects} = this.props
    for(let i=0;i<projectDicts.length;i++){
      let planMapList = projectDicts[i].planMapList
      let find=false
      for(let j=0;j<planMapList.length;j++){
        if(selProjects.indexOf(planMapList[j].id)>=0){
          this.setState({showSecSelects:projectDicts[i]})
          find=true
          break
        }
      }
      if(find){
        break
      }
    }
  }
  
  //更改职位类别,城市，BG
  changeItem=(value,name,type)=>{
    this.props.changeItemSearch({value,name, type})
    this.props.changeSearchIndex('0')
    this.forceUpdate()
  }
  changeShowProject=(item)=>{
    this.setState({showSecSelects:item})
    if(!item.planMapList){
      //点击全部
      this.changeItem(NOFILTERNAME,NOFILTERNAME,'1')
    }else if(!item.planMapList.length){
      //点击日常实习
      this.productCanvas()
    }else if(item.planMapList.length===1&&item.planMapList[0].planName===item.name){
      //如果一级菜单和二级菜单相同，则直接触发点击二级菜单
      this.changeItem(item.planMapList[0].id,item.planMapList[0].planName,'1')
    }
  }
  productCanvas=()=>{
    wx.previewImage({
      current: INTERSHIPIMG, 
      urls: [INTERSHIPIMG],
    });
  }
  render () {
    const {searchShowIndex,projectDicts,positionDicts,cityDicts,bgDicts,selPostions,selBgs,selProjects,selCitys} = this.props
    const {showSecSelects} = this.state
    return  <div className={styles.selectsContainer}>
    {
      searchShowIndex==='1'?<div className={styles.projectContainer}>
      <div className={styles.singleContainer}>
        <div 
          onClick={this.changeShowProject.bind(this, {})}
          className={!showSecSelects.name? styles.active:''}
          >{NOFILTERNAME}</div>
        {
          projectDicts.map((item)=>{
            return <div 
            key={item.name}
            onClick={this.changeShowProject.bind(this, item)}
            className={showSecSelects.name===item.name? styles.active:''}
            >{item.name}</div>
          })
        }
      </div>
      <div>
        {
          showSecSelects.planMapList? <>{showSecSelects.planMapList.map((item)=>{
            return <div key={item.id}
            onClick={this.changeItem.bind(this,item.id,item.planName,'1')}
            style={{color:`${selProjects.indexOf(item.id)>=0? '#D52B27':'#383838'}`}}
            >{item.planName}</div>
          })}</>:null
        }
      </div>
      </div>:null
    }
    {
      searchShowIndex==='2'?<div className={styles.singleContainer}>
      <div 
      onClick={this.changeItem.bind(this,NOFILTERNAME,NOFILTERNAME,'2')} 
      className={selPostions.length? '':styles.active}>{NOFILTERNAME}</div>
      {
        positionDicts.map((item)=>{
          return <div 
          onClick={this.changeItem.bind(this,item.code,item.name,'2')} 
          className={selPostions.indexOf(item.code)>=0? styles.active:''}>{item.name}</div>
        })
      }
      </div>:null
    }
    {
      searchShowIndex==='3'?<div className={styles.singleContainer}>
      <div 
      onClick={this.changeItem.bind(this,NOFILTERNAME,NOFILTERNAME,'3')} 
      className={selCitys.length? '':styles.active}>{NOFILTERNAME}</div>
        {
          cityDicts.map((item)=>{
            return <div 
            key={item.code}
            onClick={this.changeItem.bind(this,item.code,item.name,'3')}
            className={selCitys.indexOf(item.code)>=0? styles.active:''}
            >{item.name}</div>
          })
        }
      </div>:null
    }
    {
      searchShowIndex==='4'?<div className={styles.gridContainer}>
      <div 
      onClick={this.changeItem.bind(this,NOFILTERNAME,NOFILTERNAME,'4')} 
      className={selBgs.length? '':styles.activeGrid}>{NOFILTERNAME}</div>
        {
          bgDicts.map((item)=>{
            return <div 
            key={item}
            onClick={this.changeItem.bind(this,item,item,'4')}
            className={selBgs.indexOf(item)>=0? styles.activeGrid:''}
            >{item}</div>
          })
        }
      </div>:null
    }
  </div>
  }
}

export default SearchDrawer

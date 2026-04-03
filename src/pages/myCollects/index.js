import React from 'react'
import styles from './index.less'
import {GetCollectList, CancelCollect } from '~/apis'
import { connect } from 'dva'
import {deleteRedImg} from '~/assets'
import router from 'umi/router'
import {transferCity,updateShareLink} from '~/global'
import {message} from 'antd'
const mapProps = ({g: {entryType}}) => {
  return {
    entryType
  }
}
const mapActions =null
@connect(mapProps, mapActions)
class MyCollects extends React.PureComponent {
  constructor (props) {
    super(props)
    this.state = {
      lists:[],
      finished:false
    }
  }

  componentDidMount () {
    updateShareLink ('list', this.props.entryType)
    this.getList()
  }

  getList = () => {
    GetCollectList().then((res)=>{
      this.setState({finished:true})
      if(Array.isArray(res)){
        this.setState({lists:res})
      }
    })
  }

  handleToDetail=(item)=>{
    const {publishId} = item
    const {entryType} = this.props
    if(publishId || publishId===0){
      router.push({ pathname: '/details', query:{id:publishId, type:entryType}})
    }else{
      message.error('该职位已下线',3)
    }
  }

  handleChangeCollect=(publishId, e)=>{
    e.stopPropagation()
    //取消收藏
    CancelCollect({id:publishId}).then((res)=>{
      if(res){
        message.info('取消收藏',1)
        this.getList()
      }
    })
  }

  render () {
    const {lists,finished} = this.state
    return (
    <div className={styles.pageMain} style={{minHeight:"600px"}}>
      <div className={styles.wrapper}>
        <div><span>我的收藏</span><span>{finished ? lists.length : ''}个</span></div>
        <div className={styles.line}></div>
        <div>
          {
            lists.map((item)=>{
              let {positionBg, positionName, recruitType, workCity,jobCategory} = item
              positionBg=positionBg.split('/')
              return <div className={styles.jobItem} onClick={this.handleToDetail.bind(this,item)}>
                <div className={styles.listItem}>
                  <div>
                    <span className={styles.position}>{positionName}</span>
                    <span className={styles.deleteBox} onClick={(event) => this.handleChangeCollect(item.publishId, event)}><img src={deleteRedImg} /> 删除</span>
                  </div>
                  <div className={styles.contentBox}>{
                    [
                      '1.  负责京东金融相关产品的交互设计与探索，并对产品最终的用户体验和落地负责；',
                      '2.  参与用户研究及产品需求制定整个过程，提出设计需求及体验目标。'
                    ].map(item => <p key={item} className={styles.itemContent}>{item}</p>)
                  }</div>
                  <div className={styles.cityBox}><span>工作地点</span>{transferCity(workCity)}</div>
                  <div className={[styles.cityBox, styles.bgBox].join(' ')}>
                    <span>所属业务</span>
                    {jobCategory ? <span>{jobCategory} / </span>:null}
                    {
                      positionBg.join(' / ')
                    }
                  </div>
                </div>
              </div>
            })
          }
        </div>
      </div>
      <div className={styles.footerBox}>
      </div>
    </div>)
  }
}

export default MyCollects

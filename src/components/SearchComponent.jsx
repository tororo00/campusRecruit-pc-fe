import React from 'react'
import styles from '../pages/index.less'
import { searchImg } from '~/assets'
import SearchDrawer from '~/components/SearchDrawer'
import { connect } from 'dva'

const mapProps = ({g: {positionName,searchShowIndex,selProNames, selPosNames, selCityNames, selBgs}}) => {
  return {
    inputValue:positionName,
    searchShowIndex,
    selProNames, selPosNames, selCityNames, selBgs
  }
}

const mapActions =  dispatch => {
  return {
    changeSearchIndex:payload => dispatch({type: 'g/changeSearchIndex', payload}),
    getList:payload => dispatch({type: 'g/getList', payload}),
    changePosName:payload => dispatch({type: 'g/changePosName', payload})
  }
}

@connect(mapProps, mapActions)
class SearchComponent extends React.Component {
  InputSearch=React.createRef()
  inputOnBlur=()=>{
    this.props.getList(0)
  }
  submitInput=()=>{
    //失去焦点
    this.InputSearch.current.blur()
  }
  onChange=(e)=>{
    const value = e.target.value
    if (this._timer1) {
      window.clearTimeout(this._timer1)
      this._timer1 = null
    }
    this._timer1=setTimeout(() => {
      this._timer1 = null
      this.props.changePosName(value)
    }, 100)
  }
  clickSearch=(type)=>{
    this.props.changeSearchIndex(type)
  }
  render () {
    const { isScroll,selProNames, selPosNames, selCityNames, selBgs,searchShowIndex,inputValue } = this.props
    return <>
      <div className={`${styles.searchContainer} ${isScroll ? styles.scrollSearch : styles.noScrollSearch}`}>
        <div className={styles.inputContainer}>
          <form action="javascript:true" onSubmit={this.submitInput}>    
            <input
              ref={this.InputSearch} 
              type='search'
              defaultValue={inputValue}
              className={styles.search}
              placeholder='搜索职位'
              onBlur={this.inputOnBlur}
              onChange={this.onChange}
            />
            <img src={searchImg} />
          </form>
        </div>
        <div className={styles.filterContainer}>
          <div className={`${styles.filterMenu} ${selProNames.length ? styles.activeMenu : ''}`} onClick={this.clickSearch.bind(this, '1')}>
            <span>{selProNames.length ? selProNames.join(';') : '招聘项目'}</span>
            <div className={`${styles.triangle} ${searchShowIndex==='1'? styles.triangleActive:''}`} />
          </div>
          <div className={`${styles.filterMenu} ${selPosNames.length ? styles.activeMenu : ''}`} onClick={this.clickSearch.bind(this, '2')}>
            <span>{selPosNames.length ? selPosNames.join(';') : '职位类别'}</span>
            <div className={`${styles.triangle} ${searchShowIndex==='2'? styles.triangleActive:''}`} />
          </div>
          <div className={`${styles.filterMenu} ${selCityNames.length ? styles.activeMenu : ''}`} onClick={this.clickSearch.bind(this, '3')}>
            <span>{selCityNames.length ? selCityNames.join(';') : '地点'}</span>
            <div className={`${styles.triangle} ${searchShowIndex==='3'? styles.triangleActive:''}`} />
          </div>
          <div className={`${styles.filterMenu} ${selBgs.length ? styles.activeMenu : ''}`} onClick={this.clickSearch.bind(this, '4')}>
            <span>{selBgs.length ? selBgs.join(';') :'业务单元'}</span>
            <div className={`${styles.triangle} ${searchShowIndex==='4'? styles.triangleActive:''}`} />
          </div>
          {
            searchShowIndex !== '0' ? <SearchDrawer /> : null
          }
        </div>
      </div>
    </>
  }
}

export default SearchComponent

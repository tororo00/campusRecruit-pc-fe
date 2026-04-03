import styles from './mySwiper.less'
import {Icon, Input, Tooltip} from 'antd';
import React, { Component } from 'react'
const { Search } = Input;
import {connect} from 'dva'

const mapProps = ({g: {jobFilterCities}}) => {
  return {jobFilterCities}
}

const mapActions = dispatch => {
  return {
    setStore: payload => dispatch({type: 'g/setStore', payload})
  }
}

@connect(mapProps, mapActions)
export default class MySwiper extends Component {
  constructor(props) {
    super(props)
    this.parentRef = React.createRef()
    this.containerRef = React.createRef()
    this.state = {
      parentWidth: null,
      contentWidth: null,
      canScroll: false,
      nowLeft: 0,
      listRenderDone: false,
      leftDisabled: true,
      rightDisabled: false,
      searchWidth: '32px',
      boxStyle: {},
      searchValue: null
    }
  }

  slide = (arg) => {
    const {nowLeft, contentWidth, parentWidth} = this.state
    let toLeft = nowLeft - parentWidth*arg

    this.setState({leftDisabled: false, rightDisabled: false})

    if (arg === 1) {
      if (toLeft < parentWidth - contentWidth) {
        toLeft = parentWidth - contentWidth
        this.setState({rightDisabled: true})
      }
    } else {
      if (toLeft > 0) {
        toLeft = 0
        this.setState({leftDisabled: true})
      }
    }

    this.setState({boxStyle: {
      marginLeft: `${toLeft}px`,
      transition: `margin 300ms ease-in-out`
    }})

    setTimeout(() => {
      this.setState({nowLeft: toLeft})
    })
  }

  componentDidMount() {
    if (this.props.showSearch) {
      document.addEventListener('click', this.searchBlur)
    }

    setTimeout(() => {
      try {
        this.calcWidth()
      } catch(e) {
        console.log(e);
      }
    })

  }


  // 计算list列表实际宽度及其父元素宽度
  calcWidth = () => {
    let parentWidth = this.parentRef?.current?.offsetWidth || 0
    let contentWidth = this.containerRef?.current?.offsetWidth || 0
    if (contentWidth > parentWidth) {
      this.setState({canScroll: true, contentWidth: contentWidth, parentWidth: parentWidth})
    }
  }

  search = (value) => {
    let list = this.props.list.filter(item => item.name.includes(value) || value.includes(item.name))
    this.props.setStore({jobFilterCities: list})
  }

  /* componentDidUpdate() {
    console.log("content")
     if (this.state.parentWidth > 0 && this.state.contentWidth === 0)  {
       this.calcWidth()
     }
   }*/
  componentWillUnmount() {
    if (this.props.showSearch) {
      document.removeEventListener('click', this.searchBlur)
    }
  }

  searchBlur = (e) => {
    let name = e.target.nodeName.toLowerCase()
    if (!['svg', 'i', 'path', 'input'].includes(name) && this.state.searchWidth == '100px') {
      this.setState({searchWidth: '32px', searchValue: null})
    }
  }

  searchChange = e => {
    this.setState({searchValue: e.target.value})
  }

   buildBgTips =(type,item) =>{

    if(type == '4'){
      return (
          <div className={styles.tipContent}>
            <img
                src={item.logoUrl}
            />
            <div>{item.descriptions}</div>

          </div>

      )
    }else {
      return ''
    }

  }

  render() {
    let {list, hotList, type, selBgs, selCitys, selPostions, changeItemSearch,
       showSlideBar, showSearch, jobFilterCities} = this.props
    const {leftDisabled, rightDisabled, canScroll, searchWidth, boxStyle} = this.state

    return (
      <div className={styles.swiperContainer}>
        <div className={styles.left}>
          {canScroll && showSlideBar ? <Icon type="left" className={leftDisabled ? styles.notAllow : ''}
          onClick={() => this.slide(-1)}/> : null}
        </div>
        <div ref={this.parentRef} >

          <div className={[styles.swiperBox, 'swiperRun' + type].join(' ')}
          style={boxStyle}
          ref={this.containerRef}>
              {(type == '3' && jobFilterCities || hotList || list).map((item, index) => < Tooltip trigger={'hover'} overlayClassName={styles.toolTipStyle} placement="bottom" title={this.buildBgTips(type,item)}><span key={index}
                  className={[type == '4' && selBgs.includes(item.queryName) ? styles.selected : '',
                              type == '3' && selCitys.includes(item.code) ? styles.selected : '',
                              type == '2' && selPostions.includes(item.code) ? styles.selected : ''].join(' ')}
                  onClick={() => changeItemSearch([type == '4' ? item.queryName : item.code, type == '4' ? item.name : item.name, type])}>
                  {type == '4' ? item.name : item.name}
              </span></Tooltip>)}
          </div>

        </div>

        {showSlideBar ? <div className={styles.right}>
          {canScroll ? <Icon type="right" className={rightDisabled ? styles.notAllow : ''}  onClick={() => this.slide(1)} /> : null}
        </div>: null}
        {showSearch ? <div className={[styles.right, styles.searchRight].join(' ')}>
        <Search
          value={this.state.searchValue}
          onChange={this.searchChange}
          onSearch={this.search}
          onFocus={() => {this.setState({searchWidth: '100px'})}}
          style={{ width: searchWidth}}
        />
        </div> : null}
      </div>
    )
  }
}

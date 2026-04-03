import React from 'react'
import SwiperJs, {Autoplay} from 'swiper'
import { Icon } from 'antd'
import 'swiper/swiper.min.css'
import './Swiper.less'
SwiperJs.use([Autoplay])

function leftPaddingNumber(num) {
  if (num < 10) {
    return `0${num}`
  }

  return num
}

class Swiper extends React.Component {
  containerRef = React.createRef()
  nextRef = React.createRef()
  preRef = React.createRef()

  state = {
    activeIndex: 0
  }

  componentDidMount() {
    const { config, onChangeActive, onReachEnd } = this.props

    this.swiper = new SwiperJs(this.containerRef.current, {
      ...config,
      on: {
        afterInit: (swiper) => {
          if (swiper.params.autoplay.enabled) {
            swiper.autoplay.start()
          }
        },
        activeIndexChange: (swiper) => {
          let activeIndex = swiper.activeIndex%this.props.items.length
          this.setState({ activeIndex: activeIndex })
          onChangeActive && onChangeActive(activeIndex, swiper)
        },
        reachEnd: (swiper) => {
          onReachEnd && onReachEnd(swiper)
        }
      },
      observer: true, // 修改swiper自己或子元素时，自动初始化swiper
      observeParents: true // 修改swiper的父元素时，自动初始化swiper
    })
  }

  slideTo(index) {
    let len = this.props.items.length;
    index = index%len
    // 要求滑到最左侧后，不能再滑动
    // if (index < 0) {
    //   index = len - 1
    // }
  
    this.swiper.slideTo(index)
  }

  render() {
    const { activeIndex } = this.state
    const { items, showPage, showArrow } = this.props

    return <div>
      <div ref={this.containerRef} className='swiper-container' style={{
        width: '100%',
        height: '100%'
      }}>
        <div className='swiper-wrapper'>
          {
            items && items.length > 0 && items.map((a, i) => {
              return <div key={i} className='swiper-slide'>{a}</div>
            })
          }
        </div>
        {showPage && <div className="swiper-pagination">
          <div className=""></div>
          <div>
            <span>{leftPaddingNumber(activeIndex + 1)}</span>
            <span>/</span>
            <span>{leftPaddingNumber(items.length)}</span>
          </div>
        </div>}
        {showArrow && <div className="swiper-button-next" onClick={e => {
          this.slideTo(this.swiper.activeIndex + 1)
        }}>
          <Icon type="right" />
        </div>}
        {showArrow && <div className="swiper-button-prev" onClick={e => {
          this.slideTo(this.swiper.activeIndex - 1)
        }}>
          <Icon type="left" />
        </div>}
      </div>
    </div>
  }
}

export default Swiper

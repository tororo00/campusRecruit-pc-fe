import React from 'react'
import Loading from '~/containers/Loading'
import styles from './index.less'
// import TitleHead from '~/components/TitleHead'
import Head from '~/components/Head'
import Footer from '~/components/Footer'
import {connect} from 'dva'
import {toTop} from '~/global'
let lastScroll = 0

const mapProps = ({g: {showHead, hadEntry}}) => {
    return {
        showHead,
        hadEntry
    }
}

const mapActions = dispatch => {
    return {
        setStore: payload => dispatch({type: 'g/setStore', payload})
    }
}

@connect(mapProps, mapActions)
class Layout extends React.PureComponent {
    constructor(props) {
        super(props);
        this.state = {}
    }
    componentDidMount() {
        window.addEventListener('scroll', this.scrollEvent)
        this.props.history.listen((location, action) => {
            toTop()
        });
    }

    componentWillUnmount() {
        window.removeEventListener('scroll', this.scrollEvent)
    }

    scrollEvent = (e) => {
        let scrollTop = document.documentElement.scrollTop || document.body.scrollTop
        if (scrollTop > 45) {
            if (scrollTop > lastScroll) { //向下滚动
                this.props.setStore({showHead: false})
            } else { //向上滚动
                this.props.setStore({showHead: true})
            }
        } else {
            this.props.setStore({showHead: true})
        }
        lastScroll = scrollTop
    }

    render() {
        let isIndex = this.props.location.pathname == '/'
        let hidFooter = ['/staffVoice','/internalRecommend','/letterOfIntent','/Activation'].includes(this.props.location.pathname)
        let backgroundGray = ['/staffVoice'].includes(this.props.location.pathname)
        return (
            <>
                <Loading/>
                {
                    <div className={backgroundGray?`${styles.container} ${styles.containerGray}`:styles.container}>
                        {/* <TitleHead history={this.props.history} /> */}

                        {
                            hidFooter?<>
                            <div className={[styles.body, isIndex ? styles.full : ''].join(' ')}>
                                    {this.props.children}
                                </div>
                                <div className={[styles.fixedHead, this.props.showHead ? styles.show : ''].join(' ')}>
                                    <Head history={this.props.history}/>
                                </div>
                            </>:<>
                                <div className={[styles.body, isIndex ? styles.full : ''].join(' ')}>
                                    {this.props.children}
                                </div>
                                <Footer/>
                                <div className={[styles.fixedHead, this.props.showHead ? styles.show : ''].join(' ')}>
                                    <Head history={this.props.history}/>
                                </div>
                                {/*<img src={dongdongImg} style={{display: isShow ? 'none' : ''}} className={styles.dongdong}*/}
                                {/*    onClick={() => window.open('https://jtalk.jd.com?entrance=24211&source=web&companyId=1')}/>*/}
                            </>
                        }
                    </div>
                }
            </>
        )
    }
}

export default Layout

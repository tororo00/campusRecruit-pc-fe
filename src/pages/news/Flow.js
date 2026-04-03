import React from 'react'
import styles from './flow.less'
import RecruitFlow from '~/components/RecruitFlow'
import {tabs} from '~/constrants'


class Flow extends React.Component{
    constructor (props) {
        super(props)
        this.state = {
            activeIndex: 0
        }
    }

    render(){
        const item = tabs[this.state.activeIndex]
        return (
        <div className={styles.propaganda_main}>
            <div className={styles.left}>
                <p>招聘流程</p>
                <ul>
                    {tabs.map((item, index) => <li key={index}
                        onClick={() => this.setState({activeIndex: index})}
                        className={this.state.activeIndex === index ? styles.active : ''}>
                        <span>{item.title}</span></li>)}
                </ul>
            </div>
            <div className={styles.right}>
                <div className={styles.main_tit}>{item.title}</div>
                <RecruitFlow list={item.recruit} size="small" index={this.state.activeIndex} notice={item.notice}/>
            </div>
        </div>
        )
    }
}

export default Flow
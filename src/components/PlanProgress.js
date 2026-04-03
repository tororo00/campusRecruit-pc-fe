import React, { Component } from 'react'
import styles from './planProgress.less'

export default class PlanProgress extends Component {
    render() {
        const {list} = this.props
        let currentIndex = 1;
        return (
            <div className={styles.progressBox}>
            {
                list.map((item, index) => <React.Fragment key={index}>
                    {index ? <div className={[styles.line, index <= currentIndex ? styles.red : ''].join(' ')}></div> : null}
                    <div className={styles.item}>
                        <span className={styles.title}>{item.title}</span>
                        <span className={styles.time}>{item.time}</span>
                    </div>
                </React.Fragment>)
            }
            </div>
        )
    }
}

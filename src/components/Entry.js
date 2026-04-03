import React, { Component } from 'react'
import styles from './entry.less'
import {entryImg, entryWxImg} from '~/assets/index'

export default class Share extends Component {
    render() {
        let placement = this.props.placement || 'bottom'
        return (<>
            <div className={[styles.shareInfo, styles[placement]].join(' ')}>
                <div className={styles.xuanzhuan}>
                    <div className={styles.title}><img src={entryWxImg} /><span>微信扫一扫</span></div>
                    <img src={entryImg} />
                </div>
            </div>
        </>)
    }
}
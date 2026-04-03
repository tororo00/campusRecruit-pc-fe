import React, { Component } from 'react'
import styles from './share.less'
import {iconWeiboImg, iconWechatImg, iconLinkeinImg,
    linkedinImg, wechatImg, weiboImg, shareBgImg } from '~/assets'
const list = [
    {
        icon: iconWechatImg,
        label: '微信公众号',
        img: wechatImg
    },
    {
        icon: iconWeiboImg,
        label: '官方微博',
        img: weiboImg
    },
    {
        icon: iconLinkeinImg,
        label: 'Linkedin',
        img: linkedinImg
    },
]

export default class Share extends Component {
    render() {
        let placement = this.props.placement || 'bottom'
        return (<>
            <ul className={styles.right}>
                {
                    list.map((item, index) => <li key={index}>
                    <img src={item.icon} />
                    <div className={[styles.shareInfo, styles[placement]].join(' ')}>
                        <img src={item.img} />
                        <p>{item.label}</p>
                    </div>
                </li>)
                }
            </ul>
        </>)
    }
}

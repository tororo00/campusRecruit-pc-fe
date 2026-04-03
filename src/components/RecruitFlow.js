import React, {Component} from 'react'
import styles from './recruitFlow.less'
import {STAR_RECRUIT} from "~/pages/talentProject/config";


export default class RecruitFlow extends Component {
    render() {
        const {list, size, index, notice} = this.props
        // 新星计划新增了留用，其他不增加，icon去掉留用的
        const adjustedSTAR_RECRUIT = list.length === 4 ? STAR_RECRUIT.slice(2) : STAR_RECRUIT;
        return (
            <>
                <div className={styles.recruit}>
                    {
                        list.map((item, index) => (
                            <div className={[styles.recruitItem, size ? styles[size] : ''].join(' ')} key={index}>
                                <img src={adjustedSTAR_RECRUIT[index]?.icon}/>
                                <div className={styles.recruitDesc}>
                                    <h1>{item.title}</h1>
                                    <div className={styles.recruitContent} dangerouslySetInnerHTML={{__html: item.content}}></div>
                                </div>
                            </div>
                        ))
                    }
                </div>
                {
                    notice ? <div style={{paddingTop: "60px", paddingLeft: "20px"}}>
                        <p>{notice}</p>
                    </div> : <div style={{paddingTop: "60px", paddingLeft: "20px"}}>
                        <p>如有问题，可联系京东校招官方邮箱campus@jd.com，我们将在工作日24小时内回复；紧急事宜，可致电校招官方电话400-618-5106（服务时间为工作日9:00-18:00）。</p>
                    </div>
                }

            </>
        )
    }
}

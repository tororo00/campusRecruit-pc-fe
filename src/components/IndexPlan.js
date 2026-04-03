import React, { Component } from 'react'
import styles from './indexPlan.less'
import { Button } from 'antd'
import PlanProgress from '~/components/PlanProgress'

export default class IndexPlan extends Component {
    goResume = (id) => {
        this.props.history.push({ pathname: '/jobs', query: { selProjects: id } })
    }

    goDetail = (tabKey) => {
        this.props.history.push({ pathname: '/talentProject', query: { tabKey } })
    }

    render() {
        const { data: { img, title, context, time, joyImg, id, progress }, index, tabKey, width, onMouseEnter, onMouseLeave, planHover } = this.props
        const holderBoxStyle = {
            width: width || '20%',
            transition: 'all .4s',
            display: 'inline-block', // 保证横向排列
            verticalAlign: 'top'
        }
        return (
            <div
                className={styles.holderBox}
                style={holderBoxStyle}
                onMouseEnter={onMouseEnter}
                onMouseLeave={onMouseLeave}
                data-testid="accordion-item"
            >
                <div className={[styles.container, styles['index' + index]].join(' ')}>
                    <div className={styles.contentBox}>
                        <img src={img} />
                        <p className={(typeof planHover ==='number' && planHover !== index) ?  styles.hiddenTitle :styles.title}>{title}</p>
                        <p className={(typeof planHover ==='number' && planHover !== index) ? styles.hiddenBox : styles.content} >{context}</p>
                        <p className={(typeof planHover ==='number' && planHover !== index) ?  styles.hiddenBox : styles.time}>{time}</p>
                         <div className={(typeof planHover ==='number' && planHover !== index) ?  styles.hiddenBox :  styles.planBtnBox}>
                            {
                                ["4", "5"].includes(tabKey) ? <>
                                    <Button onClick={() => this.goResume(id[0])}>立即加入校招</Button>
                                    <Button onClick={() => this.goResume(id[1])}>立即加入实习生</Button>
                                </> : <Button onClick={() => this.goResume(id)}>立即加入</Button>
                            }
                            <Button onClick={() => this.goDetail(tabKey)}>了解更多</Button>
                        </div>
                        <div className={(typeof planHover !=='number') ?  styles.hiddenJoyBox : styles.joyBox }>
                            <img src={joyImg} />
                        </div>
                    </div>
                    <div className={(typeof planHover ==='number' && planHover !== index) ?  styles.hiddenBox : planHover === index ?  styles.hoverBox : styles.hoverdefault}>
                        <div style={{position:'relative'}}>
                            <img src={joyImg} />
                        </div>
                        <PlanProgress list={progress} />
                    </div>
                </div>
            </div>
        )
    }
}

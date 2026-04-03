import React, { Component } from 'react'
import styles from './Star/index.less'
import {STAR_PROJECT_FEATURE,STAR_PROJECT_FEATURE_TGT} from "~/pages/talentProject/config";

export default class Bottom extends Component {
    render() {
        const {features, require, recruit, key} = this.props.data
        return (<>
        <div
          className={[styles.project].join(' ')}
          style={{ borderTop: '1px solid #999999' }}
        >
          <div className={styles.newSection}>
            <div>
              {key!=='4'&&<div className={styles.subTitle}>PROGRAM FEATURES</div>}
              <div className={styles.headTitle}>{key==='4'?'为什么选择 TGT':'项目特色'}</div>
            </div>

            <div className={styles.projectDesc}>
              {
                features.map((item, index) => (
                  <div key={item.title}
                    className={key==='4' || key==='5' ? styles.projectItemTGT : styles.projectItem}
                  >
                    <div className={styles['projectIcon_' + (key==='4'? STAR_PROJECT_FEATURE_TGT[index] :STAR_PROJECT_FEATURE[index].key)]}></div>
                    {key==='4'?<div className={styles.projectTitleTGT} dangerouslySetInnerHTML={{__html: item.title}}></div>:<div className={styles.projectTitle}>{item.title}</div>}
                    {key==='4'?<div className={styles.projectContentTGT} dangerouslySetInnerHTML={{__html: item.content}}></div>:<p className={styles.projectContent}>
                      {item.content}
                    </p>}
                  </div>
                ))
              }
            </div>
          </div>
        </div>
    </>)
    }
}

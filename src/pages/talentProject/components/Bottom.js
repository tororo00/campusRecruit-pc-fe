import React, { Component } from 'react'
import styles from './Star/index.less'
import requireImg from '~/assets/img/require.jpeg';
import newStarBottom from '~/assets/img/newStarBottom.jpg'
import RecruitFlow from '~/components/RecruitFlow';
import {projectNotice, projectNoticeTGT, newStarNotice} from "~/constrants";
import { ReactSVG } from "react-svg";
import {
  campusRecruitment,
  internship
} from "~/assets";

export default class Bottom extends Component {
    render() {
        const {features, require, recruit, key, id} = this.props.data
        let ids = []
        if(key === '4' && Array.isArray(id)){
          ids = ["TGT-顶尖青年技术天才计划", "TGT-顶尖青年技术实习生"].map(name => {
            const target = id.find(item => item.planName === name)
            return target?.id
          })
        }
        return (<>
        {key!=='4'&&<div className={styles.require}>
          <div className={styles.section}>
            <div>
              <div className={styles.subTitle}>OUR REQUIREMENT</div>
              <div className={styles.headTitle}>我们有什么要求</div>
            </div>

            <div className={styles.requireContent}>
              <div>
                <img src={requireImg} className={styles.requireImg}/>
              </div>

              <div className={styles.requireDetail}>
                {
                  require.map((item, index) => (
                    <div key={index}
                      className={[styles.requireItem, index > 0 ? styles.secondItem : ''].join(' ')}
                    >
                      <h2>{item.title}</h2>
                      <div className={styles.requireDesc}>{item.content}</div>
                    </div>
                  ))
                }
              </div>
            </div>
          </div>
        </div>}
        {key === '4' && <div className={styles.GTGinternship}>
          <a target='_blank' href={`/#/jobs${ids?.[0] ? '?selProjects=' + ids[0] : ''}`} className={styles.left}>
            <img className={styles.TGTbag} src={campusRecruitment}/>
            <div className={styles.title}>TGT校招生</div>
            <div className={styles.content}>毕业时间在 2023年10月1日-2026年9月30日的海内外本硕博毕业生</div>
          </a>
          <a target='_blank' href={`/#/jobs${ids?.[1] ? '?selProjects=' + ids[1] : ''}`} className={styles.right}>
            <img className={styles.TGTbag} src={internship}/>
            <div className={styles.title}>TGT实习生</div>
            <div className={styles.content}>毕业时间在 2026年10月1日及之后的海内外本硕博在校生</div>
          </a>
        </div>}
        <div className={styles.process}>
          <div className={styles.section}>
            <div>
              <div className={styles.subTitle}>RECRUITMENT PROCESS</div>
              <div className={styles.headTitle}>招聘流程</div>
            </div>

            <div className={styles.recruit}>
            {key==='4'?<RecruitFlow list={recruit} notice={projectNoticeTGT}/>:
            <RecruitFlow list={recruit} notice={key ==='5' ? newStarNotice : projectNotice}/>}
            </div>
          </div>
        </div>

        {/* <div className={styles.staffVoice}>
          <div className={styles.section}>
            <div>
              <div className={styles.subTitle}>STAFF VOICE</div>
              <div className={styles.headTitle}>员工故事</div>
            </div>
            <OldStories history={this.props.history} />
          </div>
        </div> */}
    </>)
    }
}

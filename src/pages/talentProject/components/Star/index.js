import React, {Component} from 'react';
import styles from "./index.less";
import {Button} from "antd";
import { talent1Img, star } from '~/assets'

class Star extends Component {
  render() {
    return (
      <div>
        <div>
          <div className={styles.tabContent}>
            <div className={styles.left}>
              <div className={styles.title}>
                <span>新星计划</span>
                <img src={star} />
              </div>
              <p>
              京东集团新星计划（JD STAR）是以培养“具备京东精神、深刻理解公司文化与价值观，深耕核心业务、助力未来战略/多元化蓬勃发展的坚实力量”为目的，是面向“追求专业成长与价值成就的应届毕业生”的长期人才发展项目。JD STAR新星培养由集团统一开展，在这里，你将和来自全集团各业务单元的JD STAR们汇聚，通过课程、素拓、分享等多种形式，助力大家构建公司全览认知，跨业务单元融合，顺利完成学生到职场人的转变，为高效工作打下基础。
              </p>
              <Button type="primary" size="large" onClick={() => this.props.deliver('star')}>投递简历</Button>
            </div>
            <img src='https://img13.360buyimg.com/imagetools/jfs/t1/246519/7/7675/30778/662c76bdFa63178e7/880fc8c701462db9.jpg' />
          </div>
        </div>
      </div>
    );
  }
}

export default Star;
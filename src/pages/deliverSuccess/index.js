import React, {Component, createRef} from 'react';
import Link from 'umi/link'
import successImg from '~/assets/img/success.png';

import styles from './index.less'

class DeliverSuccess extends Component {
  constructor(props) {
    super(props);
    this.conRef = createRef()
  }

  componentDidMount() {
    this.conRef.current.style.height = document.body.clientHeight - 45 - 250 + 'px'
  }

  render() {
    return (
      <div ref={this.conRef} style={{minHeight: '600px'}}>
        <div className={styles.deliverCon}>
          <img src={successImg}/>
          <div className={styles.tips}>恭喜完成投递，请密切关注流程进度和邮箱哦~</div>

          <div className={styles.btn}>
            <Link className={styles.otherPosition} to={'/jobs'}>看看其他岗位</Link>
            <Link className={styles.record} to={'/myDeliver?type=present'}>投递记录</Link>
          </div>
        </div>
      </div>
    );
  }
}

export default DeliverSuccess;

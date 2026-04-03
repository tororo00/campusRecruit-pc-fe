import React, { Component } from "react";
import styles from "~/pages/talentProject/components/Star/index.less";
import { talentDmtImg } from "~/assets";
import DmtImg from "~/assets/img/dmtBlack.png";
import { Button } from "antd";

import {
	planTGT,
	TGTLogo
} from "~/assets";

class Dmt extends Component {
	render() {
		const planList = this.props.id || []
		const ids = ["TGT-顶尖青年技术天才计划", "TGT-顶尖青年技术实习生"].map(name => {
          const target = planList.find(item => item.planName === name)
          return target?.id
        })
		return (
			<div className={styles.tabContent}>
				<div className={styles.left}>
					<div className={styles.title}>
						<span>顶尖青年技术天才计划</span>
						<img style={{width:'150px', margin:'-15px 0 0 10px'}} src={TGTLogo} />
					</div>
					<p>
					TGT （Tech Genius Team）是由京东发起的“顶尖青年技术天才计划”，面向全球高校本硕博在校生、应届生及毕业两年内的技术人才开放招募，旨在与全球技术天才一起基于京东丰富的业务场景探索前沿技术、用技术创造更多美好。
					</p>
					<div className={styles.btnGroup}>
						<Button
							type="primary"
							size="large"
							onClick={() => {
								this.props.deliver(ids[0])
							}}
							style={{background:'rgb(36,162,248)',borderColor:'rgb(36,162,248)'}}
						>
							应届生投递简历
						</Button>
						<Button type="primary" size="large" onClick={() => {
							this.props.deliver(ids[1])
						}}>实习生投递简历</Button>
					</div>
				</div>
				<img className={styles.planTGTImg} src={planTGT} />
			</div>
		);
	}
}

export default Dmt;

import React, { Component } from "react";
import { talentTetImg } from "~/assets";
import tetImg from "~/assets/img/tetBlack.png";
import { Button } from "antd";
import styles from "~/pages/talentProject/components/Star/index.less";

class Tet extends Component {
	render() {
		return (
			<div className={styles.tabContent}>
				<div className={styles.left}>
					<div className={styles.title}>
						<span>管理培训生</span>
						<img src={tetImg} />
					</div>
					<p>
						京东集团自2007年起创建管理培训生项目“京鹰会”——TET（The Eagle
						Team），作为公司战略级人才项目，旨在从内部培养深刻理解京东文化、真正熟悉京东业务、推动并实现战略落地的中高层管理者。自立项以来，为公司的多个核心业务部门培养了一大批年轻优秀的管理人才。加入京东，管培生将获得专业的辅导，拥有快速的发展通道，在京东的舞台收获不一样的人生。
					</p>
					<Button
						type="primary"
						size="large"
						onClick={() => this.props.deliver("star")}
					>
						投递简历
					</Button>
				</div>
				<img src="https://img12.360buyimg.com/imagetools/jfs/t1/226914/15/16845/19640/662c76bfF02bbec0f/76bea2f453b04fbf.jpg" />
			</div>
		);
	}
}

export default Tet;

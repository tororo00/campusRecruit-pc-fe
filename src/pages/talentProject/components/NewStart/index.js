import React, { Component } from "react";
import styles from "~/pages/talentProject/components/Star/index.less";
import { planJoy5OpenImg, newStarImg } from "~/assets";
import { Button } from "antd";

class NewStart extends Component {
	render() {
		const { id = [] } = this.props
		const internId = id?.find(item=> item?.planName.includes('实习生'))?.id
		const newStarId = id?.filter(item=>  item.planName !== "新锐之星实习生")[0]?.id

		return (
			<div className={styles.tabContent}>
				<div className={styles.left}>
					<div className={styles.title}>
						<span>新锐之星</span>
						<img src={newStarImg} />
					</div>
					<p>
					新锐之星旨在打造一支具备京东精神、扎根基层业务、敢于担当重任的新锐力量，培养“从基层来、向高处生长”的未来将星。{" "}
					</p>
					<div className={styles.btnBox}>
						<Button
							type="primary"
							size="large"
							onClick={() => this.props.deliver(newStarId)}
						>
							应届生投递简历
						</Button>
						<Button
							type="primary"
							size="large"
							onClick={() => this.props.deliver(internId)}
						>
							实习生投递简历
						</Button>
					</div>

				</div>
				<img src={planJoy5OpenImg}/>
			</div>
		);
	}
}

export default NewStart;

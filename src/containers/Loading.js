import React from "react";
import { Spin } from "antd";
import styles from "./Loading.less";
import { services } from "fetch-service-parser";
import { debounce } from "lodash";
import { loadingImg } from "~/assets";
const loadingIcon = <img src={loadingImg} />;

class Loading extends React.Component {
	componentDidMount() {
		// 请求前监听
		services.on("willRequest", (option) => {
			if (option.loading) {
				this.show();
				this.setState({ requestNum: this.state.requestNum + 1 });
			}
		});

		const hideLoading = debounce(this.hide, 50);

		// 请求后监听，不管失败或者成功
		services.on("requested", (option) => {
			if (option.loading) {
				this.setState({ requestNum: this.state.requestNum - 1 });
				hideLoading();
			}
		});
	}

	state = {
		loading: false,
		tip: "loading",
		requestNum: 0,
	};

	show = (tip = "正在加载") => {
		this.setState({ loading: true, tip });
	};

	hide = (tip = "正在加载") => {
		if (this.state.requestNum <= 0) {
			this.setState({ loading: false, tip, requestNum: 0 });
		} else {
			setTimeout(() => {
				this.setState({ loading: false, tip });
			}, 500);
		}
	};

	render() {
		const { loading } = this.state;
		return loading ? (
			<div className={styles.fullLoading}>
				<Spin spinning={loading} size="large" indicator={loadingIcon} />
				{/* <Spin spinning={loading} tip={tip} size="large" indicator={loadingIcon}/> */}
			</div>
		) : null;
	}
}

export default Loading;

import React, { Component, createRef } from "react";
import { toTop } from "~/global";
import { config, menuList, pageMap } from "~/pages/staffVoice/config";
import { ReactSVG } from "react-svg";
import { leftIcon, rightIcon, quotes } from "~/assets";
import styles from "./index.less";
import { Carousel } from "antd";
import { throttle } from "lodash";

class StaffVoice extends Component {
	constructor(props) {
		super(props);
		const dh = document.documentElement.clientHeight;
		const pageSize = dh > 850 ? 5 : 3;
		console.log(999, document.documentElement.clientHeight);
		let queryIndex = props.location.query.index;
		let page = props.location.query.page;
		
		this.carouselRef = createRef();
		const list =
			menuList.length % pageSize === 0
				? menuList
				: Array(pageSize)
						.fill(menuList)
						.flat();
		let tempList = [];
		for (let i = 0; i < list.length; i += pageSize) {
			tempList.push(list.slice(i, i + pageSize));
		}
		this.state = {
			queryIndex,
			config: config[queryIndex],
			list: [...tempList],
			pageMiddle: Math.floor(pageSize / 2),
			pageSize,
			page,
			activeMenuId:
				queryIndex !== undefined
					? menuList[queryIndex].id
					: menuList[Math.floor(pageSize / 2)].id,
		};
	}
	componentDidMount() {
		const { queryIndex,pageSize,page} = this.state;
		if(pageSize == 5){
			for (let i = queryIndex; i >= pageSize; i -= pageSize) {
				this.carouselRef.current.next();
			}
		}else{
			this.carouselRef.current.goTo(page)
		}
	}
	handleNext = throttle(
		() => {
			setTimeout(() => {
				this.carouselRef.current.next();
				toTop();
			}, 0);
		},
		500,
		{ leading: true }
	);
	handlePre = throttle(
		() => {
			setTimeout(() => {
				this.carouselRef.current.prev();
				toTop();
			}, 0);
		},
		500,
		{ leading: true }
	);
	afterChange = (current) => {
		this.setState({ activeMenuId: this.state.list[current][this.state.pageMiddle].id });
		toTop();
	};
	setActiveMenuId = (id) => {
		this.setState({ activeMenuId: id });
	};
	render() {
		let { list, config, activeMenuId } = this.state;
		return (
			<div className={styles.staffWrap}>
				{/* <img className={styles.staffImg} src={config?.bannerImg} /> */}
				<div className={styles.titleWrap}>
					{pageMap[activeMenuId]?.title || ""}
				</div>
				<div className={styles.staffContent}>
					<div className={this.state.pageSize==5?styles.menuWrap:`${styles.menuWrap} ${styles.menuMinWrap}`}>
						<div className={styles.btnPre} onClick={this.handlePre}>
							<ReactSVG src={leftIcon} />
						</div>
						<div className={styles.btnNext} onClick={this.handleNext}>
							<ReactSVG src={rightIcon} />
						</div>
						{
							this.state.pageSize&&<div className={styles.menuCarouselWrap}>
								<Carousel
									autoplay={false}
									dots={false}
									dotPosition="left"
									ref={this.carouselRef}
									afterChange={this.afterChange}
								>
									{list.map((item, index) => {
										return (
											<div className={styles.menuItem} key={index}>
												{item.map((item, subIndex) => {
													return (
														<div className={styles.menuItemContent} key={`${item.id} ${index}  ${subIndex}`}>
															<img
																className={
																	activeMenuId == item.id
																		? styles.activeMenuImg
																		: styles.normalMenuImg
																}
																onClick={() => {
																	this.setActiveMenuId(item.id);
																}}
																src={item.menuIcon}
															/>
														</div>
													);
												})}
											</div>
										);
									})}
								</Carousel>
							</div>
						}
					</div>
					<div className={styles.contentWrap}>
						{pageMap[activeMenuId]?.storyList?.map((item, index) => {
							return index % 2 == 0 ? (
								<div className={styles.storyWrap} key={index}>
									<div className={styles.storyImgWrap}>
										<img className={styles.storyImg} src={item.url} />
									</div>
									<div className={styles.storyMessageWrap}>
										<div className={styles.storyMessageTitleLine}>
											{item.title}
										</div>
										<div className={styles.storyMessageTitle}>{item.title}</div>
										<div className={styles.storyMessageContent}>
											<img className={styles.quotes} src={quotes} />
											<div className={styles.storyMessageTitle}>
												{item.content?.title}
											</div>
											<div className={styles.storyMessageSubTitle}>
												{item.content?.subTitle}
											</div>
											<div className={styles.storyMessageDescribe}>
												{item.content?.desc}
											</div>
										</div>
									</div>
								</div>
							) : (
								<div className={styles.storyDWrap}  key={index}>
									<div className={styles.storyMessageWrap}>
										<div className={styles.storyMessageTitleLine}>
											{item.title}
										</div>
										<div className={styles.storyMessageTitle}>{item.title}</div>
										<div className={styles.storyMessageContent}>
											<img className={styles.quotes} src={quotes} />
											<div className={styles.storyMessageTitle}>
												{item.content?.title}
											</div>
											<div className={styles.storyMessageSubTitle}>
												{item.content?.subTitle}
											</div>
											<div className={styles.storyMessageDescribe}>
												{item.content?.desc}
											</div>
										</div>
									</div>
									<div className={styles.storyImgWrap}>
										<img className={styles.storyImg} src={item.url} />
									</div>
								</div>
							);
						})}
					</div>
				</div>
			</div>
		);
	}
}

export default StaffVoice;

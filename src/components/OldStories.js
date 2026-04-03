import React, { Component, createRef } from "react";
import styles from "./oldStories.less";
// import {old1Img, old4Img, old5Img, rightImg, rightActiveImg, old6Img} from '~/assets'
import { Carousel } from "antd";
import { ReactSVG } from "react-svg";
import {
  leftIcon,
  rightIcon,
  p_b_0,
  p_b_1,
  p_b_2,
  p_b_3,
  p_b_4,
  p_b_5,
  p_b_6,
  p_b_7,
  p_b_8,
  p_b_9,
} from "~/assets";

export default class OldStories extends Component {
  constructor(props) {
    super();
    this.carouselRef = createRef();
    const listT = [
      {
        id: 2,
        url: p_b_2,
      },
      {
        id: 6,
        url: p_b_6,
      },
      {
        id: 0,
        url: p_b_0,
      },
      {
        id: 1,
        url: p_b_1,
      },
      {
        id: 5,
        url: p_b_5,
      },
      {
        id: 7,
        url: p_b_7,
      },
      {
        id: 3,
        url: p_b_3,
      },
      {
        id: 8,
        url: p_b_8,
      },
      {
        id: 4,
        url: p_b_4,
      },
      {
        id: 9,
        url: p_b_9,
      },
    ];
    const list = listT.length % 3 === 0 ? listT : Array(3).fill(listT).flat();

    console.log(119999, list);
    let tempList = [];
    for (let i = 0; i < list.length; i += 3) {
      tempList.push(list.slice(i, i + 3));
    }
    this.state = {
      list: [...tempList],
    };
  }
  staffDetail = (id, index) => {
    this.props.history.push({
      pathname: "/staffVoice",
      query: {
        index: id,
        page: index,
      },
    });
  };
  handleNext = () => {
    this.carouselRef.current.next();
  };
  handlePre = () => {
    this.carouselRef.current.prev();
  };
  render() {
    return (
      <div className={styles.oldStory}>
        <div className={styles.btnPre} onClick={this.handlePre}>
          <ReactSVG src={leftIcon} />
        </div>
        <div className={styles.btnNext} onClick={this.handleNext}>
          <ReactSVG src={rightIcon} />
        </div>
        <Carousel autoplay={false} dots={false} ref={this.carouselRef}>
          {this.state.list.map((item, index) => {
            return (
              <div className={styles.oldStoryItem} key={index}>
                {item.map((item, subIndex) => {
                  const itemIndex = (index * 3 + subIndex) % 10;
                  return (
                    <div
                      className={styles.oldStoryItemContent}
                      key={subIndex}
                      onClick={() => {
                        this.staffDetail(itemIndex, index);
                      }}
                    >
                      <img src={item.url} alt="" />
                    </div>
                  );
                })}
              </div>
            );
          })}
        </Carousel>
      </div>
    );
  }
}

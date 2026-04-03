import { Component } from "react";
import { Select, Tooltip } from "antd";
import styles from "./index.less";
import classNames from "classnames";

export const UNLIMIT = "UNLIMIT";

/**
 * @description 职位意向标签Select组件
 */
class PositionTagSelect extends Component {
  state = {
    open: false,
    maxTagCount: 4
  }

  render() {
    const { options = [], positionStatus = "on", ...selectProps } = this.props;
    // 标签是否全部停用
    const isAllDisabled = options.every((item) => item.disabled);
    return (
      <div
        className={classNames({
          [styles.root]: true,
          [styles.more]: selectProps.value.length > this.state.maxTagCount,
        })}
      >
        <Tooltip
          title={
            positionStatus === "off"
              ? "该职位已下线，如需调整，请先更换职位。"
              : isAllDisabled
                ? "暂无其他可选职位意向标签。"
                : ""
          }
        >
          <Select
            placeholder="请选择职位意向标签"
            mode="multiple"
            maxTagCount={this.state.maxTagCount}
            maxTagTextLength={10}
            maxTagPlaceholder={
              <Tooltip
                title={options
                  .filter((item) => selectProps.value.includes(item.value))
                  .map(
                    (item) => `${item.label}${item.disabled ? "(已停用)" : ""}`,
                  )
                  .join(",")}
              >
                <div>{`共${selectProps.value.length}个`}</div>
              </Tooltip>
            }
            disabled={positionStatus === "off" || isAllDisabled}
            style={{ width: "100%" }}
            onDropdownVisibleChange={(value) => {
              this.setState({
                open: value
              })
            }}
            {...selectProps}
          >
            {[
              { label: "不限", value: UNLIMIT, disabled: false },
              ...options,
            ].map((item) => {
              return (
                <Select.Option
                  key={item.value}
                  value={item.value}
                  disabled={item.disabled}
                >
                  <Tooltip
                    title={
                      positionStatus === "off" ||
                      isAllDisabled ||
                      item.value === UNLIMIT
                        ? ""
                        : this.state.open ? item.tip : `${item.label}: ${item.tip}`
                    }
                  >
                    <div
                      className={styles.tag}
                    >{`${item.label}${item.disabled ? "(已停用)" : ""}`}</div>
                  </Tooltip>
                </Select.Option>
              );
            })}
          </Select>
        </Tooltip>
      </div>
    );
  }

  computedWidth(){
    const selectWrapper = document.querySelector(`.${styles.root} .ant-select-selection__rendered`)
    const ul = selectWrapper?.children?.[1]
    if(selectWrapper && ul && this.state.maxTagCount > 1){
      if(ul.scrollWidth > selectWrapper.offsetWidth ){
        this.setState({
          maxTagCount: this.state.maxTagCount - 1
        })
      }
    }
  }

  componentDidMount(){
    // this.computedWidth()
  }
}

export default PositionTagSelect;

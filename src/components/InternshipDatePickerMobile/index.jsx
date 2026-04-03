import React from "react";
import { Calendar, Toast, Icon, Modal } from "antd-mobile";
import zhCN from "antd-mobile/lib/calendar/locale/zh_CN";
import styles from "./index.less";
import moment from "moment";

class InternshipDatePickerMobile extends React.Component {
  constructor(props) {
    super(props);
    // 解析传入的 startDate 和 endDate
    const { startDate, endDate } = props;
    this.state = {
      startDate: startDate ? (startDate instanceof Date ? startDate : moment(startDate).toDate()) : null,
      endDate: endDate ? (endDate instanceof Date ? endDate : moment(endDate).toDate()) : null,
      calendarKey: 0, // 用于强制重新渲染
      showWarningModal: false, // 控制警告弹窗的显示
    };
  }

  // 校验日期区间是否有效
  validateDateRange = (start, end) => {
    if (!start || !end) return false;
    const diffTime = new Date(end) - new Date(start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0; // 至少1天
  };

  // 日期额外信息（禁用不可选择的日期）
  getDateExtra = (date) => {
    const current = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    current.setHours(0, 0, 0, 0);

    // 过去日期 - 禁用
    if (current < today) {
      return {
        disable: true,
        className: "calendar-past-date",
      };
    }
    return {};
  };

  onSelect = (currentDate) => {
    const { startDate, endDate } = this.state;
    if (!startDate) {
      this.setState({ startDate: currentDate, endDate: null });
    } else if (startDate && !endDate) {
      if (currentDate < startDate) {
        this.setState({ startDate: currentDate, endDate: startDate });
      } else {
        this.setState({ endDate: currentDate });
      }
    } else if (startDate && endDate) {
      this.setState({ startDate: currentDate, endDate: null });
    }
  };

  // 确定按钮
  onConfirm = (startDate, endDate) => {
    // 校验：不满足则弹出提示，不提交
    if (!this.validateDateRange(startDate, endDate)) {
      Toast.info("请选择有效的起止时间", 2);
      return;
    }

    // 校验通过，提交
    this.setState({ startDate, endDate });
    if (this.props.onSubmit) {
      // 格式化日期为 yyyy-MM-dd
      const formatDate = (date) => {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
      };

      this.props.onSubmit({
        startDate: formatDate(startDate),
        endDate: formatDate(endDate),
      });
    }
  };

  // 取消/关闭
  onCancel = () => {
    this.setState({ startDate: null, endDate: null });
    if (this.props.onClose) this.props.onClose();
  };

  // 清除选择的日期
  onClear = () => {
    this.setState((prevState) => ({
      startDate: null,
      endDate: null,
      calendarKey: prevState.calendarKey + 1, // 增加key值强制重新渲染
    }));
  };

  // 自定义日历头部
  renderCalendarHeader = () => {
    const { startDate, endDate } = this.state;
    const hasSelectedDates = startDate && endDate;

    return (
      <div className={styles.customCalendarHeader}>
        {/* 左侧关闭图标 */}
        <div className={styles.headerLeft} onClick={this.onCancel}>
          <Icon type="cross" size="md" />
        </div>

        {/* 中间标题 */}
        <div className={styles.headerCenter}>
          修改可实习起止时间
        </div>

        {/* 右侧清除按钮 */}
        {hasSelectedDates ? (
          <div className={styles.headerRight} onClick={this.onClear}>
            清除
          </div>
        ) : <div style={{ width: '0.32rem' }}></div>}
      </div>
    );
  };

  // 当props更新时，同步更新state
  componentDidUpdate(prevProps) {
    const { startDate, endDate } = this.props;
    
    if (
      startDate !== prevProps.startDate ||
      endDate !== prevProps.endDate
    ) {
      if (startDate && endDate) {
        this.setState({
          startDate: startDate instanceof Date ? startDate : moment(startDate).toDate(),
          endDate: endDate instanceof Date ? endDate : moment(endDate).toDate(),
        });
      } else {
        this.setState({
          startDate: null,
          endDate: null,
        });
      }
    }
  }

  // 检查今天到毕业时间是否足够240天
  checkGraduationTime = () => {
    const { graduationDate } = this.props;
    if (!graduationDate) return true; // 如果没有毕业时间，默认允许
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const graduation = moment(graduationDate).toDate();
    graduation.setHours(0, 0, 0, 0);
    
    const diffTime = graduation.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays >= 60; // 至少240天（约8个月）
  };

  // 显示提示信息
  showWarningMessage = () => {
    this.setState({ showWarningModal: true });
  };

  // 关闭警告弹窗
  closeWarningModal = () => {
    this.setState({ showWarningModal: false });
    if (this.props.onClose) this.props.onClose();
  };

  render() {
    const { visible, graduationDate } = this.props;
    const { startDate, endDate, showWarningModal } = this.state;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // 检查今天到毕业时间是否足够240天
    const isEnoughTime = this.checkGraduationTime();
    
    // 构建value属性，确保组件能够响应props的变化
    // 如果startDate是过去时间，则不显示日期范围
    let calendarValue = false;
    if (startDate && endDate) {
      // 检查startDate是否是过去时间
      if (startDate >= today) {
        calendarValue = [startDate, endDate];
      }
    }
    
    return (
      <div>
        {/* 警告弹窗 */}
        <Modal
          visible={showWarningModal}
          transparent
          maskClosable={false}
          title="温馨提示"
          footer={[
            {
              text: '我知道了',
              onPress: this.closeWarningModal,
            }
          ]}
        >
          为更好的保障您的实习体验与成长，我们期待您能有两个月及以上的时间参与学习，根据您的简历查询到当前距离您毕业时间不足60天，暂无可选则的实习时间。
        </Modal>
        
        {/* 日历组件 */}
        <div className={styles.customCalendar}>
          <Calendar
            key={this.state.calendarKey} // 使用key强制重新渲染
            showShortcut={true}
            locale={zhCN}
            type="range"
            pickTime={false}
            visible={visible && isEnoughTime}
            onCancel={this.onCancel}
            onConfirm={this.onConfirm}
            onSelect={this.onSelect}
            getDateExtra={this.getDateExtra}
            defaultValue={calendarValue}
            minDate={today}
            maxDate={graduationDate ? moment(graduationDate).toDate() : undefined}
            renderHeader={this.renderCalendarHeader}
            renderShortcut={() => (
              <div
                style={{
                  padding: "0.12rem",
                  fontSize: "0.12rem",
                  color: "#666",
                  display: "flex",
                  justifyContent: "space-around",
                }}
              >
                <div style={{ marginTop: "0.06rem" }}>
                  <div>不可选择已过去的日期</div>
                  <div>不可选择晚于最高学历毕业时间的日期</div>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <button
                    disabled={!startDate || !endDate}
                    type="button"
                    onClick={() => this.onConfirm(startDate, endDate)}
                    style={{
                      backgroundColor:
                        !startDate || !endDate ? "#ccc" : "#d7372c",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      padding: "8px 16px",
                      cursor: !startDate || !endDate ? "not-allowed" : "pointer",
                    }}
                  >
                    确认选择
                  </button>
                </div>
              </div>
            )}
          />
        </div>
      </div>
    );
  }

  // 组件挂载后检查是否需要显示警告
  componentDidMount() {
    const { visible } = this.props;
    if (visible) {
      const isEnoughTime = this.checkGraduationTime();
      if (!isEnoughTime) {
        this.showWarningMessage();
      }
    }
  }

  // 组件更新时检查是否需要显示警告
  componentDidUpdate(prevProps) {
    const { visible } = this.props;
    if (visible && !prevProps.visible) {
      const isEnoughTime = this.checkGraduationTime();
      if (!isEnoughTime) {
        this.showWarningMessage();
      }
    }
  }
}

export default InternshipDatePickerMobile;

import { Component } from "react";
import { Tooltip, message, DatePicker, Modal } from "antd";
import moment from 'moment';
import { isDateDiffLessThanDays } from "~/utils";

const { RangePicker } = DatePicker;

class InternshipDatePicker extends Component {
  constructor(props) {
    super(props);
    this.state = {
      dateRange: [],
      dateRangeStr: [],
      open: false, // 控制RangePicker面板的打开状态
    };
  }

  render() {
    const {
      info,
      onChange,
      onDateRange,
      value,
      restrictInternshipDatePickerVisible,
    } = this.props;
    const highestGraduationTime = info?.highestGraduationTime;

    return (
      <RangePicker
        value={value || this.state.dateRange}
        style={{ width: "100%" }}
        disabledDate={(current) => {
          // 禁用今天之前的日期
          const pastDateDisabled =
            current && current < new Date(new Date().setHours(0, 0, 0, 0));

          const graduationDate = moment(highestGraduationTime, 'YYYY-MM-DD').startOf('day');
          const currentDate = moment(current).startOf('day');
          const afterGraduationDisabled =
            current && highestGraduationTime && currentDate > graduationDate;

          return pastDateDisabled || afterGraduationDisabled;
        }}
        dateRender={(current, today) => {
          // 今天之前的日期
          const pastDateDisabled =
            current && current < new Date(new Date().setHours(0, 0, 0, 0));

          const graduationDate = moment(highestGraduationTime, 'YYYY-MM-DD').startOf('day');
          const currentDate = moment(current).startOf('day');

          const afterGraduationDisabled =
            current && highestGraduationTime && currentDate > graduationDate;

          const dateContent = (
            <div className="ant-calendar-date">{current.date()}</div>
          );

          // 如果是被禁用的日期，添加相应的Tooltip提示
          if (pastDateDisabled) {
            return (
              <Tooltip title="不可选择已过去的日期">{dateContent}</Tooltip>
            );
          }
          if (afterGraduationDisabled) {
            return (
              <Tooltip title="不可选择晚于最高学历毕业时间的日期">
                {dateContent}
              </Tooltip>
            );
          }
          return dateContent;
        }}
        open={this.state.open}
        onOpenChange={(open) => {
          if (!highestGraduationTime || restrictInternshipDatePickerVisible) {
            Modal.error({
              title:
                "为更好地保障您的实习体验与成长，我们期待您能有2个月及以上的时间参与实习，根据您的简历查询到当前距离您的毕业时间不足 60 天，暂无可选择的实习时间。",
              okText: "我知道了",
            });
            return;
          }
          // 控制面板的打开状态
          this.setState({ open });
        }}
        onChange={(date, dateString) => {
          // 如果选择了两个日期（开始和结束）
          if (date && date.length === 2 && date[0] && date[1]) {
            const startDate = date[0];
            const endDate = date[1];
            // 结束日期-开始日期小于60天
            if (isDateDiffLessThanDays(startDate, endDate)) {
              message.error(
                "为更好地保障您的实习体验与成长，我们期待您能有2个月及以上的时间参与实习",
              );
              // 强制重新打开面板
              // setTimeout(() => {
                this.setState({
                  open: true,
                });
              // }, 0);
              return;
            }
          }

          // 如果符合条件，更新状态
          this.setState({
            dateRange: date,
            dateRangeStr: dateString,
            open: false, // 关闭面板
          });
          onChange && onChange(date);
          onDateRange &&
            onDateRange({
              dateRange: date,
              dateRangeStr: dateString,
            });
        }}
      />
    );
  }
}

export default InternshipDatePicker;

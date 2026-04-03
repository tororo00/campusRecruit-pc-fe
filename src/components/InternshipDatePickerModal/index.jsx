import { Component } from "react";
import styles from "./index.less";
import { updateInternshipDuration } from "~/apis";
import { Modal, Button, Tooltip, Icon, message } from "antd";
import { isTodayOrAfter, isDateDiffLessThanDays } from "~/utils";
import moment from "moment";
import InternshipDatePicker from "~/components/InternshipDatePicker";

class InternshipDatePickerModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      dateRange: [],
      dateRangeStr: [],
    };
  }

  componentDidMount() {
    const { info } = this.props;
    const _internshipStartDate = info.internshipStartDate;
    const _internshipEndDate = info.internshipEndDate;
    let internshipDate = [];
    let internshipDateStr = [];
    if (_internshipStartDate && _internshipEndDate && moment(_internshipStartDate).isValid() && moment(_internshipEndDate).isValid()) {
      internshipDate = [
        moment(_internshipStartDate),
        moment(_internshipEndDate),
      ];
      internshipDateStr = [
        moment(_internshipStartDate).format("YYYY-MM-DD"),
        moment(_internshipEndDate).format("YYYY-MM-DD"),
      ];
    }
    this.setState({
      dateRange: internshipDate,
      dateRangeStr: internshipDateStr,
    });
  }

  render() {
    const { visible, info, onClose, onOk } = this.props;
    return (
      <Modal
        className={styles.internshipDatePickerModal}
        title={
          <div>
            <span style={{ marginRight: "5px" }}>修改可实习起止时间</span>
            <Tooltip title="可实习起止时间是面试官的重要参考之一，请记得及时更新哦">
              <Icon type="question-circle" />
            </Tooltip>
          </div>
        }
        centered
        destroyOnClose
        visible={visible}
        onCancel={() => {
          this.setState({
            dateRange: [],
            dateRangeStr: [],
          });
          onClose();
        }}
        footer={[
          <Button
            onClick={() => {
              this.setState({
                dateRange: [],
                dateRangeStr: [],
              });
              onClose();
            }}
          >
            取消
          </Button>,
          <Button
            type="primary"
            onClick={() => {
              const _dateRange = this.state.dateRange;
              const _dateRangeStr = this.state.dateRangeStr;
              if (_dateRange.length === 2) {
                // 1、已过去的时间
                if (!isTodayOrAfter(_dateRangeStr[0])) {
                  message.error("可实习起止时间不能为过去日期，请重新选择。");
                  return;
                }
                // const graduationDate = moment(this.props.info.highestGraduationTime, 'YYYY-MM-DD').startOf('day');
                const graduationDate = this.props.info.highestGraduationTime;
                const endDate = moment(_dateRange[1]).startOf("day");
                // 2、结束时间大于最高学历毕业时间（最高学历时间 - 结束时间 < 0）
                // if (endDate > graduationDate) {
                if (isDateDiffLessThanDays(endDate, graduationDate, 0)) {
                  message.error(
                    "可实习起止时间不能晚于你的最高学历毕业时间，请重新选择。",
                  );
                  return;
                }
                // 3、区间不满足60天
                if (isDateDiffLessThanDays(_dateRange[0], _dateRange[1])) {
                  message.error(
                    "为更好地保障您的实习体验与成长，我们期待您能有2个月及以上的时间参与实习，请重新选择。",
                  );
                  return;
                }
                // 4、毕业时间-开始时间不满足60天
                if (!graduationDate || isDateDiffLessThanDays(_dateRange[0], graduationDate)) {
                  message.error(
                    "为更好地保障您的实习体验与成长，我们期待您能有2个月及以上的时间参与实习，根据您的简历查询到当前距离您的毕业时间不足 60 天，暂无可选择的实习时间。",
                  );
                  return;
                }

                const startDateStr = _dateRangeStr[0];
                const endDateStr = _dateRangeStr[1];
                const params = {
                  deliveryId: info.id,
                  startDate: startDateStr,
                  endDate: endDateStr,
                };
                updateInternshipDuration(params).then((res) => {
                  if (res?.success) {
                    message.success(res.message);
                    this.setState({
                      dateRange: [],
                      dateRangeStr: [],
                    });
                    onOk();
                  } else {
                    message.error(res.message);
                  }
                });
              } else {
                message.error("请填写可实习起止时间");
              }
            }}
          >
            确定
          </Button>,
        ]}
      >
        <InternshipDatePicker
          value={this.state.dateRange}
          info={info}
          onDateRange={(params) => {
            this.setState(params);
          }}
        />
      </Modal>
    );
  }
}

export default InternshipDatePickerModal;

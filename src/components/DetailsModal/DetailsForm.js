import React, { Component } from "react";
import styles from "./index.less";
import {
  Form,
  Input,
  Select,
  DatePicker,
  Button,
  Row,
  Col,
  Switch,
  Tooltip
} from "antd";
import classNames from "classnames";
import { isNil, uniqBy } from "lodash";
import InternshipDatePicker from "~/components/InternshipDatePicker";

const FormItem = Form.Item;
const { Option } = Select;

class DynamisForm extends Component {
  constructor(props) {
    super(props);
    this.state = {
      switchChecked: false,
      selectedCityOptions: [{ label: "不限", value: "不限" }], //城市
      positionValue: "", //选择的岗位
      businessOption: [{ label: "不限", value: "不限" }], //意向业务方向默认下拉框内容
      secondJob: [], //调剂
      open: false
    };
  }

  handleSwitchChange = (checked, options) => {
    const { positionValue } = this.state;
    const optionsList = options?.filter((item) => item.value !== positionValue);
    this.setState({
      switchChecked: checked,
      secondJob: optionsList,
    });
    setTimeout(() => {
      this.props.form.setFieldsValue({
        isSwitch: checked
      });
    }, 0);
  };

  // 城市选择最多三个
  handSelectChange = (value, options, valueChanged = true) => {
    const { positionValue } = this.state;
    const finInd = value.includes("不限");
    if (finInd) {
      const updatedArr = options.map((item) => {
        if (item.value !== "不限") {
          return { ...item, disabled: true };
        }
        return item;
      });
      this.setState({
        selectedCityOptions: updatedArr,
      });
      setTimeout(() => {
        this.props.form.setFieldsValue({
          hopeCityCode: value.includes("不限") && ["不限"],
        });
      }, 0);
    } else {
      if (value.length === 3) {
        const updatedArr = options.map((item) => {
          if (!value.includes(item.value)) {
            return { ...item, disabled: true };
          }
          return item;
        });
        this.setState({ selectedCityOptions: updatedArr });
      } else {
        const updatedArr = options.map((item) => {
          return { ...item, disabled: false };
        });
        this.setState({ selectedCityOptions: updatedArr });
      }
    }

    if (valueChanged) {
      this.props.form.resetFields(["intentionalBusiness"]);
    }
    const businessOptions =
      this.props?.formItems?.find((item) => item.name === "intentionalBusiness")
        ?.options ?? [];
    const businessList = businessOptions.filter(
      (item) =>
        item.reqId === positionValue &&
        (finInd ? true : value?.includes(item.cityCode))
    );
    this.setState({
      businessOption:
        businessList?.length > 0
          ? [{ label: "不限", value: "不限" }, ...businessList]
          : [{ label: "不限", value: "不限" }],
    });
  };

  //  获取岗位的值
  reqHandSeletChange = (value, name, isSwitch, secondJob) => {
    if (name === "firstReqId") {
      this.props.form.resetFields([
        "hopeCityCode",
        "intentionalBusiness",
        "internshipDate",
        "workWeeklyDays",
        "firstChoiceTagCodeList"
      ]);
      let cityOptions = [];
      this.props?.formItems?.forEach((item) => {
        if (item.name === "hopeCityCode") {
          cityOptions = item?.options;
        }
      });

      const cityList = cityOptions?.filter((item) => item.reqId === value);

      this.setState({
        positionValue: value,
        switchChecked: isSwitch,
        selectedCityOptions:
          cityList?.length > 0
            ? [{ label: "不限", value: "不限" }, ...cityList]
            : [{ label: "不限", value: "不限" }],
      });
      if(secondJob){
        this.setState({
          secondJob
        })
      }
    }
    // this.props.form.setFieldsValue({ [name]: value });
  };

  // 选择意向方向不限逻辑
  businessHandSelectChange = (value, options) => {
    const finInd = value.includes("不限");
    if (finInd) {
      const updatedArr = options.map((item) => {
        if (item.value !== "不限") {
          return { ...item, disabled: true };
        }
        return item;
      });
      this.setState({
        businessOption: updatedArr,
      });
      setTimeout(() => {
        this.props.form.setFieldsValue({
          intentionalBusiness: value.includes("不限") && ["不限"],
        });
      }, 0);
      return;
    } else {
      options.forEach((item) => {
        item.disabled = false;
      });
      this.setState({
        businessOption: options,
      });
    }
  };

  updateOptions = () => {
    // 职位
    const positionValue = this.props.form.getFieldValue("firstReqId");

    // 城市
    const cityValue = this.props.form.getFieldValue("hopeCityCode");
    let cityOptions =
      this.props?.formItems?.find((item) => item.name === "hopeCityCode")
        ?.options ?? [];

    // 如果选中职位，则根据职位筛选城市
    if (!isNil(positionValue)) {
      cityOptions = cityOptions?.filter((item) => item.reqId === positionValue);
    }
    cityOptions.unshift({ label: "不限", value: "不限" });

    // 如果城市的值为空，则默认显示所有城市, 否则根据cityValue对选项进行处理
    if (isNil(cityValue)) {
      this.setState({
        selectedCityOptions: cityOptions,
      });
    } else {
      this.handSelectChange(cityValue, cityOptions, false);
    }

    // 意向方向
    const businessValue = this.props.form.getFieldValue("intentionalBusiness");
    let businessOptions =
      this.props?.formItems?.find((item) => item.name === "intentionalBusiness")
        ?.options ?? [];

    if (!isNil(positionValue) && !isNil(cityValue)) {
      businessOptions = businessOptions.filter(
        (item) =>
          item.reqId === positionValue &&
          (cityValue.includes("不限")
            ? true
            : cityValue?.includes(item.cityCode))
      );
    }
    businessOptions.unshift({ label: "不限", value: "不限" });

    // 如果意向方向的值为空，则默认显示所有意向方向, 否则根据businessValue对选项进行处理
    if (isNil(businessValue)) {
      this.setState({
        businessOption: businessOptions,
      });
    } else {
      this.businessHandSelectChange(businessValue, businessOptions);
    }
  };

  componentDidMount() {
    this.updateOptions();
  }

  componentDidUpdate(prevProps, prevState) {
    if (
      this.props.isExpanded !== prevProps.isExpanded &&
      this.props.isExpanded
    ) {
      this.updateOptions();
    }
  }

  renderFormItem = (item) => {
    const { form } = this.props;
    const { positionValue } = this.state;
    const componentProps = {
      placeholder: item.placeholder,
      style: item.style,
      mode: item?.mode,
    };
    const {
      selectedCityOptions,
      secondJob,
      switchChecked,
      businessOption,
    } = this.state;

    const businessSelectDisabled =
      !positionValue || !form.getFieldValue("hopeCityCode")?.length;
    switch (item.type) {
      case "input":
        return <Input {...componentProps} />;
      case "select":
        return (
          <Select
            {...componentProps}
            getPopupContainer={(target) => {
              return target?.parentElement?.parentElement || document.body;
            }}
            onChange={async (value) => {
              const { isSwitch = false, secondPositionList = [] } = await (item.handSelectChange ? item.handSelectChange(value) : Promise.resolve({}))
              this.reqHandSeletChange(value, item?.name, isSwitch, secondPositionList);
            }}
          >
            {item?.options?.map((opt) => (
              <Option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </Option>
            ))}
          </Select>
        );
      case "positionTagSelect": {
        return (
          <Select
              {...componentProps}
              maxTagCount={item.maxTagCount}
              maxTagTextLength={item.maxTagTextLength}
              maxTagPlaceholder={item.maxTagPlaceholder}
              getPopupContainer={(target) => {
                return target?.parentElement?.parentElement || document.body;
              }}
              onChange={(value) => {
                item.handSelectChange && item.handSelectChange(value)
              }}
              onDropdownVisibleChange={(value) => {
                this.setState({
                  open: value
                })
              }}
            >
              {item?.options?.map((opt) => (
                <Option
                  key={opt.value} 
                  value={opt.value} 
                  disabled={opt.disabled}
                >
                  <Tooltip title={this.state.open ? opt.tip : `${opt.label}: ${opt.tip}`}>
                    <div className={styles.tag}>{opt.label}</div>
                  </Tooltip>
                </Option>
              ))}
            </Select>
        )
      }
      case "maxCountSelect":
        return (
          <Select
            {...componentProps}
            disabled={!positionValue}
            placeholder={
              !positionValue ? "请先选择职位" : componentProps.placeholder
            }
            getPopupContainer={(target) => {
              return target?.parentElement?.parentElement || document.body;
            }}
            onChange={(value) => {
              this.handSelectChange(value, selectedCityOptions);
            }}
          >
            {uniqBy(selectedCityOptions, "value")?.map((opt, index) => (
              <Option
                key={opt.value}
                value={opt.value}
                disabled={opt?.disabled}
              >
                {opt.label}
              </Option>
            ))}
          </Select>
        );
      case "businessSelect":
        return (
          <Select
            {...componentProps}
            disabled={businessSelectDisabled}
            placeholder={
              businessSelectDisabled
                ? "请先选择工作地点"
                : componentProps.placeholder
            }
            getPopupContainer={(target) => {
              return target?.parentElement?.parentElement || document.body;
            }}
            onChange={(value) => {
              this.businessHandSelectChange(value, businessOption);
            }}
          >
            {uniqBy(businessOption, "value")?.map((opt) => (
              <Option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </Option>
            ))}
          </Select>
        );
      case "datepicker":
        return <DatePicker {...componentProps} />;
      case "switch":
        return (
          <div style={{ display: "flex", width: "100%" }}>
            <Switch
              {...componentProps}
              checked={switchChecked}
              onChange={(val) => {
                item.handleSwitchChange && item.handleSwitchChange(val)
                this.handleSwitchChange(val, item?.options);
              }}
            />
            {this.state?.switchChecked && (
              <FormItem
                className={styles.secondReqId}
                style={{ display: "inline-block" }}
              >
                {this.props.form.getFieldDecorator("secondReqId", {
                  rules: [{ required: true, message: "请选择调剂职位" }],
                })(
                  <Select
                    style={{ width: "100%", marginLeft: 12 }}
                    allowClear
                    placeholder="请选择调剂职位"
                    getPopupContainer={(target) => {
                      return (
                        target?.parentElement?.parentElement || document.body
                      );
                    }}
                    onChange={(value) => {
                      item.handleSelectChange && item.handleSelectChange(value)
                      this.props.form.setFieldsValue({ secondChoiceTagCodeList: [] });
                    }}
                  >
                    {secondJob?.map((opt) => (
                      <Option
                        key={opt.value}
                        value={opt.value}
                        disabled={opt.disabled}
                      >
                        {opt.label}
                      </Option>
                    ))}
                  </Select>
                )}
              </FormItem>
            )}
          </div>
        );
      case "internshipDate":
        return (
          <InternshipDatePicker
            restrictInternshipDatePickerVisible={item.params.restrictInternshipDatePickerVisible}
            info={{
              highestGraduationTime: item.params.highestGraduationTime,
            }}
            // onChange={(date) => {
            //   this.props.onChange(date);
            // }}
          />
        );
      default:
        return <Input {...componentProps} />;
    }
  };

  render() {
    const { formItems, form, onSubmit } = this.props;
    const { getFieldDecorator } = form;
    return (
      <Form onSubmit={onSubmit}>
        {/* <Row gutter={16}> */}
        <div className={styles.formList}>
          {formItems.map(
            (item) =>
              item && (
                <div className={classNames({
                  [styles.formItem]: true,
                  [styles.positionTagSelect]: item.type === "positionTagSelect",
                  [styles.more]: item.length > item.maxTagCount
                })}>
                  <FormItem key={item.name} label={item.label}>
                    {getFieldDecorator(item.name, {
                      initialValue: item.initialValue,
                      rules: item.rules,
                      value: item.value,
                    })(this.renderFormItem(item))}
                  </FormItem>
                </div>
              )
          )}
        </div>

        {/* </Row> */}
      </Form>
    );
  }
}

export default Form.create({
  onFieldsChange(props, changedFields) {
    props.onChange(changedFields);
  },
})(DynamisForm);

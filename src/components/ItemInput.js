import React from 'react'
import styles from './itemField.less'
import { Form, Input, Tooltip, Icon } from 'antd'
import {connect} from 'dva'

const mapProps = ({g: {saveAction}}) => {
  return {
    saveAction
  }
}

@connect(mapProps, null)
class ItemInput extends React.Component {
  state = {
    value: null,
    showTooltip: false
  }

  componentDidMount() {
    const {
      field: {
        title, placeholder, maxLength, addGap, field, rules, inForm
      },
      intial, onChange
    } = this.props
    this.setState({value: intial})
  }

  onChange = (e) => {
    let value = e.target.value
    this.props.onChange(value)
    this.setState({value: value})
  }
  render () {
    const { getFieldDecorator } = this.props;
    const {
      field: {
        title, placeholder, maxLength, addGap, field, rules, inForm, tip, regTip, tipMsg, suffix, extraIcon, clickTip, disabled, autoComplete
      },
      intial, onChange
    } = this.props
    let obj = {
      rules: rules,
    }
    intial && (obj.initialValue = intial)
    return <>
      <div className={[styles.fieldItem, addGap ? styles.addGap : ''].join(' ')}>
        <div className={styles.filedName}>
          {title}:
          {tip || tipMsg ? (
            <Tooltip
              overlayClassName={styles.tooltip}
              placement="top"
              title={
                tipMsg || (
                  <>
                    <p>填写规范：</p>

                    <p>
                      1、若当前已拿到毕业证书，以毕业证书上的专业名称为准。
                    </p>

                    <p>
                      2、若当前无毕业证书，以成绩单、学信网《学籍在线验证报告》上的专业名称为准。
                    </p>
                  </>
                )
              }
            >
              <Icon
                style={{ marginLeft: "6px", color: "#888" }}
                type="info-circle"
                theme="filled"
              />
            </Tooltip>
          ) : null}
        </div>
        <div className={[styles.filedValue]}>
          {rules && inForm ? (
            <div className={styles.inputWrap}>
              <Tooltip overlayClassName={styles.tooltip} visible={this.state.showTooltip && clickTip} title={clickTip}>
                <Form.Item>
                  {getFieldDecorator(field, obj)(
                    <Input
                      disabled={disabled}
                      onChange={this.onChange}
                      maxLength={maxLength || null}
                      suffix={suffix}
                      placeholder={placeholder || "请输入"}
                      autoComplete={autoComplete || 'off'}
                      onFocus={() => this.setState({showTooltip: true})}
                      onBlur={(e) => {
                        this.setState({showTooltip: false});
                        // 将失去焦点事件传递给父组件
                        if (this.props.onBlur) {
                          this.props.onBlur(e,field);
                        }
                      }}
                    />
                  )}
                </Form.Item>
              </Tooltip>
              {!!extraIcon && <div className={styles.extraIcon}>{extraIcon}</div>}
            </div>
          ) : (
            <>
              <Input
                disabled={disabled}
                value={this.state.value}
                onChange={this.onChange}
                maxLength={maxLength || null}
                placeholder={placeholder || "请输入"}
                autoComplete={autoComplete || 'off'}
              />
              {rules ? (
                <p
                  className={[
                    styles.errorTip,
                    !this.state.value && this.props.saveAction
                      ? "errorTip"
                      : "",
                  ].join(" ")}
                >
                  {rules[0].message}
                </p>
              ) : null}
            </>
          )}
        </div>
        {regTip ? <p className={[styles.tipHolder, styles.regTips].join(' ')}>{regTip}</p>: null}
        {addGap ? <p className={[styles.tipHolder, styles.tip].join(' ')}>占位</p> : null}
      </div>
    </>
  }
}

export default ItemInput

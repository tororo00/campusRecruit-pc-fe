import React from 'react'
import styles from './itemField.less'
import { DatePicker, Form, Tooltip, Icon } from 'antd'
import moment from 'moment'
import {connect} from 'dva'

const mapProps = ({g: {saveAction}}) => {
  return {
    saveAction
  }
}
@connect(mapProps, null)
class ItemDate extends React.Component {
  state = {
    value: null
  }
  componentDidMount() {
    const { field: { title, rules, field, inForm }, intial, onChange, getFieldDecorator } = this.props
    intial && this.setState({value: moment(intial)})
  }

  onChange = (value) => {
    this.props.onChange(value)
    this.setState({value: value})
  }

  disabledDate = (current) => {
    const { field: { disabledDate } } = this.props
    if(disabledDate) {
      return current && current > moment().endOf('day');
    } 
    return null;
  }

  render () {
    const { field: { title, rules, tip, field, inForm, tool }, intial, onChange, getFieldDecorator } = this.props
    let obj = {
      rules: rules,
    }
    intial && (obj.initialValue = moment(intial))
    return <>
      <div className={styles.fieldItem}>
        <div className={styles.filedName}>
          {title}:
          {tool ? <Tooltip placement="top" title={<>
              <p>毕业时间影响届别判断，请填写准确</p>
          </>}>
              <Icon style={{ marginLeft: '6px', color: '#888' }} type="info-circle" theme="filled" />
          </Tooltip> : null}  
        </div>
        <div className={styles.filedValue}>
        {(rules && inForm) ? 
          <Form.Item>
            {getFieldDecorator(field, obj)( <DatePicker
            style={{ width: '100%' }}
            onChange={onChange}
          />)}
          </Form.Item>
          :
          <>
            <DatePicker
              value={this.state.value}
              disabledDate={this.disabledDate}
              style={{ width: '100%' }}
              onChange={this.onChange}
            />
            {rules ? 
            <p className={[styles.errorTip, !this.state.value && this.props.saveAction ? 'errorTip' : ''].join(' ')}>{rules[0].message}</p>: null}
          </>
        }
        </div>
        <p className={styles.tip}>{tip}</p>
      </div>
    </>
  }
}

export default ItemDate

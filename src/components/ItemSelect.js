import React from 'react'
import styles from './itemField.less'
import {Select, Form, Icon, Tooltip} from 'antd'
import { connect } from 'dva'
const mapProps = ({g: {resumeDicts,resumeDictsName, saveAction}}) => {
  return {
    resumeDicts,
    resumeDictsName,
    saveAction
  }
}
const mapActions=null
@connect(mapProps, mapActions)
class ItemSelect extends React.Component {
  state = {
    value: null
  }
  SelectRef = React.createRef()

  componentDidMount() {
    const {
      field: {
        title, field, dictName, fieldSelectName, rules, inForm,changeFunction,tipMsg
      },
      intial,
      onChange,
      getFieldDecorator,
      resumeDicts
    } = this.props
    this.setState({value: intial})
  }
  handleChange=(value)=>{
    this.setState({value: value})
    const {
      field: {
        field, fieldSelectName, dictName,changeFunction,tipMsg
      },
      resumeDictsName,
      } = this.props
    let params={
      [field]:value
    }
    if(fieldSelectName){params[fieldSelectName] = resumeDictsName[dictName][value]}
    this.props.onChange(params)
    if(changeFunction){
      changeFunction("cityChange");
    }
  }
  render () {
    const {
      field: {
        title, field, dictName, fieldSelectName, rules, inForm,changeFunction,tipMsg, disabled
      },
      intial,
      onChange,
      getFieldDecorator,
      resumeDicts
    } = this.props
    let obj = {
      rules: rules,
    }
    intial && (obj.initialValue = intial)
    return <>
      <div className={styles.fieldItem}>
        <div className={styles.filedName}>{title}:{tipMsg&&(<Tooltip title={tipMsg}><Icon type="info" style={{
          background: "grey",
          color: "white",
          borderRadius: "50%",
          fontSize: "14px",
          marginLeft:"5px"
        }}/></Tooltip>)}</div>
        <div className={styles.filedValue}>
        {(rules && inForm) ?
          <Form.Item>
            {getFieldDecorator(field, obj)(<Select disabled={disabled} onChange={this.handleChange} style={{width:'100%'}}>
          {
            resumeDicts[dictName].map((item)=>{
              return <Option value={item.value} key={item.value}>{item.label}</Option>
            })
          }
          </Select>)}
          </Form.Item>
        :
        <>
          <Select disabled={disabled} onChange={this.handleChange} style={{width:'100%'}} value={this.state.value}>
            {
              resumeDicts[dictName].map((item)=>{
                return <Option value={item.value} key={item.value}>{item.label}</Option>
              })
            }
            </Select>
            {rules
            ? <p className={[styles.errorTip, !this.state.value && this.props.saveAction ? 'errorTip' : ''].join(' ')}>{rules[0].message}</p>: null}
        </>
        }
        </div>
      </div>
    </>
  }
}

export default ItemSelect

import React from 'react'
import styles from './itemField.less'
import { Radio, Form } from 'antd'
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
class ItemRadio extends React.Component {
  state = {
    value: null
  }

  componentDidMount() {
    const { 
      field: { 
        title, field,dictName,fieldSelectName, rules, inForm
      }, 
      intial,
      onChange,
      resumeDicts, 
      getFieldDecorator
     } = this.props
    // this.setState({value: intial})
  }
  componentDidUpdate(){
    if(this.props.intial!==this.state.value){
      this.setState({
        value: this.props.intial
      })
    }
  }
  handleChange=(e)=>{
    let value = e.target.value
    this.setState({value: value})
    const {field:{field, fieldSelectName,dictName},resumeDictsName} = this.props
    let params={
      [field]:value
    }
    if(fieldSelectName){params[fieldSelectName] = resumeDictsName[dictName][value]}
    this.props.onChange(params)
  }
  render () {
    const { 
      field: { 
        title, field,dictName,fieldSelectName, rules, inForm,tip
      }, 
      intial,
      onChange,
      resumeDicts, 
      getFieldDecorator
     } = this.props
    let obj = {
      rules: rules,
      initialValue: intial
    }
    intial && (obj.initialValue = intial)

    return <>
      <div className={styles.fieldItem}>
        <div className={styles.filedName}>{title}:</div>
        <div className={styles.filedValue}>
        {
          (rules && inForm) ? 
          <Form.Item>
            {getFieldDecorator(field, obj)(<Radio.Group onChange={this.handleChange}>
          {
            resumeDicts[dictName].map((item)=>{
              return <Radio value={item.value} key={item.value}>{item.label}</Radio>
            })
          }
          </Radio.Group>)}
          </Form.Item>
          :
          <>
            <Radio.Group onChange={this.handleChange} value={this.state.value}>
            {
              resumeDicts[dictName].map((item)=>{
                return <Radio value={item.value} key={item.value}>{item.label}</Radio>
              })
            }
            </Radio.Group>
            {rules
            ? <p className={[styles.errorTip, !this.state.value && this.props.saveAction ? 'errorTip' : ''].join(' ')}>{rules[0].message}</p>: null}
          </>
        }
        </div>
        <p className={styles.tip}>{tip}</p>
      </div>
    </>
  }
}

export default ItemRadio

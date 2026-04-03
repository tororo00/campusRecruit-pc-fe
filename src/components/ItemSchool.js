import React from 'react'
import styles from './itemField.less'
import { SearchSchool } from '~/apis'
import {Select, Form} from 'antd'
const { Option } = Select;
import {connect} from 'dva'

const mapProps = ({g: {saveAction}}) => {
  return {
    saveAction
  }
}

@connect(mapProps, null)
class ItemSchool extends React.Component {
  state={
    lists:[],
    value: null
  }

  componentDidMount() {
    const { field: { title, placeholder, tip, rules, field }, intial, onChange,getFieldDecorator } = this.props
    this.setState({value: intial})
  }
  handleSearch=(e)=>{
    if (this._timer2) {
      window.clearTimeout(this._timer2)
      this._timer2 = null
    }
    this._timer2=setTimeout(() => {
      if(e){
        SearchSchool(e).then((res=[])=>{
            if(res.some(item=>item.name===e)){
              this.setState({lists:[...res]})
            }else {
              this.setState({lists:[{id:'xxxxxxxx',name:e},...res]})
            }
        })
      }
    }, 500)
  }
  handleChange=(value)=>{
    this.setState({value: value})
    const {field:{field, fieldSelectName,dictName},resumeDictsName} = this.props
    let params={
      [field]:value
    }
    if(fieldSelectName){params[fieldSelectName] = this.state.lists.find(r=>{return r.id===value})?this.state.lists.find(r=>{return  r.id===value}).name:''}

    this.props.onChange(params)
  }

  render () {
    const { field: { title, placeholder, tip, rules, field }, intial, onChange,getFieldDecorator } = this.props
    const {lists} = this.state
    return <>
      <div className={styles.fieldItem}>
        <div className={styles.filedName}>{title}:</div>
        <div className={styles.filedValue}>
          <div className={styles.searchSchool}>
           <Select
              showSearch
              value={this.state.value}
              placeholder={placeholder}
              style={this.props.style}
              defaultActiveFirstOption={false}
              showArrow={false}
              filterOption={false}
              onSearch={this.handleSearch}
              onChange={this.handleChange}
              notFoundContent={null}
              style={{width: '100%'}}
            >
              {
                  lists.map((item)=>{
                  return <Option key={item.id} value={item.id}>
                    <div className={styles.schoolOption}>
                      <span>{item.name}</span>
                      {
                        item.id == 'xxxxxxxx' && <span>未查询到该院校</span>
                      }
                    </div>
                  </Option>
                })
              }
            </Select>
            {rules
            ? <p className={[styles.errorTip, !this.state.value && this.props.saveAction ? 'errorTip' : ''].join(' ')}>{rules[0].message}</p>: null}
          </div>
        </div>
        <p className={styles.tip}>{tip}</p>
      </div>
    </>
  }
}

export default ItemSchool

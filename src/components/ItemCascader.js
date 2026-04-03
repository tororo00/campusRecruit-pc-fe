import React from 'react'
import styles from './itemField.less'
import { Cascader, Form, Icon, Tooltip } from 'antd'
import { connect } from 'dva'
import {GetProfesssionSec} from '~/apis'

const mapProps = ({g: {resumeDicts,resumeDictsName, saveAction}}) => {
  return {
    resumeDicts,
    resumeDictsName,
    saveAction
  }
}
const mapActions=null
@connect(mapProps, mapActions)
class ItemCascader extends React.Component {
  state={
    options:[],
    value: []
  }

  componentDidMount(){
    this.getOptions()
  }

  componentDidUpdate() {
    this.getOptions()
  }

  initDefault = (options) => {
    const { field: { title, placeholder, field, rules },
    intial,secIntial, onChange, getFieldDecorator } = this.props
    let initialValue = []
    intial && initialValue.push(intial)
    secIntial && initialValue.push(secIntial)
    if (initialValue.length === 2) {
      this.setState({value: initialValue})
    }
  }

  getOptions = () => {
    if (this.state.options.length) {
      return
    }
    const { field: { dictName}, intial,resumeDicts, secIntial} = this.props
    if (!resumeDicts[dictName]) {
      return
    }
    let options = JSON.parse(JSON.stringify(resumeDicts[dictName]))
    this.setState({options: options})
    if(intial&&secIntial){
      //请求初始时的第二层
      for(let i=0;i<options.length;i++){
        if(options[i].value===intial){
          GetProfesssionSec(intial).then((res)=>{
            if(res){
              res = JSON.parse(res)
              let children =[]
              for(let i in res){
                children.push({
                  label:res[i],
                  value:i,
                  key: i
                })
              }
              options[i].children = children
              this.setState({
                options: [...options],
              });
              this.initDefault(options)
            }
          })
          break
        }
      }
    }
  }

  onChange = (value, selectedOptions) => {
    let arr = [selectedOptions[0]?.value]
    selectedOptions[1] && arr.push(selectedOptions[1].value)
    this.setState({value: arr})

    this.props.onChange({
      professionType:selectedOptions[0]?.value,
      professionTypeName:selectedOptions[0]?.label,
      profession:selectedOptions[1]? selectedOptions[1].value:'',
      professionName:selectedOptions[1]? selectedOptions[1].label:''})
  };

  loadData = selectedOptions => {
    const targetOption = selectedOptions[selectedOptions.length - 1];
    const index = this.state.options.findIndex(item => item.value == targetOption.value)
    const {options} = this.state
    options[index].loading = true;
    this.setState({...options})

    //请求第二层专业
    GetProfesssionSec(targetOption.value).then((res)=>{
      options[index].loading = false;
      if(res){
        res = JSON.parse(res)
        let children =[]
        for(let i in res){
          children.push({
            label:res[i],
            value:i
          })
        }
        options[index].children = children
        this.setState({
          options: [...options],
        });
      }else{
        options[index].children = []
        this.setState({
          options: [...options],
        });
      }
    }).catch((err)=>{
      options[index].children = []
      this.setState({
        options: [...options],
      });
    })
  };

  render () {
    const { field: { title, placeholder, field, rules, changeOnSelect },
     intial,secIntial, onChange, getFieldDecorator } = this.props
    const {showSearch,lists} = this.state
    let initialValue = []
    intial && initialValue.push(intial)
    secIntial && initialValue.push(secIntial)
    let decorator = {
      rules: rules
    }
    if (initialValue && initialValue.length === 2 && this.state.options.length) {
      decorator.initialValue = initialValue
    }
    return <>
      <div className={styles.fieldItem}>
        <div className={styles.filedName}>
            {title}:
            {/* <Tooltip placement="top" title={<>
                <p>填写规范：</p>

                <p>1、若当前已拿到毕业证书，以毕业证书上的专业名称为准。</p>
                
                <p>2、若当前无毕业证书，以成绩单、或学信网《学籍在线验证报告》上的专业名称为准。</p>
            </>}>
                <Icon style={{ marginLeft: '6px', color: '#888' }} type="info-circle" theme="filled" />
            </Tooltip> */}
        </div>
        <div className={styles.filedValue}>
          <Cascader
            allowClear={false}
            style={{width:'100%'}}
            placeholder='请选择'
            options={this.state.options}
            loadData={this.loadData}
            onChange={this.onChange}
            changeOnSelect={changeOnSelect}
            value={this.state.value}
          />
          {rules
          ? <p className={[!this.state.value.length && this.props.saveAction ? 'errorTip' : '', styles.errorTip].join(' ')}>{rules[0].message}</p>: null}
        </div>
      </div>
    </>
  }
}

export default ItemCascader

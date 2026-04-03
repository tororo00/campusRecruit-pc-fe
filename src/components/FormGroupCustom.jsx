import React from 'react'
import styles from './resumeGroup.less'
import { Button,Modal } from 'antd-mobile'
import FormItemCustom from './FormItemCustom'

let _id = 200000
const alert = Modal.alert;

class FormGroupCustom extends React.Component {
  constructor (props) {
    super(props)

    this.state = {
      value: this.setSelfId(props.defaultValue || [])
    }
  }

  setSelfId = (value) => {
    const newValue = value?.map((item) => {
      if (item.id) {
        return item;
      } else {
        return { ...item, id: `self_${_id++}` };
      }
    }) || [];
    this.triggerChange(newValue);
    return newValue;
  };

  onAddData = (ev) => {
      const {value} = this.state
      value.push({id: `self_${_id++}`,baseId:this.props.baseId, status:'1'})

      this.triggerChange(value)
  }

  onDeleteData = (row, index) => (ev) => {
      const {value} = this.state
      alert('删除', '确认删除该条信息?', [
        { text: '取消', onPress: () => console.log('cancel') },
        {
          text: '确认',
          onPress: () =>{
            let curId= value[index].id
            if((curId && typeof(curId)==='string' && curId.indexOf('self_')===0) || !curId){
                value.splice(index, 1)
                this.triggerChange(value)
            }else if(this.props.deleteApi){
              this.props.deleteApi({id:curId, baseId:this.props.baseId}).then((res)=>{
                if(res){
                  value.splice(index, 1)
                  this.triggerChange(value)
                }
              })
            }
          }
        },
      ])

  }

  onUpdateData = (row, index) => (newValue) => {
      const {value} = this.state
      value[index] = newValue

      this.triggerChange(value)
  }

  triggerChange = v => {
    const {onChange} = this.props
    this.setState({
        value: [...v]
    })
    onChange(v)
  }
  componentDidUpdate(){
    if(JSON.stringify(this.props.defaultValue||[])!==JSON.stringify(this.state.value||[])){
      this.setSelfId(this.props.defaultValue);
    }
  }

  render () {
    const { value } = this.state
    const { items,hideBtn } = this.props
    return <>
      {value && value.length > 0 && value.map((fieldItem, index) => {
        const row = value[index]
        return <FormItemCustom
        key={row.id}
        getFieldDecorator={this.props.getFieldDecorator}
        items={items}
        data={row}
        onChange={this.onUpdateData(row, index)}
        onBlur={this.props.onBlur}
        order={index}
        extra={!hideBtn?<div onClick={this.onDeleteData(row, index)}>删除</div>:null} />
      })}
      {
       !hideBtn?<Button onClick={this.onAddData} className={styles.addBtn}>+ 添加</Button>:null
      }

    </>
  }
}

export default FormGroupCustom

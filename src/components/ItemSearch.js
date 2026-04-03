import React from 'react'
import {closeImg} from '~/assets'
import styles from './itemField.less'
import { Select } from 'antd'
import { InputItem,Modal,List } from 'antd-mobile'
import {SearchSchool} from '~/apis'
const { Option } = Select;
const {Item} = List

class ItemSearch extends React.Component {
  InputSearch = React.createRef()
  InputValue = React.createRef()
  state={
    lists:[],
    showSearch:false,
    selected:{}
  }

  handleShowSearch=()=>{
    this.setState({showSearch:true},()=>{
      //焦点放到搜索框内
      this.InputSearch.current.focus()
    })
  }

  onClose=()=>{
    this.setState({showSearch:false})
  }

  changeSearch=(e)=>{
    if (this._timer2) {
      window.clearTimeout(this._timer2)
      this._timer2 = null
    }
    this._timer2=setTimeout(() => {
      if(e){
        SearchSchool(e).then((res)=>{
          if(res){
            this.setState({lists:res})
          }
        })
      }
    }, 500)
  }

  handleSelect=(item)=>{
    this.setState({selected:item},()=>{
      const {name, id} = item
      //更改值
      this.InputValue.current.state.value=name
      this.handleChange()
      this.setState({showSearch:false})
    })
  }

  handleChange=()=>{
    const {selected} = this.state
    const {name, id} = selected
    const {field:{field, fieldSearchCode}} = this.props
    this.props.onChange({[field]:name, [fieldSearchCode]:id})
  }

  render () {
    const { field: { title, placeholder, field }, intial, onChange } = this.props
    const {showSearch,lists} = this.state
    return <>
      <div className={styles.fieldItem}>
        <div className={styles.filedName}>{title}</div>
        <div className={styles.filedValue}>
        <InputItem
            ref={this.InputValue}
            defaultValue={intial}
            placeholder='请输入并选择'
            onFocus={this.handleShowSearch}
            />
        </div>
      </div>
      <Modal
        popup
        className={styles.modal}
        visible={showSearch}
        onClose={this.onClose}
        animationType="slide-up"
      >
      <div className={styles.modalContent}>
        <div>
          <div className={styles.topModal}>
            <span></span>
            <span onClick={this.onClose}><img src={closeImg} style={{width:'12px'}}/></span>
          </div>
          <div className={styles.bottomSearch}> 
            <InputItem
              placeholder='请输入并选择'
              onChange={this.changeSearch}
              ref={this.InputSearch}
            />
          </div>
        </div>
        <div>
          {
            lists.map((item)=>{
              return <Item onClick={this.handleSelect.bind(this, item)} key={item.id}>{item.name}</Item>
            })
          }
        </div>
      </div>
      </Modal>
    </>
  }
}

export default ItemSearch

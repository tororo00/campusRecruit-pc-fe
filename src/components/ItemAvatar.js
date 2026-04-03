import React from 'react'
import styles from './itemField.less'
import {FetchUploadFile} from '~/apis'
import {Form, Input, message} from 'antd'
class ItemAvatar extends React.Component {
  imagePicker=React.createRef()
  constructor (props) {
    super(props)

    this.state = {
      curImg: props.intial || ''
    }
  }
  handleChangeImg=()=>{
    this.imagePicker.current.click()
  }
  handleSelectImg=(e)=>{
    const {files} = this.imagePicker.current
    let formData = new FormData()
    formData.append('file', files[0])
    const reader = new FileReader();
    reader.readAsDataURL(files[0]);

    FetchUploadFile({file:files[0], fileType:'photo'}).then((res)=>{
      if(res && res.data){
        this.setState({curImg: reader?.result})
        this.props.onChange({priPhotoUrl:res.data,photoUrl:res.data})
      }else{
        message.error(res?.message||'上传有误，请重新上传')
      }
    })
  }
  render () {
    const { field: { title, placeholder, field, rules }, intial, onChange, getFieldDecorator } = this.props
    const {curImg} = this.state
    return <div className={styles.avatarBox}>
      <div className={styles.avatarContainer}>
          {
            curImg ? 
            <img src={curImg || ''} className={styles.avatarImg}/> :
            <div className={styles.noAvatar} onClick={this.handleChangeImg}>+</div>
          }
        <div>
          <div className={styles.uploadBtn} onClick={this.handleChangeImg}>上传头像</div>
          <div className={styles.avaDescr}>请上传10M 以下照片，支持 png，jpg 格式<br/>推荐像素140x196</div>
          <div className={styles.avaHow} onClick={() => {window.open('https://s2.ax1x.com/2019/06/20/VvoFN4.jpg')}}>如何拍摄职业照片？</div>
        </div>
        <input 
          type="file" 
          ref={this.imagePicker} 
          accept="image/*"
          onChange={this.handleSelectImg} 
          style={{display:'none'}}/>
      </div>
      <div className={styles.hideInput}>
      {curImg ? null : <Form.Item>
          {getFieldDecorator(field, {
            rules: [{required: true, message: '请上传'}],
          })(<Input/>)}
        </Form.Item>}
      </div>
    </div>
  }
}

export default ItemAvatar

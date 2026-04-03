import React from 'react'
import styles from './itemField.less'
import { Input } from 'antd'
const { TextArea } = Input
class ItemText extends React.Component {
  render () {
    const { field: { title, placeholder }, intial, onChange } = this.props
    return <>
      <div className={styles.fieldItem} style={{ width: '100%' }}>
        <div className={styles.filedName}>{title}:</div>
        <div className={[styles.filedValue, styles.textArea].join(' ')} style={{ width: '95%' }}>
          <TextArea
            defaultValue={intial}
            onChange={(e) => onChange(e.target.value)}
            style={{ height: '127px' }}
            maxLength={1000}
            placeholder={placeholder || '请输入'} />
        </div>
      </div>
    </>
  }
}

export default ItemText

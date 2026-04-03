import React from 'react'
import styles from './resumeGroup.less'
import ItemInput from './ItemInput'
import ItemSelect from './ItemSelect'
import ItemDate from './ItemDate'
import ItemSearch from './ItemSearch'
import ItemText from './ItemText'
import ItemAvatar from './ItemAvatar'
import ItemRadio from './ItemRadio'
import ItemCascader from './ItemCascader'
import ItemSchool from './ItemSchool'
import ItemCity from './ItemCity'

class FormItemCustom extends React.Component {
  render () {
    const { items, data, form, onChange, extra, order, getFieldDecorator } = this.props

    return <div style={{ position: 'relative', marginTop: `${extra && order > 0 ? '44px' : 0}` }}>
      {
        extra ? <div className={styles.deleteContainer}>{extra}</div> : null
      }
      {
        items.map((fieldItem, index) => {
          const { field, secFieldCode, fieldtype } = fieldItem
          switch (fieldtype) {
            case 'img':
              return <ItemAvatar
                getFieldDecorator={getFieldDecorator}
                field={{ ...fieldItem, field }}
                form={form}
                onChange={nv => {
                  for (let name in nv) {
                    data[name] = nv[name]
                  }
                  onChange(data)
                }}
                intial={data && data[field]} key={field} />
            case 'search':
              return <ItemSearch
                getFieldDecorator={getFieldDecorator}
                field={{ ...fieldItem, field }}
                form={form}
                onChange={nv => {
                  for (let name in nv) {
                    data[name] = nv[name]
                  }
                  onChange(data)
                }}
                intial={data && data[field]} key={field} />
            case 'school':
              return <ItemSchool
                getFieldDecorator={getFieldDecorator}
                field={{ ...fieldItem, field }}
                form={form}
                onChange={nv => {
                  for (let name in nv) {
                    data[name] = nv[name]
                  }
                  onChange(data)
                }}
                intial={data && data["schoolName"]} key={field} />
            case 'cascader':
              return <ItemCascader
                getFieldDecorator={getFieldDecorator}
                field={{ ...fieldItem, field }}
                form={form}
                onChange={nv => {
                  for (let name in nv) {
                    data[name] = nv[name]
                  }
                  onChange(data)
                }}
                intial={data && data[field]} key={field}
                secIntial={data && data[secFieldCode]} />
            case 'date':
              return <ItemDate
                getFieldDecorator={getFieldDecorator}
                field={{ ...fieldItem, field }}
                form={form}
                onChange={nv => {
                  if (data) {
                    data[field] = Date.parse(nv)
                  }
                  onChange(data)
                }}
                intial={data && data[field]} key={field} />
            case 'text':
              return <ItemText
                getFieldDecorator={getFieldDecorator}
                field={{ ...fieldItem, field }}
                form={form}
                onChange={nv => {
                  if (data) {
                    data[field] = nv
                  }
                  onChange(data)
                }}
                intial={data && data[field]} key={field} />
            case 'select':
              return <ItemSelect
                getFieldDecorator={getFieldDecorator}
                field={{ ...fieldItem, field }}
                form={form}
                onChange={nv => {
                  for (let name in nv) {
                    data[name] = nv[name]
                  }
                  onChange(data)
                }}
                intial={data && data[field]} key={field} />
            case 'city':
              return <ItemCity
                  getFieldDecorator={getFieldDecorator}
                  field={{ ...fieldItem, field }}
                  form={form}
                  onChange={nv => {
                    for (let name in nv) {
                      data[name] = nv[name]
                    }
                    onChange(data)
                  }}
                  intial={data && data[field]} timeZone={data && data['timeZone']} key={field} />
            case 'radio':
              return <ItemRadio
                getFieldDecorator={getFieldDecorator}
                field={{ ...fieldItem, field }}
                form={form}
                onChange={nv => {
                  for (let name in nv) {
                    data[name] = nv[name]
                  }
                  onChange(data)
                }}
                intial={data && data[field]} key={field} />
            default:
              return <ItemInput
                getFieldDecorator={getFieldDecorator}
                field={{ ...fieldItem, field }}
                form={form}
                onChange={nv => {
                  if (data) {
                    data[field] = nv
                  }
                  onChange(data)
                }}
                onBlur={this.props.onBlur}
                intial={data && data[field]} key={field} />
          }
        })
      }
    </div>
  }
}

export default FormItemCustom

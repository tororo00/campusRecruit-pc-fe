import React from 'react'
import styles from './itemField.less'
import { Upload, Button, Icon  } from 'antd'
import { connect } from 'dva'
const mapProps = ({g: {resumeDicts,resumeDictsName}}) => {
  return {
    resumeDicts,
    resumeDictsName
  }
}
const mapActions=null
@connect(mapProps, mapActions)
class UploadFiles extends React.Component {

  beforeUpload(file) {
        const isLt = file.size / 1024 / 1024 <= 20;
        if (!isLt) {
            message.error('附件大小超过限制（最大20M）!');
        }
        return  isLt;
    }

  render () {
    const {title, defaultFileList, onChange, beforeUpload, multiple, onRemove, accept} = this.props
    return <>
    <div className={styles.uploadItem}>
      <div>{title}</div>
      <Upload
      accept={accept}
      defaultFileList={defaultFileList}
      onChange={onChange}
      multiple={multiple}
      onRemove={onRemove}
      beforeUpload={beforeUpload}
      >
        <Button>
          <Icon type="upload" /> 上传
        </Button>
      </Upload>
    </div>
    </>
  }
}

export default UploadFiles

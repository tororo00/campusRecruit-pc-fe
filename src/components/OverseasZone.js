import React from 'react'
import styles from './itemField.less'
import moment from 'moment'
import {connect} from 'dva'
import { Select, Form } from 'antd'

const mapProps = ({g: {saveAction}}) => {
    return {
        saveAction
    }
}

@connect(mapProps, null)
class OverseasZone extends React.Component {
    state = {
        value: null
    }

    componentDidMount() {
        const { getFieldDecorator,onChange,intial} = this.props
        intial && this.setState({value: moment(intial)})
    }


    handleChange=(value)=>{
        this.setState({value: value})
        let params={
            'timeZone':value
        }
        this.props.onChange(params)
    }
    render () {
        const {getFieldDecorator,onChange,intial} = this.props

        let obj = {
            rules: [{required: true, message: '请选择时区'}],
        }
        intial && (obj.initialValue = intial)

        return <>
            <div className={styles.fieldItem}>
                <div className={styles.filedName}>{'所在时区'}:</div>
                <div className={styles.filedValue}>

                        <Form.Item>
                            {getFieldDecorator('timeZone', obj)(<Select onChange={this.handleChange}  style={{width:'100%'}}>

                                <Option value='UTC/GMT+1' key='UTC/GMT+1'>东一区</Option>
                                <Option value='UTC/GMT+2' key='UTC/GMT+2'>东二区</Option>
                                <Option value='UTC/GMT+3' key='UTC/GMT+3'>东三区</Option>
                                <Option value='UTC/GMT+4' key='UTC/GMT+4'>东四区</Option>
                                <Option value='UTC/GMT+5' key='UTC/GMT+5'>东五区</Option>
                                <Option value='UTC/GMT+6' key='UTC/GMT+6'>东六区</Option>
                                <Option value='UTC/GMT+7' key='UTC/GMT+7'>东七区</Option>
                                <Option value='UTC/GMT+8' key='UTC/GMT+8'>东八区</Option>
                                <Option value='UTC/GMT+9' key='UTC/GMT+9'>东九区</Option>
                                <Option value='UTC/GMT+10' key='UTC/GMT+10'>东十区</Option>
                                <Option value='UTC/GMT+11' key='UTC/GMT+12'>东十一区</Option>
                                <Option value='UTC/GMT+12' key='UTC/GMT+12'>东十二区</Option>
                                <Option value='UTC/GMT-1' key='UTC/GMT-1'>西一区</Option>
                                <Option value='UTC/GMT-2' key='UTC/GMT-2'>西二区</Option>
                                <Option value='UTC/GMT-3' key='UTC/GMT-3'>西三区</Option>
                                <Option value='UTC/GMT-4' key='UTC/GMT-4'>西四区</Option>
                                <Option value='UTC/GMT-5' key='UTC/GMT-5'>西五区</Option>
                                <Option value='UTC/GMT-6' key='UTC/GMT-6'>西六区</Option>
                                <Option value='UTC/GMT-7' key='UTC/GMT-7'>西七区</Option>
                                <Option value='UTC/GMT-8' key='UTC/GMT-8'>西八区</Option>
                                <Option value='UTC/GMT-9' key='UTC/GMT-9'>西九区</Option>
                                <Option value='UTC/GMT-10' key='UTC/GMT-10'>西十区</Option>
                                <Option value='UTC/GMT-11' key='UTC/GMT-12'>西十一区</Option>
                                <Option value='UTC/GMT+0' key='UTC/GMT+0'>零时区</Option>


                            </Select>)
                            }
                        </Form.Item>

                </div>
            </div>
        </>
    }
}

export default OverseasZone

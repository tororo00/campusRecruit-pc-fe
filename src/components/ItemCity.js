import React from 'react'
import styles from './itemField.less'
import {Select, Form, Icon, Tooltip} from 'antd'
import { connect } from 'dva'
import OverseasZone from './OverseasZone'
const mapProps = ({g: {resumeDicts,resumeDictsName, saveAction}}) => {
    return {
        resumeDicts,
        resumeDictsName,
        saveAction
    }
}
const mapActions=null
@connect(mapProps, mapActions)
class ItemCity extends React.Component {
    state = {
        value: null
    }
    SelectRef = React.createRef()

    componentDidMount() {
        const {
            field: {
                title, field, dictName, fieldSelectName, rules, inForm
            },
            intial,
            onChange,
            getFieldDecorator,
            resumeDicts,
            timeZone,
        } = this.props
        this.setState({value: intial})
    }
    handleChange=(value)=>{
        this.setState({value: value})

        const {
            field: {
                field, fieldSelectName, dictName
            },
            resumeDictsName,
            timeZone,
        } = this.props
        let params={
            [field]:value
        }
        if(fieldSelectName){params[fieldSelectName] = resumeDictsName[dictName][value]}
        this.props.onChange(params)
    }
    render () {
        const {
            field: {
                title, field, dictName, fieldSelectName, rules, inForm
            },
            intial,
            onChange,
            getFieldDecorator,
            resumeDicts,
            timeZone,
        } = this.props
        let obj = {
            rules: rules,
        }
        intial && (obj.initialValue = intial)
        return <>
            <div className={styles.fieldItem}>
                <div className={styles.filedName}>{title}:<Tooltip title={'若为海外城市，请选择“海外”，我们会尽量安排符合您时区的面试时间；若所在城市有变更，请及时修改并选择所在时区'}><Icon type="info" style={{
                    background: "grey",
                    color: "white",
                    borderRadius: "50%",
                    fontSize: "14px",
                    marginLeft:"5px"
                }}/></Tooltip></div>
                <div className={styles.filedValue}>
                    {(rules && inForm) ?
                        <Form.Item>
                            {getFieldDecorator(field, obj)(<Select onChange={this.handleChange} style={{width:'100%'}}>
                                {
                                    resumeDicts[dictName].map((item)=>{
                                        return <Option value={item.value} key={item.value}>{item.label}</Option>
                                    })
                                }
                            </Select>)}
                        </Form.Item>
                        :
                        <>
                            <Select onChange={this.handleChange} style={{width:'100%'}} value={this.state.value}>
                                {
                                    resumeDicts[dictName].map((item)=>{
                                        return <Option value={item.value} key={item.value}>{item.label}</Option>
                                    })
                                }
                            </Select>
                            {rules
                                ? <p className={[styles.errorTip, !this.state.value && this.props.saveAction ? 'errorTip' : ''].join(' ')}>{rules[0].message}</p>: null}
                        </>
                    }
                </div>
            </div>
            {intial === 'CS0229'?
            <OverseasZone getFieldDecorator={getFieldDecorator} intial={timeZone}  onChange={onChange}/>:null
            }
        </>
    }
}

export default ItemCity

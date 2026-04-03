import React from 'react'
import styles from './resumeGroup.less'
import ItemInput from './ItemInput'
import ItemSelect from './ItemSelect'
import ItemDate from './ItemDate'
import ItemSearch from './ItemSearch'
class ResumeGroup extends React.Component {
  state={
      fields:{
          info:[
              {title:'头像', field:'photoUrl', fieldtype:'img'},
              {title:'姓名', field:'name', fieldtype:'input'},
              {title:'性别', field:'sex',fieldtype:'select',dictName:'sexDicts'},
              {title:'出生日期', field:'birthday',fieldtype:'date'},
              {title:'国籍', field:'countryCode',fieldtype:'select',dictName:'countryList'},
              {title:'证件类型', field:'idType',fieldtype:'select',dictName:'certificateType'},
              {title:'证件号码', field:'idNo',fieldtype:'input'},
              {title:'手机号码', field:'mobile',fieldtype:'input'},
              {title:'邮箱', field:'email',fieldtype:'input'},
              {title:'微信号', field:'weixin',fieldtype:'input',placeholder:'选填'}
          ],
          education:[
            {title:'学校', field:'schoolName', fieldtype:'search'},  
            {title:'学历', field:'educationBackground', fieldtype:'select',dictName:'educationList'},  
            {title:'学院', field:'subCollegeName', fieldtype:'input'},  
            {title:'专业', field:'professionName', fieldtype:'input'},
            {title:'开始时间', field:'startDate', fieldtype:'date'},  
            {title:'结束时间', field:'endDate', fieldtype:'date'},  
            {title:'学历类型', field:'educationType', fieldtype:'select',dictName:'educationType'},  
            {title:'成绩排名', field:'educationRank', fieldtype:'select',dictName:'educationRank'}
          ]
      }
  }
  render () {
      const {fields}=this.state
      const {title='', type='',form={},data=[], getFieldDecorator}=this.props
    return <>
   <div className={styles.titleContainer}>
       <span className={styles.title}>{title}</span>
       {
           data.length>0&&type!=='info'?<span className={styles.delete}>删除</span>:null
       }
   </div>
   {
       data.map((group,index)=>{
           return <>
           {
               index>0?<div className={styles.titleContainer}>
             <span className={styles.add}>新增信息</span>
             <span className={styles.delete}>删除</span>
           </div>:null
           }
           {
              fields[type]?<>{fields[type].map((fieldItem)=>{
                let {fieldtype,field} = fieldItem
                if(type!='info'){
                    field= `${index}-${field}`
                }
                    return <>
                        {
                            fieldtype==='input'? <ItemInput 
                            getFieldDecorator={getFieldDecorator}
                            field={{...fieldItem,field}} 
                            form={form} 
                            intial={group[field] || ''} key={field}/>:null
                        }
                        {
                            fieldtype==='select'? <ItemSelect 
                            field={{...fieldItem,field}} 
                            form={form} 
                            intial={group[field] || ''} key={field}/>:null
                        }
                        {
                            fieldtype==='date'? <ItemDate 
                            field ={{...fieldItem,field}} 
                            form={form} 
                            intial={group[field] || ''} key={field}/>:null
                        }
                        {
                            fieldtype==='search'?<ItemSearch
                            field ={{...fieldItem,field}} 
                            form={form} 
                            intial={group[field] || ''} key={field}
                            />:null
                        }
                    </>
                })}</>:null
            }
           </>
       })
   }
   
    </>
  }
}

export default ResumeGroup

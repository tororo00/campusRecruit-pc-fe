import React from 'react'
import styles from './question.less'
import axios from 'axios'

class Question extends React.Component{
    constructor (props) {
        super(props)
        this.state = {
            contentList: [],
            activeCode: null,
            contentText: null
        }
    }

    componentDidMount() {
        this.getQAList()
    }

    getQAList = () => {
        axios.get(`/web/message/findCmsRecruithelpContents?pageIndex=1&pageSize=50`)
        .then(res => {
            const {contentList} = res.data
            if (!contentList) {
                return
            }
            this.setState({contentList})
            this.handleQADetail(contentList[0].contentCode)
        })
    }

    handleQADetail = (code) => {
        this.setState({activeCode: code})
        axios.get(`/web/message/cmsContent?contentCode=${code}`)
        .then((res)=>{
            this.setState({contentText:res.data.contentText})
        })
    }

    render(){
        const {contentList} = this.state
        return (
            <div className={styles.pageMain}>
                <div className={styles.left}>
                {contentList.map(data => <p key={data.contentCode} className={data.contentCode == this.state.activeCode ? styles.active : ''}>
                    <span
                    onClick={()=>this.handleQADetail(data.contentCode)}>
                    {data.contentTopic.substr(4)}
                    </span>
                </p>)}
                </div>
                <div className={styles.right}>
                {/* {
                    list.map(item => <div className={styles.item}>
                        <p className={styles.title}>
                            <span>Q：</span>
                            {item.question}
                        </p>
                        <p className={styles.answer}>A：{item.answer}</p>
                    </div>)
                } */}
                <div className={styles.right} dangerouslySetInnerHTML={{__html: this.state.contentText}} ></div>
                </div>
            </div>
        )
    }
}

export default Question
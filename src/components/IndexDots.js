import React, { Component } from 'react'
import styles from './indexDots.less'

export default class IndexDots extends Component {
    constructor(props) {
        super(props)
        this.state = {
            list: []
        }
    }
    componentDidMount() {
        let list = new Array(this.props.total).fill({});
        this.setState({list: list})
    }
    render() {
        return (<>
            <div className={styles.container}>
                {this.state.list.map((item, index) => <div key={index}
                    className={this.props.current == index ? styles.active : ''}></div>
                )}
            </div>
            <p className={styles.text}>0{this.props.current + 1} / 0{this.props.total}</p>
        </>)
    }
}

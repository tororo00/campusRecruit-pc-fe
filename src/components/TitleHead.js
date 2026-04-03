import React from 'react'
import styles from './titleHead.less'
import { shareRedImg } from '~/assets'
import { withRouter } from "react-router";
import router from 'umi/router'
import Link from 'umi/link'
import { connect } from 'dva'
import {Entry} from '~/global'
import { Menu, Dropdown, Icon  } from 'antd';
import {loginOut} from '~/apis'

const headerMenu = [
  {
    path: '/',
    name: '首页'
  },
  {
    path: '/jobs',
    name: '招聘职位'
  },
  {
    path: '/news',
    name: '招聘动态'
  },
  {
    path: '/talentProject',
    name: '人才项目'
  },
  {
    path: '/about',
    name: '关于京东'
  },
]

const mapProps = ({g: {entryType,hadEntry, userName}}) => {
  return {
    entryType,
    hadEntry,
    userName
  }
}
const mapActions = dispatch => {
  return {
    ifEntryValid: payload => dispatch({type: 'g/ifEntryValid', payload}) 
  }
}

@connect(mapProps, mapActions)
class TitleHead extends React.Component {
  handleTo = (path) => {
    router.push({ pathname: path, query:{type:this.props.entryType}})
  }

  login = () => {
    Entry()
  }

  loginOut = () => {
    loginOut().finally(() => {
      this.props.ifEntryValid()
    })
  }

  render () {
    const { history, hadEntry, userName } = this.props;
    const route = history.location.pathname;

    const userCenter = [
      {
        href: '#/resume',
        name: '我的简历'
      },
      // {
      //   href: '#/myCollects',
      //   name: '我的收藏'
      // },
      {
        href: '#/myDeliver',
        name: '我的投递'
      },
      {
        href: 'javascript:;',
        name: '退出',
        onClick: this.loginOut
      },
    ]

    const menu = (
      <Menu>
        {
          userCenter.map(item => <Menu.Item key={item.href}>
          <a rel="noopener noreferrer" href={item.href} onClick={item.onClick || null}>
            {item.name}
          </a>
        </Menu.Item>)
        }
      </Menu>
    );

    return <>
    <div className={styles.container}>
      <div className={styles.topTitleContainer} >
        <img src={shareRedImg} onClick={() => this.handleTo('/')} />
        <div>
          <p>京东校招</p>
          <p>JUMPSTART</p>
          <p>YOUR DREAM</p>
        </div>
      </div>
      <div className={styles.headerNav}>
      {
        headerMenu.map(item => <Link to={item.path} key={item.name} className={route === item.path ? styles.active : ''}>{item.name}</Link>)
      }
      </div>
      {/* todo */}
      {hadEntry ? <Dropdown overlay={menu} className={styles.userCenter}>
        <a className="ant-dropdown-link" onClick={e => e.preventDefault()}>
          {userName} <Icon type="down" />
        </a>
      </Dropdown> : <div className={styles.loginBox}>
        <a href="javascript:;" onClick={this.login}>登录</a>
        {/* <div></div>
        <a href={`http://reg.jd.com/reg/person?ReturnUrl=${curUrl()}`}>注册</a> */}
      </div>}
    </div>
    </>
  }
}

export default withRouter(TitleHead)

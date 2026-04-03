import React from "react";
import styles from "./LoginPopover.less";
import { DogIcon } from "~/assets";
import { withRouter } from "react-router";
import { getCookie, removeCookie } from "~/global";
import { Icon, Button } from "antd";
import { ReactSVG } from "react-svg";
import classNames from 'classnames';
import { REPLACE_BIND_PHONE_URL, COOKIE_NAME } from "~/constrants";

class LoginPopover extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoginPopoverVisible: false,
        };
    }
    componentDidMount() {
        this.setState(() => {
            setTimeout(() => {
                this.setState({ isLoginPopoverVisible: getCookie('zp.sso.bubble') === '1' });
            }, 500);
        });
    }

    handleLoginPopover = () => {
        this.setState({ isLoginPopoverVisible: false }, () => {
            removeCookie(COOKIE_NAME, '.jd.com');
        });
    };

    replacePhone = () => {
        removeCookie(COOKIE_NAME, '.jd.com');
        window.location.href = REPLACE_BIND_PHONE_URL + encodeURIComponent(window.location.href);
    };

    render() {
        const { isLoginPopoverVisible } = this.state;
        return (
            <>
                <div className={classNames(styles.loginPopover, { [styles.loginPopoverShow]: isLoginPopoverVisible })} >
                    <div className="ant-popover ant-popover-placement-left">
                        <ReactSVG src={DogIcon} className={styles.loginPopoverIcon} />
                        <div className="ant-popover-content">
                            <div className="ant-popover-arrow"> </div>
                            <div className="ant-popover-inner" role="tooltip"><div>
                                <div className={classNames("ant-popover-inner-content", styles.loginPopoverContent)}>
                                    <div className={styles.loginPopoverTitle}>
                                        账号安全体系全面升级，已自动绑定您京东商城的手机号，后续可用于京东招聘安全验证身份。
                                        <Icon type="close" className={styles.loginPopoverClose} onClick={this.handleLoginPopover} />
                                    </div>
                                    <div className={styles.loginPopoverBtn}>
                                        <Button onClick={this.replacePhone}>绑定其他手机号</Button>
                                        <Button type="primary" onClick={this.handleLoginPopover}>确认</Button>
                                    </div>
                                </div>
                            </div>
                            </div>
                        </div>
                    </div>
                </div>
            </>
        );
    }
}

export default withRouter(LoginPopover);

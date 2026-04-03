import { Component, createRef } from "react";
import { getCaptchaSession, getVerifyToken } from "~/apis/login";
import { message } from "antd";

export default class Captcha extends Component {
  constructor(props) {
    super(props);
    // 使用实例属性替代useRef
    this.countCaptchaRef = 0;
    // 创建组件实例的ref
    this.captchaRef = createRef();
  }

  componentDidMount() {
    /**
     * 获取验证码session id
     */
    this.getCaptchaSessionId();
  }

  /**
   * 获取验证码session id
   */
  getCaptchaSessionId = async (type = "init") => {
    try {
      const { data: sessionId } = await getCaptchaSession({ client: "pc" });
      if (type === "reset") {
        /**
         * 更新验证码sessionId
         */
        window?.Jcap?.reset?.(sessionId);
      } else {
        this.initCaptcha(sessionId);
      }
    } catch (error) {
      // setIsCaptchaIng(false);
    }
  };

  /**
   * 初始化验证码
   */
  initCaptcha = (sessionId) => {
    window.Jcap = {};
    const option = {
      sessionId,
      language: "1", // 1-中文简体 2-中文繁体 3-英文 4-泰文
      // 验证通过回调
      onSuccess: (ret) => {
        this.checkCaptcha(ret);
      },
      // 验证码初始化完毕回调
      onLoad: (data) => {
        console.log(data, "onLoad");
        // 验证码初始化完毕时会被调用
      },
      // 验证失败回调
      onFailure: (ret) => {
        console.log(ret, "onFailure");
        // message.error(ret?.message ?? '验证失败');
        /**
         * 更新验证码sessionId
         */
        if (this.countCaptchaRef < 3) {
          this.getCaptchaSessionId("reset");
          this.countCaptchaRef++;
        }
        // sid失效，vt过期需重新申请sid，调用reset方法
        // 验证失败后回调（接口异常）
      },
      onCancel: () => {
        console.log("验证码已取消");
      },
    };
    // 初始化验证码，此函数只需初始化一次，重新创建请调用Jcap.create()
    window?.captchaLoadJS(option, (obj) => {
      window.Jcap = obj;
      console.log("joycoder|window.Jcap:", window.Jcap);
    });
  };

  getSessionIdValue = () => {
    const jcap = window?.Jcap;
    const fn = jcap?.getSessionId;
    return typeof fn === "function" ? fn.call(jcap) || "" : fn ?? "";
  };

  /**
   * 验证码后端校验
   */
  checkCaptcha = (data) => {
    getVerifyToken({
      verifyToken: data?.vt ?? "", // 提交后台校验的token
      sessionId: this.getSessionIdValue(), // 验证码会话id
    })
      .then((res) => {
        if (res?.code === 200) {
          /**
           * TODO: 执行成功后的事件, 掉后端接口，验证身份证是否存在
           */
          this.props.onSuccess();
        } else {
          /**
           * 后端校验验证码失败，更新sessionId
           */
          message.error(res?.msg ?? "验证码校验失败，请重试");
          this.getCaptchaSessionId("reset");
        }
      })
      .catch((err) => {
        message.error("获取验证码失败");
        console.log(err);
      });
  };

  /**
   * 调起验证码弹窗
   */
  openCaptcha = () => {
    window?.Jcap?.create?.({
      sessionId: this.getSessionIdValue(),
      account: this.props.params?.name ?? "",
      ccode: this.props.params?.idNo ?? "",
    });
  };

  nextHandler = () => {
    if (!this.getSessionIdValue()) {
      // message.error('验证码重置失败，请稍后重试');
      /**
       * 初始化验证码session
       */
      this.getCaptchaSessionId();
      return;
    } else {
      /**
       * 更新验证码session
       */
      this.getCaptchaSessionId("reset");
    }
    // 开启验证码
    this.openCaptcha();
  };

  render() {
    return null;
  }
}

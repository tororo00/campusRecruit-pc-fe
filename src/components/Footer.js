import React from "react";
import styles from "./footer.less";
import Share from "~/components/Share";
import { footerLogoImg } from "~/assets";

export default function Footer() {
  // const hrefUrl = window.location.href
  // const isInternalRecommend = hrefUrl.includes('internalRecommend')
  return (
    <div className={styles.footer} id="footer">
      <div className={styles.linkBox}>
        <div className={styles.left}>
          <img src={footerLogoImg} />
          <div className={styles.linksBox}>
            {/*<a href="http://campus.jd.com/web/static/forward?to=overseas" target="_blank" >海外招聘</a>*/}
            {/*<i></i>*/}
            <a
              href="https://zhaopin.jd.com/login;jsessionid=3BFB98F66EE90D0F453A8D05A65E6B86.s1"
              target="_blank"
            >
              社会招聘
            </a>
            {/*<i></i>*/}
            {/*<a href="https://prodev.jd.com/mall/active/34fyJhzURQKz7U9YWPyHWShSHLMF/index.html?babelChannel=ttt1" target="_blank">校园特权</a>*/}
          </div>
        </div>
        <div className={styles.right}>
          <Share />
        </div>
      </div>
      <p>Copyright © 2004-2025 京东JD.com 版权所有</p>
    </div>
  );
}

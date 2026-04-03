import React, { createRef } from "react";
import styles from "./index.less";
import {
  GetResume,
  SaveAll,
  UploadResume,
  DeleteEdu,
  DeleteIntership,
  DeleteSchoolExperice,
  DeleteAwards,
  DeleteAchivement,
  DeleteLanguage,
  SendEmail,
  ValideIdNum,
  CheckIdNo,
  ConfirmIdNoBind,
  ChangeIdNo,
  FetchUploadFile,
  GetPosDetail,
  DeliverPos,
  SaveResume,
  FetchCheckGapYear,
  getCheckIdCardAuth
} from "~/apis";
import FormGroupCustom from "~/components/FormGroupCustom";
import UploadFiles from "~/components/UploadFiles";
import { connect } from "dva";
import { fileIconImg } from "~/assets";
import { Modal, Table, Tag, Icon, Affix, Popconfirm } from "antd";
import NavigationPrompt from "react-router-navigation-prompt";
import { updateShareLink } from "~/global";
import {
  Form,
  Upload,
  message,
  Anchor,
  Row,
  Col,
  Checkbox,
  Button,
} from "antd";
import BindPinModal from "./BindPinModal";
import Captcha from "./Captcha";
import UploadModal from "~/pages/resume/UploadModal";
import DeliverModal from "~/pages/resume/deliverModal";
import router from "umi/router";
import moment from "moment";
import { isIdCardNo } from "../../utils";
import { cloneDeep, isNil} from "lodash";
import { Find_ACCOUNT_URL } from "~/constrants";

const { Dragger } = Upload;
const { Link } = Anchor;
const { confirm } = Modal;

const props = {
  name: "file",
  multiple: true,
  accept: "application/pdf,application/msword,.docx,text/plain",
};

const textMaxLen = 1000;

// 证件类型为身份证的枚举
const ID_TYPE = "ZJLX001";
// 证件号码字段ID
const ID_NO_FIELD = "idNo";
// 证件号码校验结果枚举
const ID_CARD_CHECK_STATUS = {
  UNKNOWN: -1,
  LOADING: 0,
  SUCCESS: 1,
  FAIL: 2,
};
// 证件号码校验结果对应的Icon
const ID_CARD_CHECK_STATUS_ICON = {
  [ID_CARD_CHECK_STATUS.LOADING]: <Icon type="sync" style={{color: '#1096db'}} spin />,
  [ID_CARD_CHECK_STATUS.SUCCESS]: <Icon type="check-circle" style={{color: '#10aa66'}} theme="filled" />,
  [ID_CARD_CHECK_STATUS.FAIL]: <Icon type="close-circle" style={{color: '#d81d06'}} theme="filled" />,
};

/**
 * 身份证号码校验结果的code码枚举
 */
const ID_CARD_CHECK_CODE = {
  /** 证件号码填写有误，请检查并更正。 */
  ERROR: 301,
  /** 该证件号已被其他账号绑定，且该账号中已有投递记录。 */
  BIND_OTHER_ACCOUNT: 307,
  /** 该证件号已被其他账号绑定。 */
  BIND_OTHER_ACCOUNT_WITHOUT_RECORD: 303,
  /** 成功。 */
  SUCCESS: 200,
  /** 其他错误。 */
  OTHER_ERROR: 1000,
};



const rules = [{ required: true, message: "请填写" }];

const selectRules = [{ required: true, message: "请选择" }];
const arrayRules = [{ type: "array", required: true, message: "请选择" }];
const imgRules = [{ required: true, message: "请上传" }];
const mailRules = [
  { required: true, message: "请填写" },
  {
    pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+.(com|cn|edu|net|hk)$",
    message: "邮箱格式错误，并填写后缀为com/cn/edu/net/hk的邮箱",
  },
];
let showAlert = false;

const gapyearColumns = [
  {
    title: "教育时间",
    dataIndex: "name",
    key: "name",
    render: (t, r) => {
      return `${moment(r.startDate).format("yyyy.MM.DD")}~${moment(
        r.endDate
      ).format("yyyy.MM.DD")}`;
    },
  },
  {
    title: "学校",
    dataIndex: "schoolName",
    key: "schoolName",
  },
  {
    title: "学历",
    dataIndex: "educationBackgroundName",
    key: "educationBackgroundName",
  },
  {
    title: "最高学历",
    dataIndex: "isHighestEducation",
    key: "isHighestEducation",
    render: (t) => {
      return t === "1" ? <Tag color="red">最高学历</Tag> : null;
    },
  },
];
const mapProps = ({ g: { entryType, showHead } }) => {
  return {
    entryType,
    showHead,
  };
};
const mapActions = (dispatch) => {
  return {
    getResumeDicts: (payload) =>
      dispatch({ type: "g/getResumeDicts", payload }),
    setStore: (payload) => dispatch({ type: "g/setStore", payload }),
  };
};

const links = [
  { href: "info", title: "个人信息" },
  { href: "edu", title: "教育经历" },
  { href: "experience", title: "实习经历" },
  { href: "campus", title: "校园经历" },
  { href: "honor", title: "获奖信息" },
  { href: "achievements", title: "学术成果" },
  { href: "language", title: "语言能力" },
  { href: "upoad", title: "上传附件" },
];

@connect(
  mapProps,
  mapActions
)
class Resume extends React.PureComponent {
  FileRef = React.createRef();
  sendLinkInput = React.createRef();
  // 证件号码提示文案
  idNoTip = (
    <div className={styles.idNoTip}>
      <div>· 中国大陆居民请填写身份证信息作为身份识别依据。</div>
      <div>
        · 每个身份证仅能绑定一个京东账号，请确保目前登录的账号是您的常用账号。
      </div>
      <div>
        ·
        请勿重复注册简历。使用其他证件注册简历或通过修改身份证号方式新增简历的行为均视为违规行为，一经查证，您的面试和录用资格将会被取消。
      </div>
      <div>· 如有其他问题或特殊情况，请发送邮件至 campus@jd.com 邮箱说明。</div>
    </div>
  );

  /**
   * 身份证号码校验结果的code码对应的提示信息
   */
  ID_CARD_CHECK_CODE_MESSAGE = {
    [ID_CARD_CHECK_CODE.ERROR]: "证件号码填写有误，请检查并更正。",
    [ID_CARD_CHECK_CODE.BIND_OTHER_ACCOUNT]:
      <div className={styles.buttonWrap}>此证件已绑定至其他账号，你可通过<Button type="link" onClick={() => {
        window.location.href = Find_ACCOUNT_URL + encodeURIComponent(window.location.href);
      }
      }>找回简历功能</Button>重新绑定该简历。</div>,
    [ID_CARD_CHECK_CODE.BIND_OTHER_ACCOUNT_WITHOUT_RECORD]: (
      <div className={styles.buttonWrap}>
        该证件号已被其他账号绑定，
        <Popconfirm
          title="将解绑原账号身份证信息，并将身份证与本账号绑定。"
          onConfirm={() => {
            ChangeIdNo({
              idNo: this.props.form.getFieldValue(ID_NO_FIELD),
            }).then(() => {
              this.props.form.validateFields([ID_NO_FIELD], {force: true});
            });
          }}
          okText="我确认"
          cancelText="取消"
        >
          <Button type="link">点击更换绑定账号</Button>
        </Popconfirm>
      </div>
    ),
    [ID_CARD_CHECK_CODE.SUCCESS]: "成功。",
    [ID_CARD_CHECK_CODE.OTHER_ERROR]:"为确保信息安全，请您先完成认证，再进行简历保存",
  };

  idNoRules = [
    { required: true, message: "请填写" },
    {
      validator: (rule, value, callback) => {
        const {idCardAuth, saveToDetailFlag} = this.state;
        if (!value || this.props.form.getFieldValue("idType") !== ID_TYPE) {
          this.updateIdCardCheckCode(
            this.props.form.getFieldValue("idType"),
            ID_CARD_CHECK_STATUS.UNKNOWN
          );
          return callback();
        }
        // 证件类型为身份证时，本地校验身份证号
        if (!isIdCardNo(value)) {
          this.updateIdCardCheckCode(ID_TYPE, ID_CARD_CHECK_STATUS.FAIL);
          return callback(
            this.ID_CARD_CHECK_CODE_MESSAGE[ID_CARD_CHECK_CODE.ERROR]
          );
        }
        // 验证是否填写姓名
        if(!this.props.form.getFieldValue("name")){
          this.updateIdCardCheckCode(ID_TYPE, ID_CARD_CHECK_STATUS.UNKNOWN);
          return callback();
        }
        if ((isNil(idCardAuth) || idCardAuth == false) && saveToDetailFlag) {
          this.updateIdCardCheckCode(ID_TYPE, ID_CARD_CHECK_STATUS.FAIL);
          return callback(this.ID_CARD_CHECK_CODE_MESSAGE[ID_CARD_CHECK_CODE.OTHER_ERROR]);
        }
        if (this.state.verifyTouchAuthBtnFlag) {
          // 开始人机交互
          this.startCaptcha();
        } else if (this.state.isCaptchaSuccess) {
          // 通过接口校验身份证号是否被占用
          this.checkIdCardNo(callback);
        } else if (isNil(idCardAuth) && saveToDetailFlag) {
          this.updateIdCardCheckCode(ID_TYPE, ID_CARD_CHECK_STATUS.FAIL);
          return callback(this.ID_CARD_CHECK_CODE_MESSAGE[ID_CARD_CHECK_CODE.OTHER_ERROR]);
        } else {
          // this.updateIdCardCheckCode(ID_TYPE, ID_CARD_CHECK_STATUS.UNKNOWN);
          return callback();
        }
      },
    },
  ];

  showConfirm = (callback, idType) => {
    confirm({
      content: '当前证件号码可绑定，请确认为您本人使用。确认后完成认证，认证后不可更改。',
      okText: '确认',
      cancelText: '取消',
      onOk:() =>{
        ConfirmIdNoBind({
          idNo: this.props.form.getFieldValue(ID_NO_FIELD),
          name:this.props.form.getFieldValue('name'),
          idType: this.props.form.getFieldValue('idType'),
          id: this.state?.detailInfo?.id
          // idCardAuth: this.state.idCardAuth
        }).then((res) => {
          if(res.code === ID_CARD_CHECK_CODE.SUCCESS){
            message.success('认证成功')
            this.setState({idCardAuth: res.data.result,
              baseId: res.data.id,
              detailInfo:{
                ...this.state.detailInfo,
                id: res.data.id
              }
            },()=>{
              this.updateIdCardCheckCode(idType, ID_CARD_CHECK_STATUS.SUCCESS);
              callback();
              // this.getResume();
            })
          }else{
             callback();
            message.error(res.msg || '数据异常')
          }
        });
      },
      onCancel() {
         callback();
      },
    });
  }

  startCaptcha = () => {
    this.setState({ verifyTouchAuthBtnFlag: false }, () => {
      this.captchaComponentRef.current.nextHandler();
    })
  };

  checkCaptchaSuccess = () => {
    this.setState({isCaptchaSuccess:true},()=>{
      this.props.form.validateFields([ID_NO_FIELD], {force: true});
    })
  }

  /**
   * 校验身份证号是否被占用
   */
  checkIdCardNo = (callback) => {
    // 通过接口校验身份证号是否被占用
    this.updateIdCardCheckCode(ID_TYPE, ID_CARD_CHECK_STATUS.LOADING);
    const idType = this.props.form.getFieldValue("idType");
    const idNo = this.props.form.getFieldValue(ID_NO_FIELD);
    const name = this.props.form.getFieldValue('name');
    CheckIdNo({ idNo, name })
      .then((res) => {
        this.setState({ isCaptchaSuccess: false })
        if (res.code === ID_CARD_CHECK_CODE.SUCCESS) {
          this.updateIdCardCheckCode(idType, ID_CARD_CHECK_STATUS.UNKNOWN);
          this.showConfirm(callback,idType);
           callback();
        } else if(res.code === ID_CARD_CHECK_CODE.BIND_OTHER_ACCOUNT){
          this.updateIdCardCheckCode(idType, ID_CARD_CHECK_STATUS.FAIL);
          callback(this.ID_CARD_CHECK_CODE_MESSAGE[res.code])
        }else {
          this.updateIdCardCheckCode(idType, ID_CARD_CHECK_STATUS.FAIL);
          callback(res.msg)
        }
      })
      .catch(() => {
        this.updateIdCardCheckCode(idType, ID_CARD_CHECK_STATUS.FAIL);
        callback();
      });
  }


  constructor(props) {
    super(props);
    const idTypeValue = this.props.form.getFieldValue("idType");
    const nameValue = this.props.form.getFieldValue("name");
    const idNoValue = this.props.form.getFieldValue(ID_NO_FIELD);
    this.captchaComponentRef = createRef();
    // 只在初始化渲染完成后触发一次 Affix 重算，避免频繁触发导致抖动
    this._affixInitRecalcDone = false;

    this.state = {
      verifyTouchAuthBtnFlag: false,
      authDomObj:{},
      saveToDetailFlag: false,
      visible: false,
      anchorActiveStyle: null,
      completeBoxFix: true,
      anchorIndex: 0,
      oldIdNo: "",
      getData: false,
      resume: {},
      baseId: "",
      idCardCheckCode: ID_CARD_CHECK_STATUS.UNKNOWN, // 证件号码校验结果
      baseItems: [
        {
          title: "证件照",
          field: "priPhotoUrl",
          fieldtype: "img",
          need: true,
          rules: imgRules,
          inForm: true,
        },
        {
          title: "姓名",
          field: "name",
          fieldtype: "input",
          need: true,
          rules: rules,
          inForm: true,
        },
        {
          title: "性别",
          field: "sex",
          fieldtype: "radio",
          dictName: "sexDicts",
          need: true,
          rules: selectRules,
          inForm: true,
        },
        {
          title: "出生日期",
          field: "birthday",
          fieldtype: "date",
          need: true,
          rules: selectRules,
          inForm: true,
        },
        {
          title: "所在城市",
          field: "city",
          fieldtype: "city",
          dictName: "cityList",
          fieldSelectName: "cityName",
          need: true,
          rules: selectRules,
          inForm: true,
          changeFunction: this.cityChange,
        },
        {
          title: "国籍",
          field: "countryCode",
          fieldtype: "select",
          dictName: "countryList",
          fieldSelectName: "country",
          need: true,
          rules: selectRules,
          inForm: true,
        },
        {
          title: "民族",
          field: "nationality",
          fieldtype: "select",
          dictName: "nationalityList",
          fieldSelectName: "nationalityName",
          rules: selectRules,
          need: true,
        },
        {
          title: "证件类型",
          field: "idType",
          fieldtype: "select",
          dictName: "certificateType",
          fieldSelectName: "idTypeName",
          need: true,
          rules: selectRules,
          inForm: true,
          tipMsg:
            "中国籍公民建议优先填写中国居民18位身份证号，或港澳台居民18位居住证号",
        },
        {
          title: "证件号码",
          field: ID_NO_FIELD,
          fieldtype: "input",
          needValide: true,
          need: true,
          rules: this.idNoRules,
          inForm: true,
          tipMsg: this.idNoTip,
          autoComplete:'off',
          ...this.getExtraInfo(idTypeValue,ID_CARD_CHECK_STATUS.UNKNOWN,{name:nameValue,idNo:idNoValue}, false),
        },
        {
          title: "手机号码",
          field: "mobile",
          fieldtype: "input",
          need: true,
          maxLength: 15,
          rules: rules,
          inForm: true,
        },
        {
          title: "邮箱",
          field: "email",
          fieldtype: "input",
          need: true,
          maxLength: 30,
          rules: mailRules,
          inForm: true,
          regTip: "请务必确认邮箱地址无误，避免影响后续流程",
          tipMsg: "因部分邮箱可能会拦截邮件，建议填写QQ邮箱",
        },
        {
          title: "微信号",
          field: "weixin",
          fieldtype: "input",
          placeholder: "海外院校同学务必填写",
          inForm: true,
        },
        {
          title: "招聘信息来源",
          field: "resumeSource",
          fieldtype: "select",
          dictName: "resumeSourceList",
          rules: selectRules,
          inForm: true,
        },
        {
          title: "紧急联系人",
          field: "emergencyContactPerson",
          fieldtype: "input",
          rules: rules,
          inForm: true,
        },
        {
          title: "紧急联系方式",
          field: "emergencyContract",
          fieldtype: "input",
          rules: rules,
          inForm: true,
        },
      ],
      educationItems: [
        {
          title: "入学时间",
          field: "startDate",
          fieldtype: "date",
          // tip: "还未入学的教育经历不能填写! ",
          // disabledDate: "disabledDate",
          rules: selectRules,
        },
        {
          title: "毕业时间",
          field: "endDate",
          fieldtype: "date",
          tool: true,
          rules: selectRules,
        },
        {
          title: "学校",
          field: "school",
          fieldSelectName: "schoolName",
          fieldtype: "school",
          fieldSearchCode: "school",
          rules: rules,
        },
        // {title: '学校（补充）', field: 'schoolNameBak', fieldtype: 'input', addGap: true},
        {
          title: "学院",
          field: "subCollegeName",
          fieldtype: "input",
          rules: rules,
        },
        {
          title: "专业类别",
          field: "professionType",
          secFieldCode: "profession",
          fieldtype: "cascader",
          changeOnSelect: false,
          dictName: "professionList",
          rules: arrayRules,
        },
        {
          title: "详细专业",
          field: "professionDesc",
          secFieldCode: "profession",
          fieldtype: "input",
          tip: true,
          maxLength: 30,
          changeOnSelect: false,
          dictName: "professionList",
          rules: rules,
        },
        {
          title: "学历",
          field: "educationBackground",
          fieldtype: "select",
          dictName: "educationList",
          fieldSelectName: "educationBackgroundName",
          rules: selectRules,
        },
        {
          title: "是否海外院校",
          field: "overseasExperience",
          fieldtype: "radio",
          dictName: "ifnoDicts",
          rules: selectRules,
        },
        {
          title: "是否最高学历",
          field: "isHighestEducation",
          fieldtype: "radio",
          dictName: "ifnoDicts",
          rules: selectRules,
        },
        {
          title: "是否统招",
          field: "isUnifiedEnrollment",
          fieldtype: "radio",
          dictName: "ifnoDicts",
          rules: selectRules,
          tip: "请按照学籍信息准确填写，避免影响后续流程",
        },
        {
          title: "是否全日制",
          field: "isFullTime",
          fieldtype: "radio",
          dictName: "ifnoDicts",
          rules: selectRules,
          tip: "请按照学籍信息准确填写，避免影响后续流程",
        },
        {
          title: "专业成绩排名",
          field: "educationRank",
          fieldtype: "select",
          dictName: "educationRank",
          rules: selectRules,
        },
        {
          title: "证明人",
          field: "certifier",
          fieldtype: "input",
          rules: rules,
        },
        {
          title: "证明人联系方式",
          field: "certifierContactInfo",
          fieldtype: "input",
          rules: rules,
        },
        // {
        // 	title: "学历类型",
        // 	field: "educationType",
        // 	fieldtype: "select",
        // 	dictName: "educationType",
        // 	rules: selectRules,
        // },
      ],
      //实习
      internshipItems: [
        {
          title: "公司名称",
          field: "companyName",
          fieldtype: "input",
          maxLength: 300,
        },
        { title: "职位", field: "jobTitle", fieldtype: "input" },
        { title: "开始时间", field: "startDate", fieldtype: "date" },
        { title: "结束时间", field: "endDate", fieldtype: "date" },
        {
          title: "描述",
          field: "jobDescription",
          fieldtype: "text",
          placeholder: "非必填",
        },
      ],
      //校园经历
      schoolExpericeItems: [
        { title: "实践名称", field: "projectName", fieldtype: "input" },
        { title: "担任职务", field: "jobName", fieldtype: "input" },
        { title: "开始时间", field: "startDate", fieldtype: "date" },
        { title: "结束时间", field: "endDate", fieldtype: "date" },
        {
          title: "描述",
          field: "projectDescription",
          fieldtype: "text",
          placeholder: "非必填",
        },
      ],
      //获奖信息
      awardItems: [
        { title: "奖项名称", field: "competitionName", fieldtype: "input" },
        { title: "获奖时间", field: "acquisitionTime", fieldtype: "date" },
        {
          title: "描述",
          field: "description",
          fieldtype: "text",
          placeholder: "非必填",
        },
      ],
      //学术成果
      achivementItems: [
        { title: "成果名称", field: "certificateTitle", fieldtype: "input" },
        { title: "发表/发布时间", field: "acquisitionTime", fieldtype: "date" },
        {
          title: "成果描述",
          field: "certificateDesc",
          fieldtype: "text",
          placeholder: "非必填（请简述竞赛中担任的职责及竞赛成果）",
        },
      ],
      //语言
      englishItems: [
        {
          title: "英语等级",
          field: "englishLevel",
          fieldtype: "select",
          dictName: "englishGrade",
          fieldSelectName: "englishLevelName",
        },
        { title: "分数", field: "englishScore", fieldtype: "input" },
      ],
      info: {},
      educationInfos: [],
      internshipInfos: [],
      englishInfos: [],
      awardsInfos: [],
      schoolExpericeInfos: [],
      achivementInfos: [],
      //简历附件
      resumeFile: {},
      // 证书附件
      certificateFiles: [],
      // 成绩单附件
      reportFiles: [],
      // 作品附件
      worksFiles: [],
      //解析完成标志
      finishAnalyze: false,
      //是否解析
      anaylysis: true,
      //是否保存
      isSave: true,
      //解析覆盖的id
      analysisParams: {
        isSaveAnalysis: true, //之前解析的是否保存了
        coverList: {
          educationList: [], //教育
          experienceList: [], //实习
          projectExpList: [], //校园经历
          bursaryList: [], //获奖信息
          certificateList: [], //学术成果
          englishList: [], //英语
        },
      },
      modalVisible: false,
      fileList: [],
      fileUploading: false,
      terms: false,
      showSelect: false,
      deliverInfo: {},
      isTrainee: false, //是否是实习僧
      detailInfo: {}, // 详情信息
      gapyearModalVisible: false,
      gapyearTips: false,
      saveParams: {},
      idCardAuth: false, // 是否已经认证
      isCaptchaSuccess: false, // 图像验证是否成功
      rawAuthStatus: false, // 原始认证状态
    };
  }

/**
 *获取证件号码额外信息
 * @param {*} value 证件类型
 * @param {ID_CARD_CHECK_STATUS} checkResult 证件号码校验状态
 * @memberof Resume
 */
getExtraInfo = (value, checkResult, obj={}, isIdCardAuth = this.state.idCardAuth) => {
  console.log('getExtraInfo-----',value,checkResult,obj)
    if (value !== ID_TYPE) {
      return {
        suffix: void 0,
        extraIcon: void 0,
        clickTip: void 0,
      };
    }
    const isShowAuth = value === ID_TYPE && obj.name && obj.idNo
    return {
      suffix: (
        <Button
          className={styles.checkBtn}
          type="link"
          style={{ display: !!isShowAuth ? 'block' : 'none' }}
          disabled={
            checkResult === ID_CARD_CHECK_STATUS.LOADING ||
            checkResult === ID_CARD_CHECK_STATUS.SUCCESS ||
            // checkResult === ID_CARD_CHECK_STATUS.FAIL ||
            isIdCardAuth
          }
          onClick={(e) => {
            e.stopPropagation();
           this.startAuthHandler()
          }}
        >
          {isIdCardAuth ? '已认证' : '认证'}
        </Button>)
      ,
      extraIcon: ID_CARD_CHECK_STATUS_ICON[checkResult],
      clickTip: this.idNoTip,
    };
  };

  /**
   * 触发身份证字段校验，先置按钮校验态, 触发认证
   */
  startAuthHandler = () => {
    this.setState({ verifyTouchAuthBtnFlag: true }, () => {
      this.props.form.validateFields([ID_NO_FIELD], { force: true });
    });
  }

  updateIdCardCheckCode = (value, checkResult) => {
    this.setState({ idCardCheckCode: checkResult }, () => {
      const newBaseItems = this.state.baseItems.map((item) => {
        if (item.field === ID_NO_FIELD) {
          return {
            ...item,
            ...this.getExtraInfo(value, checkResult,{name: this.props.form.getFieldValue('name'), idNo: this.props.form.getFieldValue('idNo')}, this.state.idCardAuth),
          };
        }
        return item;
      });
      this.setState({ baseItems: newBaseItems });
    });
  };

  toHome = () => {
    this.props.history.push("/");
  };

  handleClickFun = (e, link) => {
    e.preventDefault();
    if (link.href) {
      // 找到锚点对应得的节点
      let element = document.getElementById(link.href.substr(1));
      // 如果对应id的锚点存在，就跳滚动到锚点顶部
      element && element.scrollIntoView({ block: "start", behavior: "smooth" });
      let index = links.findIndex((item) => item.title == link.title);
      this.setState({ anchorIndex: index });
      this.injectActiveStyle(index);
    }
  };
  anchorChange = (value) => {
    let index = links.findIndex((item) => "#" + item.href == value);
    this.setState({ anchorIndex: index });
    this.injectActiveStyle(index);
  };

  cityChange = (value) => {
    console.log("city change");
  };

  injectActiveStyle = (index) => {
    index == undefined && (index = this.state.anchorIndex);
    if (index === -1) {
      return;
    }
    this.setState({ anchorActiveStyle: links[index].style });
  };

  scrollEvent = () => {
    this.isShowFix();
  };

  resizeEvent = () => {
    this.getLinkPosition();
    this.injectActiveStyle();
    this.isShowFix();
  };

  isShowFix = () => {
    let box = document.getElementById("completeBox");
    if (box) {
      if (box.getBoundingClientRect().y <= window.innerHeight) {
        this.setState({ completeBoxFix: false });
      } else {
        this.setState({ completeBoxFix: true });
      }
    }
  };

  getLinkPosition = () => {
    let doms = document.getElementsByClassName("ant-anchor-link");
    for (let i = 0; i < doms.length; i++) {
      let dom = doms[i];
      let left = dom.getBoundingClientRect().left;
      let width = dom.offsetWidth;
      links[i].style = {
        left: left + "px",
        width: width + "px",
      };
    }
  };

  bindJdPin() {
    if (window.location.hash.indexOf("resumeId") > 0) {
      this.setState({ visible: true });
    }
  }

  async componentDidMount() {
    this.bindJdPin();
    this.props.setStore({ saveAction: false });
    updateShareLink("list", this.props.entryType);
    await this.props.getResumeDicts();
    await this.getResume();
    this.getLinkPosition();
    window.addEventListener("resize", this.resizeEvent);
    window.addEventListener("scroll", this.scrollEvent);

    // 初次尝试一次重算（最终以 componentDidUpdate 中的 getData 完成渲染后为准）
    this.recalcAffix();
  }

  componentDidUpdate(prevProps, prevState) {
    // 等数据加载并完成一次渲染后，再触发 Affix 重新计算位置
    if (!this._affixInitRecalcDone && prevState.getData !== this.state.getData && this.state.getData) {
      this._affixInitRecalcDone = true;
      this.recalcAffix();
      // 有些场景下需要等待浏览器完成滚动恢复或最后一轮渲染
      setTimeout(() => {
        this.recalcAffix();
      }, 300);
    }
  }

  recalcAffix = () => {
    // 使用双 requestAnimationFrame，尽量等到 DOM 布局稳定后再触发计算
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        this.isShowFix();
        window.dispatchEvent(new Event("scroll"));
        window.dispatchEvent(new Event("resize"));
      });
    });
  };

  componentWillUnmount() {
    window.removeEventListener("resize", this.resizeEvent);
    window.removeEventListener("scroll", this.scrollEvent);
  }

  //获取简历
  getResume = () => {
    const sxsToken = this.props.history.location.query?.sxsToken || "";
    GetResume({
      fetchRecordId: sxsToken,
    })
      .then((res) => {
        const idCardAuth = res.idCardAuth && res.idCardAuth === ID_CARD_CHECK_STATUS.SUCCESS;

        const { baseItems } = this.state;
        const newBaseItems = cloneDeep(baseItems);
        const arr = ['name', 'idType', ID_NO_FIELD];
        newBaseItems.forEach(item => {
          if (idCardAuth && arr.includes(item.field)) {
            // 鉴权通过全部禁用
            // item.disabled = true;
          }
        });

        if (res.id) {
          this.setState({ baseId: res.id, terms: true });
        }
        this.setState({
          isTrainee: !!sxsToken,
          detailInfo: res,
          idCardAuth,
          baseItems: newBaseItems,
          rawAuthStatus: idCardAuth
        });
        this.dataTransfer(res, false);
      })
      .finally(() => {
        this.setState({ saveToDetailFlag: false });
      });
  };

  initNeedDel = () => {
    let {
      analysisParams: { isSaveAnalysis, coverList },
    } = this.state;
    let {
      educationList: [],
      experienceList: [],
      projectExpList: [],
      bursaryList: [],
      certificateList: [],
      englishList: [],
    } = coverList;
    const {
      educationInfos,
      internshipInfos,
      schoolExpericeInfos,
      awardsInfos,
      achivementInfos,
      englishInfos,
    } = this.state;
    this.setState({
      analysisParams: {
        isSaveAnalysis,
        coverList: {
          educationList: this.getNeedDelIds(educationInfos),
          experienceList: this.getNeedDelIds(internshipInfos),
          projectExpList: this.getNeedDelIds(schoolExpericeInfos),
          bursaryList: this.getNeedDelIds(awardsInfos),
          certificateList: this.getNeedDelIds(achivementInfos),
          englishList: this.getNeedDelIds(englishInfos),
        },
      },
    });
  };

  getNeedDelIds = (arr) => {
    let result = [];
    arr.forEach((item) => {
      const { id } = item;
      if (id && (typeof id !== "string" || id.indexOf("self_") !== 0)) {
        result.push(id);
      }
    });
    return result;
  };

  shiftSex = (sex) => {
    if (sex === "男") {
      return "male";
    } else if (sex === "女") {
      return "female";
    }
    return sex;
  };

  //组合展示的数据
  dataTransfer = (data, isAnalysis) => {
    const {
      analysisParams: { isSaveAnalysis, coverList },
      oldIdNo,
    } = this.state;
    if (isAnalysis && !isSaveAnalysis) {
      //组合一下需要删除的id,以便于保存时，让后端对其进行删除
      this.initNeedDel();
    }
    this.setState({ getData: false }, () => {
      let preId = this.state.info.id || "self_info";
      data = data || {};
      let {
        id,
        photoUrl,
        priPhotoUrl,
        name,
        sex,
        birthday,
        city,
        cityName,
        timeZone,
        countryCode,
        country,
        nationality,
        nationalityName,
        idType,
        idTypeName,
        idNo,
        mobile,
        email,
        weixin,
        resumeSource,
        emergencyContactPerson,
        emergencyContract,
      } = data;
      sex = this.shiftSex(sex);
      if (id) {
        preId = id;
      }
      let educationInfos = data.educationInfos || [];
      let internshipInfos = data.internshipExperience || [];
      internshipInfos.forEach((item) => {
        //后端支持500字以内
        if (item.jobDescription && item.jobDescription.length > textMaxLen) {
          item.jobDescription = item.jobDescription.substr(0, textMaxLen);
        }
      });
      let englishInfos = data.englishAbilitys || [];
      let awardsInfos = data.bursarys || [];
      awardsInfos.forEach((item) => {
        if (item.description && item.description.length > textMaxLen) {
          item.description = item.description.substr(0, textMaxLen);
        }
      });
      let schoolExpericeInfos = data.projectExperiences || [];
      schoolExpericeInfos.forEach((item) => {
        if (
          item.projectDescription &&
          item.projectDescription.length > textMaxLen
        ) {
          item.projectDescription = item.projectDescription.substr(
            0,
            textMaxLen
          );
        }
      });
      let reAttachmentList = data.reAttachmentList || [];
      let achivementInfos = data.resumeCertificates || [];
      achivementInfos.forEach((item) => {
        if (item.certificateDesc && item.certificateDesc.length > textMaxLen) {
          item.certificateDesc = item.certificateDesc.substr(0, textMaxLen);
        }
      });
      let fullAttribute = data.fullAttribute || 0;
      if (!isAnalysis) {
        let resumeFile = {}, //简历，一个
          certificateFiles = [], // 证书 多个
          reportFiles = [], // 成绩单 多个
          worksFiles = []; // 作品 多个
        for (let i = 0; i < reAttachmentList.length; i++) {
          let file = reAttachmentList[i];
          file.uid = file.uid || file.id;
          file.key = file.uid;
          file.name = file.name || file.title;
          let type = file.type;
          switch (type) {
            case "resumes":
              resumeFile = file;
              break;
            case "certificate":
              certificateFiles.push(file);
              break;
            case "report":
              reportFiles.push(file);
              break;
            case "works":
              worksFiles.push(file);
              break;
          }
        }
        this.setState({
          resumeFile,
          certificateFiles,
          reportFiles,
          worksFiles,
        });
        this.setState({ oldIdNo: idNo });
      } else {
        this.setState({ finishAnalyze: true });
      }
      this.setState(
        {
          resume: data,
          info: {
            id: preId,
            photoUrl,
            priPhotoUrl,
            name,
            sex,
            birthday,
            city,
            cityName,
            countryCode,
            nationality,
            nationalityName,
            timeZone,
            country,
            idType,
            idTypeName,
            idNo,
            mobile,
            email,
            weixin,
            resumeSource,
            emergencyContactPerson,
            emergencyContract,
          },
          educationInfos,
          internshipInfos,
          englishInfos,
          awardsInfos,
          schoolExpericeInfos,
          achivementInfos,
          fullAttribute,
          getData: true,
          repeatedEducationFlag: false,
          deucationInfosES:'',
        },
        () => this.props.form.validateFields([ID_NO_FIELD], {force: true})
      );
    });
  };
  validStartEnd = (arr, name) => {
    for (let i = 0; i < arr.length; i++) {
      if (
        arr[i] &&
        arr[i].startDate &&
        arr[i].endDate &&
        arr[i].startDate > arr[i].endDate
      ) {
        message.error(`${name}的结束时间不能早于开始时间`, 3);
        return false;
      }
    }
    return true;
  };
  validFinisheEducation = (arr) => {
    if (!arr.length) {
      message.error("请完善教育经历", 2);
      return false;
    } else {
      if (
        arr.some((item) =>
          ["XL03", "XL04", "XL05"].includes(item.educationBackground)
        ) &&
        !arr.some((item) => ["XL02"].includes(item.educationBackground))
      ) {
        message.error("请补充您的本科教育经历", 2);
        return false;
      }
      if (arr.every((item) => item.isHighestEducation === "0")) {
        message.error("缺少最高学历，请选择一段教育经历为最高学历", 2);
        return false;
      }
      for (let i = 0; i < arr.length; i++) {
        if (
          !arr[i].schoolName ||
          !arr[i].educationBackground ||
          !arr[i].subCollegeName ||
          !arr[i].professionName ||
          !arr[i].startDate ||
          !arr[i].endDate ||
          !arr[i].educationRank
        ) {
          message.error("请完善教育经历", 2);
          return false;
        }
      }
    }
    return true;
  };
  validBaseInfo = (info) => {
    const { baseItems } = this.state;
    for (let i = 0; i < baseItems.length; i++) {
      const { title, need, field, maxLength } = baseItems[i];
      if (need && !info[field]) {
        message.error("请完善基本信息", 2);
        return false;
      }
      if (maxLength && info[field] && info[field].length > maxLength) {
        message.error(`${title}字数不能超过${maxLength}`, 2);
        return false;
      }
    }
    return true;
  };

  traineeSave = async (params) => {
    const { detailInfo } = this.state;
    const newParams = {
      ...detailInfo,
      ...params,
    };
    // 保存成功逻辑
    SaveResume(newParams)
      .then((res) => {
        if (res.success) {
          this.saveLastOperation(params.idNo);
          // todo 文案待提供
          if (!res.body?.data) {
            Modal.info({
              title: "温馨提示",
              content:
                "简历更新成功！此岗位目前已下线，您可前往【招聘职位】查看最新在招岗位并重新投递噢~",
              okText: "知道了",
            });
            return;
          }
          this.setState({
            deliverInfo: res.body.data,
          });
          Modal.confirm({
            title: "下一步",
            content:
              "请点击下方按钮，对投递的志愿职位与意向城市进行确认与补充！",
            className: "resumeTraineeModalConfirm",
            onOk: () => {
              this.setState({ showSelect: true });
            },
            okText: "确认/补充详细志愿",
            cancelText: "关闭",
            onCancel: () => {
              this.traineeSaveCancel(res.body.data);
            },
          });
        } else {
          let tip = (res.body && res.body.message) || JSON.stringify(res.body);
          tip.length > 600 && (tip = tip.substr(0, 600));
          message.error(tip);
        }
      })
      .catch(() => {
        this.setState({ saveToDetailFlag: false });
      });
  };
  traineeSaveCancel = (params) => {
    // 使用保存后返回的接口进行投递
    DeliverPos(params).then((res) => {
      if (res && res.success) {
        message.success("投递成功", 2);
        this.props.history.push({
          pathname: "/deliverSuccess",
        });
      } else if (res && res.body && res.body.message) {
        if (
          res.body.message.indexOf("教育背景") >= 0 ||
          res.body.message.indexOf("简历信息") >= 0
        ) {
          Modal.confirm({
            title: res.body.message,
            content: "",
            okText: "去填写",
            okType: "danger",
            cancelText: "取消",
            autoFocusButton: null,
            onOk: () => {
              router.push({
                pathname: "/resume",
                query: { type: this.props.entryType, from: encodeURIComponent(window.location.href) },
              });
            },
          });
        } else if (res.body.message.indexOf("毕业时间") >= 0) {
          Modal.error({
            title: res.body.message,
            okType: "danger",
            cancelText: "取消",
            okText: "确定",
          });
        } else if (res.body.code == 307 || res.code == 307) {
          window.location.href = res.body.message + window.location.href;
        } else {
          Modal.error({
            title: res.body.message,
            cancelText: "取消",
            okText: "确定",
            autoFocusButton: null,
          });
        }
      } else {
        message.error("投递失败", 2);
      }
    });
  };


  /**
   * 保存时的身份证校验状态
   * @param {*} authStatus  是否认证 true,false
   */
  saveBeforeVerify = () => {
    const { baseItems } = this.state;
    return new Promise((resolve, reject) => {
      if (this.state.saveToDetailFlag) { resolve(false); return; };
      this.setState({ saveToDetailFlag: true }, () => {
        getCheckIdCardAuth({
          name: this.props.form.getFieldValue('name'),
          idNo: this.props.form.getFieldValue(ID_NO_FIELD)
        }).then(res => {
          this.setState({ idCardAuth: res?.data }, () => {
            if (res.data) {
              resolve(true);
            } else {
              const newBaseItems = baseItems.map((item) => {
                if (item.field === ID_NO_FIELD) {
                  return {
                    ...item,
                    ...this.getExtraInfo(ID_TYPE, ID_CARD_CHECK_STATUS.FAIL, {
                      name: this.props.form.getFieldValue('name'),
                      idNo: this.props.form.getFieldValue(ID_NO_FIELD)
                    }, res.data),
                  };
                }
                return item;
              });
              this.setState({ baseItems: newBaseItems }, () => {
                resolve(true);
              });
            }
          });
        });
      });
    });
  };

  saveAll = async () => {
    if (this.props.form.getFieldValue("idType") === ID_TYPE) {
      const isGoOn = await this.saveBeforeVerify();
      if (!isGoOn) return;
    } else {
      if (this.state.saveToDetailFlag) return;
      this.setState({ saveToDetailFlag: true });
    }
    await this.props.setStore({ saveAction: true });
    let eduErrorFirst = document.getElementsByClassName("errorTip")[0];
    this.props.form
      .validateFields(null, { force: true }, (err, values) => {
        if (err) {
          setTimeout(() => {
            this.setState({ saveToDetailFlag: false });
            let firstErrDoms = document.getElementsByClassName(
              "ant-form-item-with-help"
            )[0];
            firstErrDoms.scrollIntoView({
              behavior: "smooth",
              block: "center",
            });
          });
          return;
        } else {
        }
      })
      .then(() => {
        let {
          oldIdNo,
          resume,
          resumeFile,
          certificateFiles,
          reportFiles,
          worksFiles,
          info,
          educationInfos,
          internshipInfos,
          englishInfos,
          awardsInfos,
          schoolExpericeInfos,
          achivementInfos,
        } = this.state;
        //基本信息校验
        if (!this.state.terms) {
          message.error("请先勾选京东招聘隐私政策");
          this.setState({ saveToDetailFlag: false });
          return;
        }
        if (!this.validBaseInfo(info)) {
          this.setState({ saveToDetailFlag: false });
          return;
        }
        //教育的所有信息为必填项，便于后台进行学历排序
        if (eduErrorFirst) {
          setTimeout(() => {
            eduErrorFirst.scrollIntoView({
              behavior: "smooth",
              block: "center",
            });
          });
          this.setState({ saveToDetailFlag: false });
          return;
        }
        if (!this.validFinisheEducation(educationInfos)) {
          this.setState({ saveToDetailFlag: false });
          return;
        }
        //教育经历和实习经历和校园经历的结束时间不能早于开始时间
        if (!this.validStartEnd(educationInfos, "教育经历")) {
          this.setState({ saveToDetailFlag: false });
          return;
        }
        if (!this.validStartEnd(internshipInfos, "实习经历")) {
          this.setState({ saveToDetailFlag: false });
          return;
        }
        if (!this.validStartEnd(schoolExpericeInfos, "校园经历")) {
          this.setState({ saveToDetailFlag: false });
          return;
        }
        //0为实习
        internshipInfos.map((item) => {
          return (item.experienceType = "0");
        });
        let params = {
          ...resume,
          ...info,
          educationInfos: this.removeAddId(educationInfos),
          internshipExperience: this.removeAddId(internshipInfos),
          englishAbilitys: this.removeAddId(englishInfos),
          bursarys: this.removeAddId(awardsInfos),
          projectExperiences: this.removeAddId(schoolExpericeInfos),
          resumeCertificates: this.removeAddId(achivementInfos),
          idNo: (info.idNo || "").toUpperCase(),
        };
        resumeFile = { ...resumeFile };
        if (
          params.id &&
          typeof params.id === "string" &&
          params.id.indexOf("self_") === 0
        ) {
          delete params.id;
        } else {
          resumeFile.businessId = params.id;
        }
        params.reAttachmentList = [
          ...(resumeFile.title ? [resumeFile] : []),
          ...certificateFiles,
          ...reportFiles,
          ...worksFiles,
        ];
        params.reAttachmentList = params.reAttachmentList.map(
          ({ name, uid, ...otherProps }) => {
            return { ...otherProps };
          }
        );
        params.reAttachmentList = params.reAttachmentList.map((item) => {
          let obj = {
            path: item.path,
            title: item.title,
            type: item.type,
          };
          item.id && (obj.id = item.id);
          return obj;
        });
        if (oldIdNo !== info.idNo && info.idNo) {
          //校验身份证重复
          ValideIdNum(info.idNo).then((res) => {
            if (res) {
              this.setState({ saveToDetailFlag: false });
              message.error("证件号码重复，请重新填写", 2);
            } else {
              this.chenckGapyer(params);
            }
          });
        } else {
          this.chenckGapyer(params);
        }
      })
      .catch(() => {
        this.setState({ saveToDetailFlag: false });
        return;
      })
      .finally(() => {});
  };
  chenckGapyer = (params) => {
    const deucationInfosD = (this.state.detailInfo?.educationInfos || []).map(
      (item) => {
        return {
          ...item,
          modifyTime: "",
        };
      }
    );
    const deucationInfosE = (params.educationInfos || []).map((item) => {
      return {
        ...item,
        modifyTime: "",
      };
    });

    if (JSON.stringify(deucationInfosD) === JSON.stringify(deucationInfosE)) {
    this.setState({
      repeatedEducationFlag: this.repeatedEducation(deucationInfosE)?.hasDuplicate,
      gapyearModalVisible: this.repeatedEducation(deucationInfosE)?.hasDuplicate,
    })
    this.setState({ saveParams: params })
    if (this.repeatedEducation(deucationInfosE)?.hasDuplicate) return
      this.setState({ saveParams: params }, () => {
        this.handleGapyearOk();
      });
    } else {
      FetchCheckGapYear(params.educationInfos)
        .then((res) => {
          this.setState({
            saveParams: params,
            // gapyearModalVisible: true,
            gapyearTips: res?.body?.data,
            repeatedEducationFlag: this.repeatedEducation(deucationInfosE)?.hasDuplicate,
            gapyearModalVisible: this.repeatedEducation(deucationInfosE)?.hasDuplicate?this.repeatedEducation(deucationInfosE)?.hasDuplicate:true,
          });
        })
        .catch(() => {
          this.setState({ saveToDetailFlag: false });
        });
    }
  };
  repeatedEducation = (data) =>{
    const duplicates = [];

    for (let i = 0; i < data.length; i++) {
      for (let j = i + 1; j < data.length; j++) {
        const obj1 = data[i];
        const obj2 = data[j];

        if (obj1.schoolName !== undefined &&
            obj2.schoolName !== undefined &&
            obj1.educationBackgroundName !== undefined &&
            obj2.educationBackgroundName !== undefined &&
            obj1.schoolName === obj2.schoolName &&
            obj1.educationBackgroundName === obj2.educationBackgroundName) {
          duplicates.push(data[j].educationBackgroundName);
        }
      }
    }

    this.setState({
      deucationInfosES : duplicates.join(","),
    })
    return {
      hasDuplicate: duplicates.length > 0,
      duplicateIndexes: duplicates
    };
  }
  handleSaveApi = (_params) => {
    //保存时，如果之前解析后的没有保存过，则需要给后端所有需要删除的ids
    const {
      analysisParams: { isSaveAnalysis, coverList },
    } = this.state;
    if (!isSaveAnalysis) {
      _params.coverList = coverList;
    }
    let {
      otherInfo,
      otherInfos,
      rewardRecord,
      rewardRecords,
      ...params
    } = _params;
    const { from=undefined} = this.props.history.location.query;

    params.videoUrl = this.state.resumeFile.path;
    params.idCardAuth = this.state.idCardAuth ? 1 : 0;
    params.id = params.id || this.state.baseId || '';
    // 如果实习僧
    if (this.state.isTrainee) {
      this.traineeSave(params);
    } else {
      SaveAll(params)
        .then((res) => {
          // this.setState({isSave:true,})
          // {"body":{"code":0,"message":"基础信息处理维护失败"},"success":false}
          if (res && !res.success) {
            let tip =
              (res.body && res.body.message) || JSON.stringify(res.body);
            tip.length > 600 && (tip = tip.substr(0, 600));
            message.error(tip);
            // window.location.reload()
          } else {
            this.setState({
              isSave: true
            })
            message.success("保存成功");
            if (from) {
              window.location.href = decodeURIComponent(from);
            } else {
              // 跳转到首页
              this.props.history.push({ pathname: '/' });
            }
          }

          // return
          // setTimeout(() => {
          //   window.location.reload()
          // })
          // return
          this.saveLastOperation(params.idNo);
        })
        .catch(() => {
          this.setState({ saveToDetailFlag: false });
          return;
        });
    }
  };
  saveLastOperation = (idNo) => {
    this.setState({
      isSave: true,
      oldIdNo: idNo,
      analysisParams: {
        isSaveAnalysis: true,
        coverList: {
          educationList: [], //教育
          experienceList: [], //实习
          projectExpList: [], //校园经历
          bursaryList: [], //获奖信息
          certificateList: [], //学术成果
          englishList: [], //英语
        },
      },
    });

    //刷新一下
    this.getResume(true);
  };

  removeAddId = (arr) => {
    let newArr = [];
    arr.forEach((item) => {
      let newObj = { ...item };
      if (
        newObj.id &&
        typeof newObj.id === "string" &&
        newObj.id.indexOf("self_") === 0
      ) {
        delete newObj.id;
      }
      newArr.push(newObj);
    });
    return newArr;
  };

  deleteFile = () => {
    const { resumeFile } = this.state;
    this.setState({ resumeFile: {}, finishAnalyze: false });
  };

  handleUpload = (anaylysis) => {
    this.setState({ anaylysis });
    this.FileRef.current.click();
  };

  handleSelectFile = (file, files) => {
    // this.hideShowAnalysis()
    // const {files} = this.FileRef.current
    this.setState({
      modalVisible: true,
      fileList: files,
    });
    return false;
    // if(files.length){
    //   let file=files[0]
    //   const {name} = file
    //   if(file.size>FILEMAX*1024*1024){
    //     message.error('文件过大,无法上传',2)
    //   }else if(!name.match(/.pdf|.doc|.docx|.txt|.jpg|.png/)){
    //     message.error('文件格式需为pdf/doc/docx/txt/jpg/png',2)
    //   }else{
    //     //上传文件
    //     UploadResume(file).then((res)=>{
    //       // let res=ANA_RES//上线需要删除的
    //       const {videoUrl} = res
    //       let {anaylysis, resumeFile} = this.state
    //       resumeFile={...resumeFile, businessName:'简历',path:videoUrl,title:name,type:'resumes',status:'1'}
    //       this.setState({resumeFile})
    //       if(anaylysis){
    //         //解析，覆盖之前的数据
    //         const {analysisParams:{isSaveAnalysis,coverList}} = this.state
    //         if(isSaveAnalysis){
    //           this.setState({analysisParams:{isSaveAnalysis:false,coverList}},()=>{
    //             this.dataTransfer(res, true)
    //           })
    //         }
    //       }
    //     })
    //   }
    //
    // }
  };

  // 填充数据
  dataInput = (res, anaylysis) => {
    const { videoUrl } = res;
    let file = this.state.fileList[0];
    const { name } = file;
    let { resumeFile } = this.state;
    resumeFile = {
      ...resumeFile,
      businessName: "简历",
      path: videoUrl,
      title: name,
      type: "resumes",
      status: "1",
    };
    this.setState({ resumeFile });
    if (anaylysis) {
      //解析，覆盖之前的数据
      const {
        analysisParams: { isSaveAnalysis, coverList },
      } = this.state;
      this.setState(
        { analysisParams: { isSaveAnalysis: false, coverList } },
        () => {
          this.dataTransfer(res, true);
        }
      );
    }
  };

  handleSendLink = () => {
    if (this.sendLinkInput.current && this.sendLinkInput.current.state.value) {
      let value = this.sendLinkInput.current.state.value;
      if (value && value.indexOf("@") > 0) {
        SendEmail(value).then((res) => {
          message.success("已发送到您邮箱", 1);
          this.hidePC();
        });
      } else {
        message.fail("请输入正确的邮箱地址", 1);
      }
    } else {
      message.fail("请输入邮箱地址", 1);
    }
  };

  beforeUpload = (file, fileList, type) => {
    let stateKey = type + "Files";
    // let formData = new FormData()
    // formData.append('file', file)
    return FetchUploadFile({ file: file, fileType: type }).then((res) => {
      if (res && res.data) {
        const list = this.state[stateKey];
        list.push({
          type: type,
          path: res.data,
          title: file.name,
          uid: file.uid,
        });
        this.setState({ [stateKey]: [...list] });
        message.success(res.message);
      } else {
        message.error(res?.message || "上传错误请稍后重试！");
        return Promise.reject();
      }
    });
  };
  onRemove = (file, type) => {
    let stateKey = type + "Files";
    let list = this.state[stateKey];
    let index = list.findIndex(
      (item) => item.id === file.id || item.uid === file.uid
    );
    if (index !== -1) {
      list.splice(index, 1);
    }
    this.setState({ [stateKey]: [...list] });
  };
  educationChange = (ev) => {
    let highCount = 0;
    ev.map((item) => {
      if (item.isHighestEducation === "1") {
        highCount++;
      }
    });
    if (highCount > 1) {
      Modal.confirm({
        content: "已选择另一学历为最高学历，请确认是否修改？",
        okText: "确认",
        cancelText: "取消",
        onCancel: () => {
          this.handleHighCancel(ev);
        },
        onOk: () => {
          this.handleHighOk(ev);
        },
      });
    } else {
      this.setState({
        educationInfos: JSON.parse(JSON.stringify(ev)),
      });
    }
  };
  handleHighOk = (tempEducationList) => {
    tempEducationList.map((item, index) => {
      if (
        item.isHighestEducation === "1" &&
        this.state.educationInfos[index].isHighestEducation === "1"
      ) {
        item.isHighestEducation = "0";
      }
    });
    this.setState({
      educationInfos: tempEducationList,
      highOpen: false,
    });
  };
  handleHighCancel = () => {
    this.setState({
      educationInfos: [...this.state.educationInfos],
    });
  };
  handleGapyearOk = () => {
    this.setState({ gapyearModalVisible: false });
    this.handleSaveApi(this.state.saveParams);
  };
  handleGapyearCanel = () => {
    this.setState({ gapyearModalVisible: false, saveToDetailFlag: false });
  };


  render() {
    const { getFieldDecorator } = this.props.form;
    const {
      isSave,
      baseId,
      finishAnalyze,
      info = {},
      resumeFile,
      certificateFiles = [],
      reportFiles = [],
      worksFiles = [],
      educationInfos = [],
      internshipInfos = [],
      englishInfos = [],
      awardsInfos = [],
      achivementInfos = [],
      schoolExpericeInfos = [],
      schoolExpericeItems,
      awardItems,
      internshipItems,
      englishItems,
      baseItems,
      educationItems,
      anchorActiveStyle,
      achivementItems,
      getData,
      gapyearModalVisible,
      gapyearTips,
      deucationInfosES,
    } = this.state;
    return (
      <div className={styles.pageResume}>
        <div
          className={["anchorBox", !this.props.showHead ? "hideHead" : ""].join(
            " "
          )}
        >
          <Anchor
            affix={false}
            onClick={this.handleClickFun}
            onChange={this.anchorChange}
          >
            {links.map((item) => (
              <Link
                key={item.title}
                href={"#" + item.href}
                title={item.title}
              />
            ))}
          </Anchor>
          <div className="anchorActiveContent" style={anchorActiveStyle}></div>
        </div>
        <div className={styles.scrollBody} id="scrollBody">
          <div className={styles.wrapper}>
            <div className={styles.resumeDone}>
              <div>简历完成度：</div>
              <div>
                <div
                  style={{
                    background: "#EA1C1C",
                    height: "6px",
                    width: this.state.resume.fullAttribute + "%",
                    borderRadius: "3pt",
                  }}
                ></div>
              </div>

              <div>{this.state.resume.fullAttribute}%</div>
            </div>

            <div className={styles.gridContainer}>
              <div className={styles.titleContainer}>我的简历</div>
              <div className={styles.contentItem}>
                <div className={styles.resumeFileContainer}>
                  {resumeFile.title ? (
                    <div className={styles.hadFile}>
                      <img src={fileIconImg} />
                      <div>{resumeFile.title}</div>
                      <Upload
                        {...props}
                        beforeUpload={this.handleSelectFile}
                        showUploadList={false}
                      >
                        <span style={{ color: "#13A2EA" }}>更新</span>
                      </Upload>
                      &nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;
                      <span onClick={this.deleteFile}>删除</span>
                    </div>
                  ) : (
                    <Dragger
                      showUploadList={false}
                      {...props}
                      beforeUpload={this.handleSelectFile}
                    >
                      <div className={styles.noFile}>
                        <p>
                          拖拽 <a href="javascript:;">简历</a>{" "}
                          到此区域，自动识别填写
                        </p>
                        <p>
                          <span>最大 10M</span>
                          <span></span>
                          <span>支持格式：pdf、doc、docx</span>
                        </p>
                      </div>
                    </Dragger>
                  )}
                </div>
              </div>
            </div>
            {getData ? (
              <div>
                <Form>
                  <div className={styles.gridContainer} id="info">
                    <div className={styles.titleContainer}>
                      <span>
                        个人信息<span className={styles.redTitle}>*</span>
                      </span>
                    </div>
                    <div className={styles.contentItem}>
                      <FormGroupCustom
                        inForm={true}
                        hideBtn={true}
                        getFieldDecorator={getFieldDecorator}
                        items={baseItems}
                        defaultValue={[info]}
                        baseId={baseId}
                        onBlur={(e, field) => {
                          if (this.props.form.getFieldValue("idType") === ID_TYPE && field === ID_NO_FIELD && !this.state.idCardAuth && this.state.idCardCheckCode !== ID_CARD_CHECK_STATUS.FAIL) {
                            this.startAuthHandler();
                          }
                        }}
                        onChange={(ev) => {
                          const { name, idNo, idCardAuth, idType } = this.state.detailInfo;
                          const {rawAuthStatus} = this.state;
                          if (this.props.form.getFieldValue("idType") && ev[0]?.idType !== this.props.form.getFieldValue("idType")) {
                            this.props.form.setFieldsValue({
                              idNo: undefined,
                            });
                          }
                          if (
                              ev[0]?.idType !== this.props.form.getFieldValue("idType") ||
                              ev[0]?.idNo !== this.props.form.getFieldValue("idNo") ||
                              ev[0]?.name !== this.props.form.getFieldValue("name")
                          ) {
                            // 身份证类型下和原来的数据一模一样，并且已经认证的状态下，继续保持认证状态
                            const historyDataSame = ev[0]?.idType === ID_TYPE && ev[0]?.idNo === idNo && ev[0]?.name === name && idType && idType === ID_TYPE && idCardAuth && idCardAuth === 1;
                            let iconStatus = idCardAuth ? ID_CARD_CHECK_STATUS.SUCCESS : ID_CARD_CHECK_STATUS.UNKNOWN;
                            let authStatus = idCardAuth;
                            if (historyDataSame) {
                              this.setState({ idCardAuth: rawAuthStatus });
                              iconStatus = rawAuthStatus ? ID_CARD_CHECK_STATUS.SUCCESS : ID_CARD_CHECK_STATUS.UNKNOWN;
                              authStatus = rawAuthStatus;
                            } else {
                              this.setState({ idCardAuth: false });
                              iconStatus = ID_CARD_CHECK_STATUS.UNKNOWN;
                              authStatus = false;
                            }
                            const newBaseItems = baseItems.map((item) => {
                              if (item.field === ID_NO_FIELD) {
                                return {
                                  ...item,
                                  ...this.getExtraInfo(ev[0]?.idType, iconStatus, {
                                    name: ev[0].name,
                                    idNo: ev[0].idNo
                                  }, authStatus),
                                };
                              }
                              return item;
                            });
                            this.setState({ baseItems: newBaseItems, idCardCheckCode: ID_CARD_CHECK_STATUS.UNKNOWN }, () => {
                              this.props.form.validateFields([ID_NO_FIELD], { force: true });
                            });
                          }
                          this.setState({
                            info: ev[0] || {},
                          });
                          if (isSave) {
                            this.setState({ isSave: false });
                          }
                        }}
                      />
                    </div>
                  </div>
                </Form>
                <div className={styles.gridContainer} id="edu">
                  <div className={styles.titleContainer}>
                    <span>
                      教育经历<span className={styles.redTitle}>*</span>
                    </span>
                    <div className={styles.titledesc}>
                      从最高学历开始填写哦，其他学历可新增，填写后请仔细检查学历信息是否正确。
                    </div>
                  </div>
                  <div className={styles.contentItem}>
                    <FormGroupCustom
                      getFieldDecorator={getFieldDecorator}
                      items={educationItems}
                      defaultValue={JSON.parse(JSON.stringify(educationInfos))}
                      baseId={baseId}
                      deleteApi={DeleteEdu}
                      onChange={(ev) => {
                        if (isSave) {
                          this.setState({ isSave: false });
                        }
                        this.educationChange(ev);
                      }}
                    />
                  </div>
                </div>
                <div className={styles.gridContainer} id="experience">
                  <div className={styles.titleContainer}>
                    <span>实习经历</span>
                    <div className={styles.titledesc}>
                      据说这部分信息超级重要，是面试官的重要参考信息呢！
                    </div>
                  </div>
                  <div className={styles.contentItem}>
                    <FormGroupCustom
                      getFieldDecorator={getFieldDecorator}
                      items={internshipItems}
                      defaultValue={internshipInfos}
                      baseId={baseId}
                      deleteApi={DeleteIntership}
                      onChange={(ev) => {
                        if (isSave) {
                          this.setState({ isSave: false });
                        }
                        this.setState({
                          internshipInfos: ev || [],
                        });
                      }}
                    />
                  </div>
                </div>
                <div className={styles.gridContainer} id="campus">
                  <div className={styles.titleContainer}>
                    <span>校园经历</span>
                  </div>
                  <div className={styles.contentItem}>
                    <FormGroupCustom
                      getFieldDecorator={getFieldDecorator}
                      items={schoolExpericeItems}
                      defaultValue={schoolExpericeInfos}
                      baseId={baseId}
                      deleteApi={DeleteSchoolExperice}
                      onChange={(ev) => {
                        if (isSave) {
                          this.setState({ isSave: false });
                        }
                        this.setState({
                          schoolExpericeInfos: ev || [],
                        });
                      }}
                    />
                  </div>
                </div>
                <div className={styles.gridContainer} id="honor">
                  <div className={styles.titleContainer}>
                    <span>获奖信息</span>
                  </div>
                  <div className={styles.contentItem}>
                    <FormGroupCustom
                      getFieldDecorator={getFieldDecorator}
                      items={awardItems}
                      defaultValue={awardsInfos}
                      baseId={baseId}
                      deleteApi={DeleteAwards}
                      onChange={(ev) => {
                        if (isSave) {
                          this.setState({ isSave: false });
                        }
                        this.setState({
                          awardsInfos: ev || [],
                        });
                      }}
                    />
                  </div>
                </div>
                <div className={styles.gridContainer} id="achievements">
                  <div className={styles.titleContainer}>
                    <span>学术成果</span>
                  </div>
                  <div className={styles.contentItem}>
                    <FormGroupCustom
                      getFieldDecorator={getFieldDecorator}
                      items={achivementItems}
                      defaultValue={achivementInfos}
                      baseId={baseId}
                      deleteApi={DeleteAchivement}
                      onChange={(ev) => {
                        if (isSave) {
                          this.setState({ isSave: false });
                        }
                        this.setState({
                          achivementInfos: ev || [],
                        });
                      }}
                    />
                  </div>
                </div>
                <div className={styles.gridContainer} id="language">
                  <div className={styles.titleContainer}>
                    <span>语言能力</span>
                  </div>
                  <div className={styles.contentItem}>
                    <FormGroupCustom
                      getFieldDecorator={getFieldDecorator}
                      items={englishItems}
                      defaultValue={englishInfos}
                      baseId={baseId}
                      deleteApi={DeleteLanguage}
                      onChange={(ev) => {
                        if (isSave) {
                          this.setState({ isSave: false });
                        }
                        this.setState({
                          englishInfos: ev || [],
                        });
                      }}
                    />
                  </div>
                </div>
                <div className={styles.gridContainer} id="upoad">
                  <div className={styles.titleContainer}>
                    <span>上传附件</span>
                    <div className={styles.titledesc}>
                      最大20M，支持pdf、ppt、pptx、jpg、png格式
                    </div>
                  </div>
                  <div className={styles.contentItem}>
                    <UploadFiles
                      title="成绩单"
                      accept={
                        "application/pdf,application/vnd.ms-powerpoint,pptx,image/jpeg,image/png"
                      }
                      defaultFileList={reportFiles}
                      multiple={true}
                      onRemove={(file) => this.onRemove(file, "report")}
                      beforeUpload={(file, fileList) =>
                        this.beforeUpload(file, fileList, "report")
                      }
                    />
                    <UploadFiles
                      title="证书"
                      accept={
                        "application/pdf,application/vnd.ms-powerpoint,pptx,image/jpeg,image/png"
                      }
                      multiple={true}
                      onRemove={(file) => this.onRemove(file, "certificate")}
                      defaultFileList={certificateFiles}
                      beforeUpload={(file, fileList) =>
                        this.beforeUpload(file, fileList, "certificate")
                      }
                    />
                    <UploadFiles
                      title="作品集"
                      accept={
                        "application/pdf,application/vnd.ms-powerpoint,pptx,image/jpeg,image/png"
                      }
                      multiple={true}
                      onRemove={(file) => this.onRemove(file, "works")}
                      defaultFileList={worksFiles}
                      beforeUpload={(file, fileList) =>
                        this.beforeUpload(file, fileList, "works")
                      }
                    />
                  </div>
                </div>
              </div>
            ) : null}
          </div>
          <div className={styles.completeBox} id="completeBox">
            <Affix offsetBottom={0}>
              <div
                className={[
                  styles.fixArea,
                  this.state.completeBoxFix ? styles.fixed : "",
                ].join(" ")}
              >
                <div className={[styles.bottomBtns, styles.terms].join(" ")}>
                  <div style={{ width: "76pt" }}>
                    <span style={{ fontSize: "14pt", position: "absolute" }}>
                      声明条款
                    </span>
                  </div>
                  <>
                    <Checkbox
                      checked={this.state.terms}
                      onClick={() => {
                        this.setState({
                          terms: !this.state.terms,
                        });
                      }}
                    ></Checkbox>
                    <div
                      style={{ marginLeft: "10.5pt", marginRight: "36pt" }}
                      className={styles.terms2}
                      onClick={() => {
                        this.setState({
                          terms: !this.state.terms,
                        });
                      }}
                    >
                      <span>
                        我已仔细阅读并确认已经充分理解{" "}
                        <a
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open("/#/terms");
                          }}
                        >
                          《京东招聘隐私政策》
                        </a>{" "}
                        所写明的内容，
                        我在此同意本政策(含更新版本)内容，并且同意京东按照本政策收集、使用、保存和共享我的相关信息。
                      </span>
                    </div>
                  </>

                  <div style={{ display: "flex", padding: "5pt 0" }}>
                    <Button
                      style={{
                        width: "86px",
                        height: "32px",
                        borderRadius: "4pt",
                        marginRight: "16px",
                        fontSize: "14px",
                      }}
                      onClick={this.toHome}
                    >
                      返回
                    </Button>
                    <Button
                      style={{
                        background: "#F53218",
                        width: "86px",
                        height: "32px",
                        borderRadius: "4pt",
                        fontSize: "14px",
                        color: "white",
                      }}
                      onClick={this.saveAll}
                    >
                      保存
                    </Button>
                  </div>

                  {/*<div onClick={this.toHome}></div>*/}
                  {/*<div onClick={this.saveAll}></div>*/}
                </div>
              </div>
            </Affix>
          </div>

          {/* 当绑定pin刷新页面时不二次提示确认 */}
          <NavigationPrompt when={!isSave && !this.state.visible}>
            {({ isActive, onCancel, onConfirm }) => {
              if (showAlert) {
                return;
              }
              if (isActive) {
                showAlert = true;
                Modal.confirm({
                  title: "确定离开吗？",
                  content: "离开后所填写内容不会保存",
                  okText: "确定",
                  okType: "danger",
                  cancelText: "取消",
                  autoFocusButton: null,
                  onOk: () => {
                    showAlert = false;
                    onConfirm();
                  },
                  onCancel: () => {
                    showAlert = false;
                    onCancel();
                  },
                });
              }
            }}
          </NavigationPrompt>
        </div>
        <BindPinModal visible={this.state.visible} />
        <UploadModal
          visible={this.state.modalVisible}
          closeModal={() => this.setState({ modalVisible: false })}
          fileList={this.state.fileList}
          dataInput={(res, anaylysis) => this.dataInput(res, anaylysis)}
        />
        {this.state.showSelect && (
          <DeliverModal
            info={this.state.deliverInfo}
            visible={this.state.showSelect}
            closeModal={() => this.setState({ showSelect: false })}
          />
        )}
        <Modal
          title="注意（非常重要）"
          visible={gapyearModalVisible}
          wrapClassName="gapyearModalWrap"
          width="720px"
          onCancel={this.handleGapyearCanel}
          footer={
            <div className="gapyearModalFooter">
                <>
                {gapyearTips && (<span>
                  <Icon type="exclamation-circle" />
                  连续两段教育经历间存在 1 年以上空档期
                </span>)}
                {(gapyearTips && this.state.repeatedEducationFlag) && <br/>}
                {this.state.repeatedEducationFlag&&<span>
                  <Icon type="exclamation-circle" />
                  {`“${deucationInfosES}”下存在两段教育经历`}
                </span>}
                </>
              <Button onClick={this.handleGapyearCanel}>取消</Button>
              <Button onClick={this.handleGapyearOk} type="danger">
                确认提交
              </Button>
            </div>
          }
        >
          <div>
            <div className="tips">
              <Icon style={{ color: "#FBB731" }} type="exclamation-circle" />
              <div>
                京东各人才项目，对毕业时间均有明确要求，
                <span
                  onClick={() => {
                    window.open(
                      "https://campus.jd.com/home#/talentProject",
                      "_blank"
                    );
                  }}
                >
                  详见人才项目
                </span>
                ；国内外高校均以毕业证书注明的毕业时间为准，毕业时间将影响录用资格审核结果，请填写准确。
              </div>
              {/* 请确认你填写的教育经历是否准确无误，提交后将
                        <span>无法修改</span>
                        。是否确认提交 */}
            </div>
            <Table
              dataSource={educationInfos}
              columns={gapyearColumns}
              pagination={false}
            />
          </div>
        </Modal>
        <Captcha ref={this.captchaComponentRef} onSuccess={this.checkCaptchaSuccess} params={{
          idNo: this.props.form.getFieldValue('idNo'),
          name: this.props.form.getFieldValue('name'),
          idType: this.props.form.getFieldValue('idType')
        }} />
      </div>
    );
  }
}

const ResumeForm = Form.create()(Resume);
export default ResumeForm;

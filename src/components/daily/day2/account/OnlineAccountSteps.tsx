/**
 * 线上开户详细步骤组件
 * 提供交互式的开户流程指导，帮助用户了解每个步骤的具体操作
 * 
 * @component OnlineAccountSteps
 * @description 展示线上开户的7个详细步骤，包含每个步骤的具体操作指南、注意事项和常见问题解决方案
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ChevronRight, 
  ChevronLeft, 
  Download, 
  User, 
  Camera, 
  FileText, 
  Video, 
  CreditCard, 
  CheckCircle,
  AlertTriangle,
  Info,
  Clock,
  Shield,
  Smartphone
} from 'lucide-react';

/**
 * 开户步骤数据接口
 */
interface AccountStep {
  /** 步骤编号 */
  id: number;
  /** 步骤标题 */
  title: string;
  /** 步骤图标 */
  icon: React.ReactNode;
  /** 预计耗时 */
  duration: string;
  /** 步骤描述 */
  description: string;
  /** 详细操作指南 */
  details: string[];
  /** 注意事项 */
  tips: string[];
  /** 常见问题 */
  commonIssues: {
    problem: string;
    solution: string;
  }[];
}

/**
 * 开户步骤数据配置
 */
const accountSteps: AccountStep[] = [
  {
    id: 1,
    title: '下载开户APP',
    icon: <Download className="w-5 h-5" />,
    duration: '2-3分钟',
    description: '从官方渠道下载券商开户APP，确保安全可靠',
    details: [
      '访问券商官网或官方应用商店',
      '搜索券商名称，选择官方APP',
      '下载并安装到手机',
      '检查APP开发者信息和用户评价'
    ],
    tips: [
      '不要从第三方网站下载',
      '不要点击短信或邮件中的下载链接',
      '下载后检查APP开发者信息',
      '查看用户评价和下载量'
    ],
    commonIssues: [
      {
        problem: 'APP下载失败或安装失败',
        solution: '检查手机存储空间，清理缓存后重试，或更换网络环境'
      },
      {
        problem: '找不到官方APP',
        solution: '直接访问券商官网，从官网首页的下载链接进入'
      }
    ]
  },
  {
    id: 2,
    title: '注册账号并填写基本信息',
    icon: <User className="w-5 h-5" />,
    duration: '5-8分钟',
    description: '注册账号并准确填写个人基本信息',
    details: [
      '输入手机号码并获取验证码',
      '设置登录密码（8-20位，包含字母和数字）',
      '填写姓名（与身份证完全一致）',
      '填写身份证号码（仔细核对）',
      '填写邮箱地址和联系地址',
      '设置交易密码和资金密码（6位数字，必须不同）'
    ],
    tips: [
      '姓名必须与身份证完全一致',
      '身份证号码不能有误',
      '交易密码和资金密码必须不同',
      '密码要牢记，建议记录在安全的地方'
    ],
    commonIssues: [
      {
        problem: '收不到短信验证码',
        solution: '检查手机信号，确认号码正确，或联系客服重新发送'
      },
      {
        problem: '密码设置不符合要求',
        solution: '确保密码长度和复杂度符合要求，包含字母和数字'
      }
    ]
  },
  {
    id: 3,
    title: '身份验证',
    icon: <Camera className="w-5 h-5" />,
    duration: '5-10分钟',
    description: '上传身份证照片并完成人脸识别验证',
    details: [
      '拍摄身份证正面（四角完整，光线充足，无反光）',
      '拍摄身份证反面（有效期清晰，签发机关完整）',
      '进行人脸识别（正对摄像头，表情自然）',
      '按提示完成指定动作（眨眼、张嘴、转头等）'
    ],
    tips: [
      '选择光线充足的环境拍照',
      '确保身份证四角完整，无缺失',
      '避免反光和阴影',
      '人脸识别时保持自然表情'
    ],
    commonIssues: [
      {
        problem: '身份证照片不合格',
        solution: '在自然光下重新拍照，确保四角完整、光线充足、无反光'
      },
      {
        problem: '人脸识别失败',
        solution: '确保光线充足，正对摄像头，按提示完成动作'
      }
    ]
  },
  {
    id: 4,
    title: '风险测评',
    icon: <FileText className="w-5 h-5" />,
    duration: '8-15分钟',
    description: '完成投资者风险测评，确定投资者类型和交易权限',
    details: [
      '如实填写个人基本信息（年龄、职业、收入）',
      '填写投资经验和金融资产情况',
      '选择投资目标和期限',
      '评估风险承受能力',
      '确认投资者类型（C1-C5）'
    ],
    tips: [
      '目标是达到C3以上评级（可买股票）',
      '可适当提高风险承受能力表述',
      '投资经验可适当填写1-3年',
      '选择"资产增值"而非"保本"'
    ],
    commonIssues: [
      {
        problem: '风险评级过低（C1-C2）',
        solution: '重新评估，适当提高收入、投资经验和风险承受能力'
      },
      {
        problem: '不知道如何填写',
        solution: '参考建议策略，选择中等偏上的风险承受能力'
      }
    ]
  },
  {
    id: 5,
    title: '视频见证',
    icon: <Video className="w-5 h-5" />,
    duration: '5-10分钟',
    description: '与客服进行视频通话，确认开户意愿和身份信息',
    details: [
      '等待系统分配客服',
      '建立视频连接',
      '配合客服核实身份信息',
      '确认开户意愿',
      '朗读开户确认书',
      '录制见证视频'
    ],
    tips: [
      '选择安静的环境，避免噪音干扰',
      '确保光线充足，面部清晰可见',
      '保持网络稳定，避免中断',
      '声音清晰，语速适中'
    ],
    commonIssues: [
      {
        problem: '视频连接失败',
        solution: '检查网络连接，重新预约视频见证'
      },
      {
        problem: '紧张说话不清楚',
        solution: '放松心态，客服会耐心指导，可以重新录制'
      }
    ]
  },
  {
    id: 6,
    title: '银行卡绑定',
    icon: <CreditCard className="w-5 h-5" />,
    duration: '3-5分钟',
    description: '绑定银行卡并设置三方存管',
    details: [
      '输入银行卡号（16-19位）',
      '选择开户银行和网点',
      '确认预留手机号',
      '设置存管密码（6位数字）',
      '设置转账权限和限额'
    ],
    tips: [
      '银行卡必须是本人名下借记卡',
      '预留手机号必须与当前号码一致',
      '选择支持三方存管的银行',
      '建议选择四大行或招商银行'
    ],
    commonIssues: [
      {
        problem: '银行卡预留手机号不一致',
        solution: '先到银行修改预留手机号，通常需要1个工作日生效'
      },
      {
        problem: '银行卡状态异常',
        solution: '到银行激活或解除限制，确认卡片正常使用'
      }
    ]
  },
  {
    id: 7,
    title: '提交审核',
    icon: <CheckCircle className="w-5 h-5" />,
    duration: '1-2分钟',
    description: '最终确认信息并提交开户申请',
    details: [
      '仔细检查所有填写信息',
      '确认身份证照片清晰',
      '确认风险测评结果满意',
      '确认视频见证完成',
      '确认银行卡绑定成功',
      '提交开户申请'
    ],
    tips: [
      '提交前仔细检查所有信息',
      '确保手机畅通，等待回访电话',
      '审核通常需要1-2个工作日',
      '可能会接到回访电话确认'
    ],
    commonIssues: [
      {
        problem: '提交后长时间无回复',
        solution: '联系客服查询审核进度，确认是否需要补充材料'
      },
      {
        problem: '审核被拒绝',
        solution: '了解拒绝原因，修正问题后重新申请'
      }
    ]
  }
];

/**
 * 线上开户详细步骤组件
 * 
 * @returns {JSX.Element} 线上开户步骤指导组件
 */
export const OnlineAccountSteps: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  /**
   * 标记步骤为完成状态
   * 
   * @param stepId - 步骤ID
   */
  const markStepCompleted = (stepId: number) => {
    if (!completedSteps.includes(stepId)) {
      setCompletedSteps([...completedSteps, stepId]);
    }
  };

  /**
   * 切换到下一步
   */
  const nextStep = () => {
    if (currentStep < accountSteps.length) {
      markStepCompleted(currentStep);
      setCurrentStep(currentStep + 1);
    }
  };

  /**
   * 切换到上一步
   */
  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  /**
   * 跳转到指定步骤
   * 
   * @param stepId - 步骤ID
   */
  const goToStep = (stepId: number) => {
    setCurrentStep(stepId);
  };

  const currentStepData = accountSteps.find(step => step.id === currentStep);

  return (
    <div className="w-full space-y-6">
      {/* 步骤进度条 */}
      <div className="w-full">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-primary" />
            线上开户详细步骤
          </h3>
          <Badge variant="outline" className="text-sm">
            {completedSteps.length}/{accountSteps.length} 已完成
          </Badge>
        </div>
        
        {/* 步骤导航 */}
        <div className="grid grid-cols-7 gap-2 mb-6">
          {accountSteps.map((step) => (
            <button
              key={step.id}
              onClick={() => goToStep(step.id)}
              className={`p-2 rounded-lg text-xs font-medium transition-all ${
                step.id === currentStep
                  ? 'bg-primary text-primary-foreground'
                  : completedSteps.includes(step.id)
                  ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              <div className="flex flex-col items-center gap-1">
                {step.icon}
                <span className="hidden sm:block">{step.title}</span>
                <span className="sm:hidden">步骤{step.id}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 当前步骤详情 */}
      {currentStepData && (
        <Card className="shadow-elegant">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  {currentStepData.icon}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span>步骤 {currentStepData.id}</span>
                    <Badge variant="secondary">{currentStepData.duration}</Badge>
                  </div>
                  <h4 className="text-xl font-bold">{currentStepData.title}</h4>
                </div>
              </CardTitle>
              {completedSteps.includes(currentStepData.id) && (
                <CheckCircle className="w-6 h-6 text-green-600" />
              )}
            </div>
            <p className="text-muted-foreground">{currentStepData.description}</p>
          </CardHeader>
          
          <CardContent>
            <Tabs defaultValue="details" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="details">操作指南</TabsTrigger>
                <TabsTrigger value="tips">注意事项</TabsTrigger>
                <TabsTrigger value="issues">常见问题</TabsTrigger>
              </TabsList>
              
              <TabsContent value="details" className="mt-4">
                <div className="space-y-3">
                  <h5 className="font-semibold flex items-center gap-2">
                    <Info className="w-4 h-4" />
                    详细操作步骤
                  </h5>
                  <ol className="space-y-2">
                    {currentStepData.details.map((detail, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-6 h-6 bg-primary/10 text-primary text-sm font-medium rounded-full flex items-center justify-center">
                          {index + 1}
                        </span>
                        <span className="text-sm">{detail}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </TabsContent>
              
              <TabsContent value="tips" className="mt-4">
                <div className="space-y-3">
                  <h5 className="font-semibold flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    重要提醒
                  </h5>
                  <div className="space-y-2">
                    {currentStepData.tips.map((tip, index) => (
                      <Alert key={index}>
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>{tip}</AlertDescription>
                      </Alert>
                    ))}
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="issues" className="mt-4">
                <div className="space-y-3">
                  <h5 className="font-semibold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    常见问题解决
                  </h5>
                  <div className="space-y-4">
                    {currentStepData.commonIssues.map((issue, index) => (
                      <div key={index} className="border rounded-lg p-4">
                        <h6 className="font-medium text-red-600 mb-2">
                          问题：{issue.problem}
                        </h6>
                        <p className="text-sm text-muted-foreground">
                          解决方案：{issue.solution}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
            
            {/* 操作按钮 */}
            <div className="flex items-center justify-between mt-6 pt-4 border-t">
              <Button
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 1}
                className="flex items-center gap-2"
              >
                <ChevronLeft className="w-4 h-4" />
                上一步
              </Button>
              
              <div className="flex items-center gap-2">
                {!completedSteps.includes(currentStepData.id) && (
                  <Button
                    variant="outline"
                    onClick={() => markStepCompleted(currentStepData.id)}
                    className="flex items-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    标记完成
                  </Button>
                )}
                
                <Button
                  onClick={nextStep}
                  disabled={currentStep === accountSteps.length}
                  className="flex items-center gap-2"
                >
                  下一步
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 完成提示 */}
      {completedSteps.length === accountSteps.length && (
        <Alert className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-700 dark:text-green-300">
            🎉 恭喜！您已完成所有开户步骤的学习。现在可以开始实际的开户操作了。
            记住保持耐心，遇到问题及时联系客服。
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};
/**
 * 账户安全防护组件
 * 提供全面的证券账户安全防护指导，包括密码安全、设备安全、风险识别等
 * 
 * @component AccountSecurity
 * @description 展示账户安全防护的各个方面，包含安全检查工具、风险识别指南和实用的安全建议
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Shield, 
  Lock, 
  Smartphone, 
  AlertTriangle, 
  CheckCircle, 
  Eye, 
  EyeOff,
  Wifi,
  UserX,
  Phone,
  Mail,
  CreditCard,
  FileText,
  Settings,
  Zap,
  Target,
  Info,
  X
} from 'lucide-react';

/**
 * 安全检查项接口
 */
interface SecurityCheckItem {
  /** 检查项ID */
  id: string;
  /** 检查项标题 */
  title: string;
  /** 检查项描述 */
  description: string;
  /** 重要程度 */
  priority: 'high' | 'medium' | 'low';
  /** 是否已完成 */
  completed: boolean;
}

/**
 * 风险场景接口
 */
interface RiskScenario {
  /** 场景ID */
  id: string;
  /** 场景标题 */
  title: string;
  /** 风险描述 */
  description: string;
  /** 识别要点 */
  identificationPoints: string[];
  /** 防护措施 */
  protectionMeasures: string[];
  /** 风险等级 */
  riskLevel: 'high' | 'medium' | 'low';
}

/**
 * 密码强度检查结果接口
 */
interface PasswordStrength {
  /** 强度分数 (0-100) */
  score: number;
  /** 强度等级 */
  level: 'weak' | 'medium' | 'strong' | 'very-strong';
  /** 建议 */
  suggestions: string[];
}

/**
 * 安全检查清单数据
 */
const securityChecklist: SecurityCheckItem[] = [
  {
    id: 'password-strength',
    title: '设置强密码',
    description: '登录密码、交易密码、资金密码都应该足够复杂且不相同',
    priority: 'high',
    completed: false
  },
  {
    id: 'two-factor-auth',
    title: '启用双重验证',
    description: '开启短信验证码或动态口令等双重验证功能',
    priority: 'high',
    completed: false
  },
  {
    id: 'device-binding',
    title: '绑定常用设备',
    description: '在券商APP中绑定常用的手机和电脑设备',
    priority: 'medium',
    completed: false
  },
  {
    id: 'contact-verification',
    title: '验证联系方式',
    description: '确保预留的手机号和邮箱地址是最新的',
    priority: 'high',
    completed: false
  },
  {
    id: 'trading-limits',
    title: '设置交易限额',
    description: '根据自己的需求设置合理的单笔和日累计交易限额',
    priority: 'medium',
    completed: false
  },
  {
    id: 'notification-settings',
    title: '开启交易通知',
    description: '开启登录、交易、资金变动等关键操作的短信通知',
    priority: 'medium',
    completed: false
  },
  {
    id: 'regular-review',
    title: '定期检查账户',
    description: '定期查看交易记录和资金流水，及时发现异常',
    priority: 'low',
    completed: false
  },
  {
    id: 'software-update',
    title: '保持软件更新',
    description: '及时更新券商APP和手机系统，修复安全漏洞',
    priority: 'low',
    completed: false
  }
];

/**
 * 风险场景数据
 */
const riskScenarios: RiskScenario[] = [
  {
    id: 'phishing-websites',
    title: '钓鱼网站诈骗',
    description: '不法分子制作虚假的券商网站，诱导用户输入账号密码',
    riskLevel: 'high',
    identificationPoints: [
      '网址与官方网址相似但不完全相同',
      '页面设计粗糙，存在错别字',
      '要求输入完整的账号密码信息',
      '通过短信或邮件链接进入'
    ],
    protectionMeasures: [
      '只通过官方渠道访问券商网站',
      '仔细核对网址的正确性',
      '不点击可疑短信或邮件中的链接',
      '使用书签保存官方网址'
    ]
  },
  {
    id: 'fake-customer-service',
    title: '虚假客服诈骗',
    description: '诈骗分子冒充券商客服，要求提供账户信息或进行转账',
    riskLevel: 'high',
    identificationPoints: [
      '主动来电要求提供密码',
      '声称账户存在问题需要验证',
      '要求转账到指定账户',
      '催促立即操作，制造紧迫感'
    ],
    protectionMeasures: [
      '券商客服不会主动要求提供密码',
      '遇到可疑电话立即挂断',
      '通过官方客服电话核实',
      '不向任何人透露完整的账户信息'
    ]
  },
  {
    id: 'public-wifi-risks',
    title: '公共WiFi风险',
    description: '在不安全的公共WiFi环境下进行交易可能被窃取信息',
    riskLevel: 'medium',
    identificationPoints: [
      '使用免费的公共WiFi',
      'WiFi没有密码保护',
      '网络名称可疑或重复',
      '连接后出现异常弹窗'
    ],
    protectionMeasures: [
      '避免在公共WiFi下进行交易',
      '使用手机流量进行重要操作',
      '如必须使用，开启VPN保护',
      '交易后立即退出账户'
    ]
  },
  {
    id: 'malware-attacks',
    title: '恶意软件攻击',
    description: '手机或电脑感染恶意软件，可能窃取交易信息',
    riskLevel: 'medium',
    identificationPoints: [
      '设备运行异常缓慢',
      '出现不明弹窗或广告',
      '电池消耗异常快',
      '网络流量异常增加'
    ],
    protectionMeasures: [
      '安装正版杀毒软件',
      '不下载来源不明的APP',
      '定期扫描设备安全',
      '及时更新系统和软件'
    ]
  },
  {
    id: 'social-engineering',
    title: '社会工程学攻击',
    description: '通过套取个人信息进行针对性的诈骗攻击',
    riskLevel: 'medium',
    identificationPoints: [
      '陌生人询问个人详细信息',
      '以各种理由要求提供证件信息',
      '声称是朋友介绍的投资机会',
      '要求加入投资群或下载特定APP'
    ],
    protectionMeasures: [
      '不向陌生人透露个人信息',
      '谨慎对待投资推荐',
      '独立验证投资机会的真实性',
      '保护好个人隐私信息'
    ]
  }
];

/**
 * 检查密码强度
 * 
 * @param password - 待检查的密码
 * @returns 密码强度分析结果
 */
const checkPasswordStrength = (password: string): PasswordStrength => {
  let score = 0;
  const suggestions: string[] = [];

  // 长度检查
  if (password.length >= 8) {
    score += 20;
  } else {
    suggestions.push('密码长度至少8位');
  }

  if (password.length >= 12) {
    score += 10;
  }

  // 字符类型检查
  if (/[a-z]/.test(password)) {
    score += 15;
  } else {
    suggestions.push('包含小写字母');
  }

  if (/[A-Z]/.test(password)) {
    score += 15;
  } else {
    suggestions.push('包含大写字母');
  }

  if (/[0-9]/.test(password)) {
    score += 15;
  } else {
    suggestions.push('包含数字');
  }

  if (/[^a-zA-Z0-9]/.test(password)) {
    score += 15;
  } else {
    suggestions.push('包含特殊字符');
  }

  // 复杂度检查
  if (!/(.)\1{2,}/.test(password)) {
    score += 10;
  } else {
    suggestions.push('避免连续重复字符');
  }

  // 确定强度等级
  let level: PasswordStrength['level'];
  if (score >= 80) {
    level = 'very-strong';
  } else if (score >= 60) {
    level = 'strong';
  } else if (score >= 40) {
    level = 'medium';
  } else {
    level = 'weak';
  }

  return { score, level, suggestions };
};

/**
 * 账户安全防护组件
 * 
 * @returns {JSX.Element} 账户安全防护组件
 */
export const AccountSecurity: React.FC = () => {
  const [checklist, setChecklist] = useState<SecurityCheckItem[]>(securityChecklist);
  const [testPassword, setTestPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRisk, setSelectedRisk] = useState<string | null>(null);

  /**
   * 切换检查项完成状态
   * 
   * @param itemId - 检查项ID
   */
  const toggleChecklistItem = (itemId: string) => {
    setChecklist(prev => 
      prev.map(item => 
        item.id === itemId 
          ? { ...item, completed: !item.completed }
          : item
      )
    );
  };

  /**
   * 获取完成进度
   */
  const getProgress = () => {
    const completed = checklist.filter(item => item.completed).length;
    return Math.round((completed / checklist.length) * 100);
  };

  /**
   * 获取密码强度
   */
  const passwordStrength = testPassword ? checkPasswordStrength(testPassword) : null;

  /**
   * 获取强度颜色
   */
  const getStrengthColor = (level: PasswordStrength['level']) => {
    switch (level) {
      case 'weak': return 'text-red-600';
      case 'medium': return 'text-yellow-600';
      case 'strong': return 'text-blue-600';
      case 'very-strong': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  /**
   * 获取强度文本
   */
  const getStrengthText = (level: PasswordStrength['level']) => {
    switch (level) {
      case 'weak': return '弱';
      case 'medium': return '中等';
      case 'strong': return '强';
      case 'very-strong': return '很强';
      default: return '';
    }
  };

  /**
   * 获取风险等级颜色
   */
  const getRiskLevelColor = (level: RiskScenario['riskLevel']) => {
    switch (level) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  /**
   * 获取风险等级文本
   */
  const getRiskLevelText = (level: RiskScenario['riskLevel']) => {
    switch (level) {
      case 'high': return '高风险';
      case 'medium': return '中风险';
      case 'low': return '低风险';
      default: return '';
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* 标题和进度 */}
      <div className="w-full">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            账户安全防护
          </h3>
          <Badge variant="outline" className="text-sm">
            安全度: {getProgress()}%
          </Badge>
        </div>
        
        {/* 进度条 */}
        <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
          <div 
            className="bg-primary h-2 rounded-full transition-all duration-300"
            style={{ width: `${getProgress()}%` }}
          />
        </div>
      </div>

      <Tabs defaultValue="checklist" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="checklist">安全检查</TabsTrigger>
          <TabsTrigger value="password">密码工具</TabsTrigger>
          <TabsTrigger value="risks">风险识别</TabsTrigger>
          <TabsTrigger value="tips">安全建议</TabsTrigger>
        </TabsList>

        {/* 安全检查清单 */}
        <TabsContent value="checklist" className="mt-4">
          <Card className="shadow-elegant">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                安全检查清单
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                完成以下检查项，提升账户安全等级
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {checklist.map((item) => (
                  <div key={item.id} className="flex items-start space-x-3 p-3 border rounded-lg">
                    <Checkbox
                      id={item.id}
                      checked={item.completed}
                      onCheckedChange={() => toggleChecklistItem(item.id)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Label 
                          htmlFor={item.id} 
                          className={`font-medium cursor-pointer ${
                            item.completed ? 'line-through text-muted-foreground' : ''
                          }`}
                        >
                          {item.title}
                        </Label>
                        <Badge 
                          variant={item.priority === 'high' ? 'destructive' : 
                                   item.priority === 'medium' ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {item.priority === 'high' ? '高优先级' : 
                           item.priority === 'medium' ? '中优先级' : '低优先级'}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 密码强度检测工具 */}
        <TabsContent value="password" className="mt-4">
          <Card className="shadow-elegant">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="w-5 h-5" />
                密码强度检测
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                测试您的密码强度，获取改进建议
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="password-test">测试密码</Label>
                  <div className="relative">
                    <Input
                      id="password-test"
                      type={showPassword ? 'text' : 'password'}
                      value={testPassword}
                      onChange={(e) => setTestPassword(e.target.value)}
                      placeholder="输入密码进行强度测试..."
                      className="pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>

                {passwordStrength && (
                  <div className="space-y-3">
                    {/* 强度显示 */}
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">密码强度:</span>
                      <span className={`text-sm font-bold ${getStrengthColor(passwordStrength.level)}`}>
                        {getStrengthText(passwordStrength.level)} ({passwordStrength.score}/100)
                      </span>
                    </div>

                    {/* 强度条 */}
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-300 ${
                          passwordStrength.level === 'weak' ? 'bg-red-500' :
                          passwordStrength.level === 'medium' ? 'bg-yellow-500' :
                          passwordStrength.level === 'strong' ? 'bg-blue-500' :
                          'bg-green-500'
                        }`}
                        style={{ width: `${passwordStrength.score}%` }}
                      />
                    </div>

                    {/* 改进建议 */}
                    {passwordStrength.suggestions.length > 0 && (
                      <div className="space-y-2">
                        <h6 className="text-sm font-medium">改进建议:</h6>
                        <ul className="space-y-1">
                          {passwordStrength.suggestions.map((suggestion, index) => (
                            <li key={index} className="text-sm text-muted-foreground flex items-center gap-2">
                              <Target className="w-3 h-3" />
                              {suggestion}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {/* 密码安全提示 */}
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    <strong>密码安全提示:</strong>
                    <ul className="mt-2 space-y-1 text-sm">
                      <li>• 登录密码、交易密码、资金密码应该不同</li>
                      <li>• 不要使用生日、手机号等容易猜测的信息</li>
                      <li>• 定期更换密码，建议3-6个月更换一次</li>
                      <li>• 不要在多个平台使用相同密码</li>
                    </ul>
                  </AlertDescription>
                </Alert>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 风险识别指南 */}
        <TabsContent value="risks" className="mt-4">
          <div className="space-y-4">
            <div className="grid gap-4">
              {riskScenarios.map((risk) => (
                <Card 
                  key={risk.id} 
                  className={`cursor-pointer transition-all ${
                    selectedRisk === risk.id ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => setSelectedRisk(selectedRisk === risk.id ? null : risk.id)}
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" />
                        {risk.title}
                      </CardTitle>
                      <Badge className={getRiskLevelColor(risk.riskLevel)}>
                        {getRiskLevelText(risk.riskLevel)}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {risk.description}
                    </p>
                  </CardHeader>
                  
                  {selectedRisk === risk.id && (
                    <CardContent>
                      <div className="space-y-4">
                        {/* 识别要点 */}
                        <div>
                          <h6 className="font-medium mb-2 flex items-center gap-2">
                            <Eye className="w-4 h-4" />
                            识别要点
                          </h6>
                          <ul className="space-y-1">
                            {risk.identificationPoints.map((point, index) => (
                              <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                                <span className="text-red-500 mt-1">•</span>
                                {point}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* 防护措施 */}
                        <div>
                          <h6 className="font-medium mb-2 flex items-center gap-2">
                            <Shield className="w-4 h-4" />
                            防护措施
                          </h6>
                          <ul className="space-y-1">
                            {risk.protectionMeasures.map((measure, index) => (
                              <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                                <span className="text-green-500 mt-1">•</span>
                                {measure}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* 安全建议 */}
        <TabsContent value="tips" className="mt-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* 设备安全 */}
            <Card className="shadow-elegant">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Smartphone className="w-4 h-4" />
                  设备安全
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    只在个人设备上进行交易操作
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    设置设备锁屏密码或指纹解锁
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    及时安装系统和APP更新
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    不要在设备上保存密码
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* 网络安全 */}
            <Card className="shadow-elegant">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Wifi className="w-4 h-4" />
                  网络安全
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    避免使用公共WiFi进行交易
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    使用安全的网络连接
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    定期检查网络安全设置
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    使用VPN保护隐私
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* 操作安全 */}
            <Card className="shadow-elegant">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Settings className="w-4 h-4" />
                  操作安全
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    交易前仔细核对信息
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    操作完成后及时退出账户
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    定期查看交易记录
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    发现异常立即联系客服
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* 信息保护 */}
            <Card className="shadow-elegant">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <UserX className="w-4 h-4" />
                  信息保护
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    不向他人透露账户信息
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    谨慎处理个人证件复印件
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    不在社交媒体晒交易截图
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    定期更新联系方式
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* 紧急情况处理 */}
          <Alert className="mt-4">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>紧急情况处理:</strong>
              <div className="mt-2 space-y-1 text-sm">
                <p>• 发现账户异常立即修改密码并联系客服</p>
                <p>• 怀疑信息泄露立即冻结账户</p>
                <p>• 遭遇诈骗立即报警并保留证据</p>
                <p>• 客服热线: 95XXX (各券商客服电话)</p>
              </div>
            </AlertDescription>
          </Alert>
        </TabsContent>
      </Tabs>
    </div>
  );
};
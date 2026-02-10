import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  Database,
  ChevronRight, 
  Info, 
  FileText, 
  CheckCircle2, 
  Users, 
  Upload, 
  Settings, 
  Search,
  Eye,
  Send,
  ArrowRightLeft,
  Filter,
  Download,
  MoreHorizontal,
  Home,
  ChevronDown,
  MapPin,
  Bell,
  HelpCircle,
  Baby,
  Edit3,
  Plus,
  Trash2,
  Wallet,
  Clock, 
  FileCheck, 
  ShieldCheck,
  XCircle,
  ChevronLeft,
  AlertCircle,
  History,
  PieChart, 
  TrendingUp, 
  Activity,
  X 
} from 'lucide-react';

// === 模拟数据：上级活动配置的地理范围及下级选项 ===
const activityScope = {
  province: '浙江省',
  city: '杭州市',
  district: '余杭区'
};

const availableLocations = [
  {
    town: '径山镇',
    villages: ['径山村', '小古城村', '求是村', '前溪村', '绿景村']
  },
  {
    town: '黄湖镇',
    villages: ['青山村', '赐壁村', '清波村', '虎山村']
  },
  {
    town: '鸬鸟镇',
    villages: ['山沟沟村', '太平山村', '仙佰坑村', '雅城村']
  },
  {
    town: '百丈镇',
    villages: ['百丈村', '半山村', '溪口村', '泗溪村']
  }
];

// === 初始系统字段配置 ===
// configLocked: true 表示在配置端强制勾选，不可取消
const initialFields = [
  { id: 'type', label: '受益人类型', required: false, dynamicRequired: true, dependency: 'minors', type: 'system' }, 
  { id: 'name', label: '受益人姓名', required: true, type: 'system' },
  { id: 'id_card', label: '受益人身份证号', required: true, type: 'system' },
  { id: 'age', label: '受益人年龄', required: false, dynamicRequired: true, dependency: 'minors', type: 'system' },
  { id: 'province', label: '所属地区-省', required: true, type: 'system' },
  { id: 'city', label: '所属地区-市', required: true, type: 'system' },
  { id: 'district', label: '所属地区-区/县', required: true, type: 'system' },
  { id: 'tags', label: '受益人身份标签', required: true, colSpan: 2, isTagField: true, type: 'system' }, 
  
  // 监护人字段：依赖 minors, configLocked=true
  { id: 'guardian_name', label: '监护人姓名', required: false, configLocked: true, dependency: 'minors', type: 'system' },
  { id: 'guardian_id', label: '监护人身份证号', required: false, configLocked: true, dependency: 'minors', type: 'system' },
  
  // 代领人字段：configLocked=true
  { id: 'proxy_name', label: '代领人姓名', required: false, configLocked: true, type: 'system' },
  { id: 'proxy_id', label: '代领人身份证号', required: false, configLocked: true, type: 'system' },
  { id: 'proxy_rel', label: '代领人与受益人关系', required: false, configLocked: true, type: 'system' },
];

// === 扩展的模拟数据列表 ===
const mockDataList = [
  // 待审批 (Pending)
  { id: 101, village: '浙江省-杭州市-余杭区-径山村', applicant: '张伟 (村支书)', date: '2023-10-28', status: 'pending', count: 8, historyApprovedCount: 45, materials: ['申请表.pdf', '村委证明.jpg'] },
  { id: 102, village: '浙江省-杭州市-余杭区-黄湖村', applicant: '李四 (村支书)', date: '2023-10-28', status: 'pending', count: 5, historyApprovedCount: 12, materials: ['申请表.pdf'] },
  { id: 103, village: '浙江省-杭州市-余杭区-鸬鸟村', applicant: '王五 (村支书)', date: '2023-10-29', status: 'pending', count: 12, historyApprovedCount: 88, materials: ['申请表.pdf', '公示照.jpg'] },
  { id: 104, village: '浙江省-杭州市-余杭区-百丈村', applicant: '赵六 (村支书)', date: '2023-10-29', status: 'pending', count: 3, historyApprovedCount: 0, materials: ['申请表.pdf'] },
  { id: 105, village: '浙江省-杭州市-余杭区-仙佰坑村', applicant: '钱七 (村支书)', date: '2023-10-30', status: 'pending', count: 7, historyApprovedCount: 23, materials: ['申请表.pdf'] },
  { id: 106, village: '浙江省-杭州市-余杭区-雅城村', applicant: '孙八 (村支书)', date: '2023-10-30', status: 'pending', count: 9, historyApprovedCount: 31, materials: ['申请表.pdf'] },

  // 已通过 (Approved)
  { id: 1, village: '浙江省-杭州市-余杭区-径山村', applicant: '张伟 (村支书)', date: '2023-10-24', status: 'approved', count: 8, historyApprovedCount: 45 },
  { id: 5, village: '浙江省-绍兴市-柯桥区-棠棣村', applicant: '陈明 (村支书)', date: '2023-10-27', status: 'approved', count: 15, historyApprovedCount: 102 },

  // 公示投票 (Voting)
  { id: 2, village: '浙江省-嘉兴市-南湖区-凤桥村', applicant: '李秀英 (村两委)', date: '2023-10-25', status: 'voting', count: 12, votes: 45, historyApprovedCount: 56 },
  { id: 4, village: '浙江省-杭州市-萧山区-梅林村', applicant: '赵丽 (村两委)', date: '2023-10-26', status: 'voting', count: 5, votes: 20, historyApprovedCount: 18 },

  // 已驳回 (Rejected)
  { id: 3, village: '浙江省-湖州市-安吉县-余村', applicant: '王强 (村支书)', date: '2023-10-23', status: 'rejected', reason: '证明材料缺失，请补充村委盖章文件', count: 6, historyApprovedCount: 67 },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('config'); // 'config' | 'data'
  
  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800 flex flex-col">
      {/* === 顶部导航栏 === */}
      <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6 sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">善</span>
          </div>
          <span className="font-bold text-gray-900 text-lg tracking-tight">数字关爱平台</span>
          <div className="h-6 w-px bg-gray-200 mx-2"></div>
          <span className="text-sm text-gray-500 font-medium">活动管理后台</span>
        </div>

        <div className="flex items-center gap-6">
          <button className="text-gray-500 hover:text-gray-700 relative">
            <Bell size={20} />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          <div className="flex items-center gap-3 pl-6 border-l border-gray-100">
            <div className="flex flex-col items-end">
              <span className="text-sm font-medium text-gray-900">管理员</span>
              <span className="text-xs text-gray-400">admin@example.com</span>
            </div>
            <div className="w-9 h-9 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-500 font-bold text-sm">
              Ad
            </div>
          </div>
        </div>
      </header>

      {/* === 主内容区域 === */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-8">
        {/* 页面头部 & 导航 Tabs */}
        <div className="mb-6">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <Home size={14} />
            <ChevronRight size={14} />
            <span>活动管理</span>
            <ChevronRight size={14} />
            <span className="text-gray-900 font-medium">乡村村委报名板块</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-200 pb-0">
            <div className="mb-2">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">乡村村委报名板块</h1>
              <p className="text-sm text-gray-500">配置村委报名的规则、范围及审核管理</p>
            </div>
            
            <div className="flex gap-8 -mb-px">
              <button 
                onClick={() => setActiveTab('config')}
                className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                  activeTab === 'config' 
                    ? 'border-blue-600 text-blue-600' 
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <LayoutDashboard size={16} />
                配置中心
              </button>
              <button 
                onClick={() => setActiveTab('data')}
                className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                  activeTab === 'data' 
                    ? 'border-blue-600 text-blue-600' 
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Database size={16} />
                审批管理台
              </button>
            </div>
          </div>
        </div>

        {/* 内容容器 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 min-h-[600px]">
          {activeTab === 'config' ? <ConfigPanelPC /> : <DataManagementPanelPC />}
        </div>
      </main>
    </div>
  );
}

// === PC 端配置面板 (包含编辑态和详情态) ===
function ConfigPanelPC() {
  const [viewMode, setViewMode] = useState('edit'); 
  const [auditStatus, setAuditStatus] = useState('pending'); 
  const [minLimit, setMinLimit] = useState(0); 
  const [maxLimit, setMaxLimit] = useState(30); 
  const [pushEnabled, setPushEnabled] = useState(true);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [parentBudget, setParentBudget] = useState(50000); 
  const [budget, setBudget] = useState(50000); 
  const [supportMinors, setSupportMinors] = useState(false);
  const [identityTags, setIdentityTags] = useState("女性群体、老人群体、儿童群体、灾害困境人群、残障群体、疾患群体、低收入群体、外来务工困难群体、志愿者");
  const [fields, setFields] = useState(initialFields);
  const [selectedFieldIds, setSelectedFieldIds] = useState(() => new Set(initialFields.map(f => f.id)));
  
  // 地理范围相关状态
  const [selectedScopes, setSelectedScopes] = useState([]); 
  const [currentTown, setCurrentTown] = useState('');
  const [currentVillages, setCurrentVillages] = useState([]);
  
  // 下拉框打开状态管理
  const [isVillageDropdownOpen, setIsVillageDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // 点击外部关闭下拉框
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsVillageDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef]);

  // 获取当前选中镇的可选村列表
  const townVillagesOptions = currentTown === 'ALL' 
    ? [] 
    : (availableLocations.find(l => l.town === currentTown)?.villages || []);

  const addScope = () => {
    if (!currentTown) return;
    if (currentTown !== 'ALL' && currentVillages.length === 0) return;

    const newScope = {
      town: currentTown,
      villages: currentTown === 'ALL' ? ['ALL'] : (currentVillages.includes('ALL') ? ['ALL'] : [...currentVillages])
    };

    const existingIndex = selectedScopes.findIndex(s => s.town === currentTown);
    if (existingIndex >= 0) {
      const updated = [...selectedScopes];
      updated[existingIndex] = newScope;
      setSelectedScopes(updated);
    } else {
      setSelectedScopes([...selectedScopes, newScope]);
    }
    
    setCurrentTown('');
    setCurrentVillages([]);
    setIsVillageDropdownOpen(false); // 关闭下拉框
  };

  const removeScope = (index) => {
    const newScopes = [...selectedScopes];
    newScopes.splice(index, 1);
    setSelectedScopes(newScopes);
  };

  const getAddressPreview = () => {
    if (selectedScopes.length === 0) return "尚未配置详细地址";
    return selectedScopes.map(scope => {
      const townStr = scope.town === 'ALL' ? '全部镇/街道' : scope.town;
      const villageStr = scope.villages.includes('ALL') ? '全部村/社区' : scope.villages.join('、');
      return `${townStr} [${villageStr}]`;
    }).join('； ');
  };

  const toggleField = (id) => {
    const newSet = new Set(selectedFieldIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedFieldIds(newSet);
  };

  const addCustomField = () => {
    const newId = `custom_${Date.now()}`;
    setFields([...fields, { id: newId, label: '', description: '', required: false, type: 'custom', colSpan: 1 }]);
    const newSet = new Set(selectedFieldIds);
    newSet.add(newId);
    setSelectedFieldIds(newSet);
  };

  const removeCustomField = (id) => {
    setFields(fields.filter(f => f.id !== id));
    const newSet = new Set(selectedFieldIds);
    newSet.delete(id);
    setSelectedFieldIds(newSet);
  };

  const updateCustomField = (id, key, value) => {
    setFields(fields.map(f => f.id === id ? { ...f, [key]: value } : f));
  };

  useEffect(() => {
    const newSelected = new Set(selectedFieldIds);
    fields.forEach((field) => {
      // 动态必填或强制锁定的字段自动勾选
      if (field.configLocked || field.required || (supportMinors && field.dynamicRequired)) {
        newSelected.add(field.id);
      }
      if (supportMinors && (field.id === 'guardian_name' || field.id === 'guardian_id')) {
        newSelected.add(field.id);
      }
    });
    setSelectedFieldIds(newSelected);
  }, [supportMinors]);

  const handleSubmit = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setShowSuccessModal(true);
      setViewMode('view');
      setAuditStatus('pending');
    }, 1500);
  };

  const ConfigDetailView = () => (
    <div className="p-8 max-w-5xl mx-auto animate-in fade-in duration-300 relative">
      <div className={`rounded-xl p-6 mb-8 flex items-start justify-between border ${auditStatus === 'pending' ? 'bg-orange-50 border-orange-100' : 'bg-green-50 border-green-100'}`}>
        <div className="flex gap-4">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${auditStatus === 'pending' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}>
            {auditStatus === 'pending' ? <Clock size={24} /> : <CheckCircle2 size={24} />}
          </div>
          <div>
            <h2 className={`text-lg font-bold mb-1 ${auditStatus === 'pending' ? 'text-orange-900' : 'text-green-900'}`}>
              {auditStatus === 'pending' ? '配置审核中' : '已发布并推送'}
            </h2>
            <p className={`text-sm ${auditStatus === 'pending' ? 'text-orange-700' : 'text-green-700'}`}>
              {auditStatus === 'pending' ? '您的活动配置已提交，平台管理员正在审核中，审核通过后将自动发布。' : '配置已审核通过，活动已成功发布至善治美平台及数字关爱平台B小程序。'}
            </p>
          </div>
        </div>
        <button onClick={() => setAuditStatus(auditStatus === 'pending' ? 'approved' : 'pending')} className="text-xs text-gray-400 hover:text-gray-600 underline">[Demo: 切换状态]</button>
      </div>

      <div className="space-y-10">
        <div className="grid grid-cols-2 gap-10">
          <DetailSection title="直达乡村地理范围">
            <div className="text-gray-900 font-medium text-lg mb-1">{activityScope.province} / {activityScope.city} / {activityScope.district}</div>
            <div className="flex flex-wrap gap-2 mb-3">
              {selectedScopes.length > 0 ? selectedScopes.map((scope, idx) => (
                <span key={idx} className="inline-flex items-center px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 text-sm border border-blue-100">
                  {scope.town === 'ALL' ? '全区所有镇' : scope.town} 
                  <span className="mx-1 text-blue-300">|</span> 
                  {scope.villages.includes('ALL') ? '所有村' : `${scope.villages.length}个村`}
                </span>
              )) : <span className="text-gray-400 text-sm">未配置具体范围</span>}
            </div>
            <div className="mt-2 flex items-center gap-2 text-sm text-gray-500">
              <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-600">预算配额</span>
              <span className="font-medium text-gray-900">¥{Number(budget).toLocaleString()}</span>
            </div>
          </DetailSection>
          <DetailSection title="报名配置">
            <div className="space-y-2">
              <div className="flex justify-between text-sm"><span className="text-gray-500">报名村委</span><span className="font-medium">村支书</span></div>
              <div className="flex justify-between text-sm"><span className="text-gray-500">未成年领取</span><span className="font-medium">{supportMinors ? '开启' : '关闭'}</span></div>
              <div className="flex justify-between text-sm"><span className="text-gray-500">人数限制</span><span className="font-medium">{minLimit}-{maxLimit}人/村</span></div>
            </div>
          </DetailSection>
        </div>
      </div>
      {auditStatus === 'pending' && (
        <div className="mt-12 flex justify-end">
          <button onClick={() => setViewMode('edit')} className="px-6 py-2 border border-gray-300 rounded-lg text-gray-600 text-sm font-medium hover:bg-gray-50">撤回修改</button>
        </div>
      )}
    </div>
  );

  if (viewMode === 'view') {
    return (
      <>
        <ConfigDetailView />
        {showSuccessModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md animate-in fade-in zoom-in duration-200 overflow-hidden">
              <div className="bg-green-50 p-6 flex flex-col items-center border-b border-green-100">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4"><CheckCircle2 size={32} className="text-green-600" /></div>
                <h3 className="text-xl font-bold text-gray-900">提交成功</h3>
              </div>
              <div className="p-6">
                <p className="text-sm text-gray-600 mb-6 text-center">活动配置已提交审核。</p>
                <button onClick={() => setShowSuccessModal(false)} className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700">查看配置详情</button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto animate-in fade-in duration-300">
      <div className="space-y-8">
        
        {/* 1. 地理范围 */}
        <div>
            <SectionHeader title="直达乡村地理范围" required />
            <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm space-y-4">
               {/* 上级范围 */}
               <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 p-3 rounded-lg border border-gray-100">
                <MapPin size={16} className="text-blue-600" />
                <span className="font-medium text-gray-700">当前行政区域：</span>
                <span className="font-bold text-gray-900 text-base">{activityScope.province} - {activityScope.city} - {activityScope.district}</span>
                <span className="ml-auto text-xs text-gray-400 flex items-center gap-1"><ShieldCheck size={12}/> 系统自动读取</span>
              </div>

              {/* 下级选择器 */}
              <div className="flex gap-4 items-end bg-blue-50/30 p-4 rounded-lg border border-blue-100/50">
                <div className="flex-1 relative">
                  <label className="text-xs font-bold text-gray-700 mb-1.5 block">镇 / 街道选择</label>
                  <div className="relative">
                    <select 
                      value={currentTown} 
                      onChange={(e) => { 
                        setCurrentTown(e.target.value); 
                        setCurrentVillages([]); 
                      }} 
                      className="w-full appearance-none bg-white border border-gray-300 px-3 py-2.5 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-200"
                    >
                      <option value="" disabled>请选择镇/街道</option>
                      <option value="ALL">全部镇/街道</option>
                      {availableLocations.map(loc => (<option key={loc.town} value={loc.town}>{loc.town}</option>))}
                    </select>
                    <ChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={16} />
                  </div>
                </div>

                <div className="flex-1 relative" ref={dropdownRef}>
                  <label className="text-xs font-bold text-gray-700 mb-1.5 block">村 / 社区选择 (可多选)</label>
                  {currentTown === 'ALL' ? (
                    <div className="w-full bg-gray-100 border border-gray-200 px-3 py-2.5 rounded-lg text-sm text-gray-500 cursor-not-allowed">
                      已包含辖区内所有村/社区
                    </div>
                  ) : (
                    <div className="relative group">
                      <button 
                        className="w-full text-left bg-white border border-gray-300 px-3 py-2.5 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-200 flex justify-between items-center"
                        onClick={() => setIsVillageDropdownOpen(!isVillageDropdownOpen)}
                      >
                        <span className="truncate">
                          {currentVillages.length === 0 ? "请选择村/社区" : (currentVillages.includes('ALL') ? "全部村/社区" : `已选 ${currentVillages.length} 个村`)}
                        </span>
                        <ChevronDown size={16} className="text-gray-400" />
                      </button>
                      {/* 下拉面板 */}
                      {isVillageDropdownOpen && (
                        <div className="absolute top-full left-0 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-20 max-h-48 overflow-y-auto p-2 animate-in fade-in slide-in-from-top-1 duration-100">
                          {currentTown ? (
                            <>
                              <label className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer">
                                <input 
                                  type="checkbox" 
                                  className="mr-2"
                                  checked={currentVillages.includes('ALL')}
                                  onChange={(e) => setCurrentVillages(e.target.checked ? ['ALL'] : [])}
                                />
                                <span className="text-sm font-medium">全部村/社区</span>
                              </label>
                              <div className="h-px bg-gray-100 my-1"></div>
                              {townVillagesOptions.map(v => (
                                <label key={v} className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer">
                                  <input 
                                    type="checkbox" 
                                    className="mr-2"
                                    checked={currentVillages.includes(v)}
                                    disabled={currentVillages.includes('ALL')}
                                    onChange={(e) => {
                                      if (e.target.checked) setCurrentVillages([...currentVillages, v]);
                                      else setCurrentVillages(currentVillages.filter(item => item !== v));
                                    }}
                                  />
                                  <span className={`text-sm ${currentVillages.includes('ALL') ? 'text-gray-400' : 'text-gray-700'}`}>{v}</span>
                                </label>
                              ))}
                            </>
                          ) : <div className="text-xs text-gray-400 p-2 text-center">请先选择镇</div>}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <button 
                  onClick={addScope}
                  disabled={!currentTown || (currentTown !== 'ALL' && currentVillages.length === 0)}
                  className="bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <Plus size={16} /> 添加范围
                </button>
              </div>

              {/* 已配置地址列表预览 */}
              <div className="mt-2 space-y-2">
                {selectedScopes.length === 0 ? (
                  <div className="text-center py-6 border-2 border-dashed border-gray-200 rounded-lg text-gray-400 text-sm bg-gray-50">
                    请在上方选择并添加具体的活动开展范围
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-3">
                    {selectedScopes.map((scope, index) => (
                      <div key={index} className="flex items-center gap-2 bg-white border border-blue-200 text-blue-800 px-3 py-2 rounded-lg shadow-sm text-sm animate-in zoom-in duration-200">
                        <MapPin size={14} className="text-blue-500" />
                        <span className="font-bold">{scope.town === 'ALL' ? '全区所有镇' : scope.town}</span>
                        <span className="text-blue-300 mx-1">|</span>
                        <span className="text-blue-600">
                          {scope.villages.includes('ALL') ? '全部村/社区' : scope.villages.join('、')}
                        </span>
                        <button onClick={() => removeScope(index)} className="ml-2 text-blue-400 hover:text-red-500">
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="pt-3 border-t border-gray-100 flex justify-between items-center text-xs text-gray-400">
                 <span>当前选择将作为本场活动的具体落地位置</span>
                 <div className="text-right max-w-md truncate" title={getAddressPreview()}>
                    预览：{getAddressPreview()}
                 </div>
              </div>
            </div>
        </div>

        {/* 2. 预算 */}
        <div>
            <SectionHeader title="直达乡村预算" required />
            <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-2.5 text-gray-500 text-sm">¥</span>
                    <input type="number" value={budget} onChange={(e) => { const val = parseFloat(e.target.value); if (!isNaN(val) && val >= 0 && val <= parentBudget) setBudget(val); else if (e.target.value === '') setBudget(''); }} className="w-full pl-8 pr-12 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none" />
                  </div>
                  <div className="text-sm text-gray-500 bg-gray-50 px-3 py-2 rounded border border-gray-100 flex items-center gap-2"><Wallet size={14} className="text-blue-500" /><span>上级预算: ¥{parentBudget.toLocaleString()}</span></div>
                </div>
            </div>
        </div>

        {/* 3. 报名范围 */}
        <div>
            <SectionHeader title="报名村委范围" sub="当前仅支持村支书" required />
            <div className="flex gap-4">
                <label className="flex-1 flex items-center gap-3 px-4 py-3 border rounded-lg bg-blue-50 border-blue-200 cursor-default shadow-sm bg-white"><input type="checkbox" checked readOnly className="accent-blue-600 w-4 h-4" /><span className="text-sm font-medium text-blue-800">村支书</span></label>
                <label className="flex-1 flex items-center gap-3 px-4 py-3 border rounded-lg bg-gray-50 border-gray-200 cursor-not-allowed opacity-60 bg-white"><input type="checkbox" disabled className="w-4 h-4" /><span className="text-sm font-medium text-gray-400">村两委 (暂未开放)</span></label>
            </div>
        </div>

        <hr className="border-gray-100" />

        {/* 4. 字段配置 */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-4">
            <SectionHeader title="待报名村民字段配置" sub="勾选需要收集的信息" required className="mb-0" />
            <div className="flex items-center gap-3 bg-indigo-50 px-4 py-2 rounded-lg border border-indigo-100">
              <div className="p-1 bg-indigo-100 rounded text-indigo-600"><Baby size={18} /></div>
              <div className="flex flex-col mr-2"><span className="text-sm font-bold text-gray-800">支持未成年人领取</span><span className="text-[10px] text-gray-500 leading-tight">开启后，将收集监护人及未成年人信息</span></div>
              <div className="relative inline-block w-10 align-middle select-none">
                <input type="checkbox" checked={supportMinors} onChange={() => setSupportMinors(!supportMinors)} id="toggle-minors" className="peer sr-only" />
                <label htmlFor="toggle-minors" className="block overflow-hidden h-6 rounded-full bg-gray-300 cursor-pointer peer-checked:bg-indigo-600 transition-colors duration-200"></label>
                <div className="absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform duration-200 peer-checked:translate-x-4"></div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-4">
            {fields.map((field, index) => {
              if (!supportMinors && field.dependency === 'minors') return null;
              
              // isLocked now depends on configLocked OR system requirements
              const isLocked = field.configLocked || field.required || (supportMinors && field.dynamicRequired);
              const colSpanClass = field.colSpan ? `col-span-${field.colSpan}` : 'col-span-1';
              
              if (field.type === 'custom') {
                return (
                  <div key={field.id} className={`${colSpanClass} flex flex-col`}>
                    <div className="p-3 rounded-lg border border-dashed border-blue-200 bg-blue-50/50 hover:bg-blue-50 transition-all h-full relative group">
                      <div className="flex items-center gap-2 mb-2">
                        <input type="checkbox" checked={selectedFieldIds.has(field.id)} onChange={() => toggleField(field.id)} className="w-4 h-4 accent-blue-600 flex-shrink-0" />
                        <input type="text" value={field.label} onChange={(e) => updateCustomField(field.id, 'label', e.target.value)} placeholder="输入字段名称 (必填)" className="flex-1 bg-white border border-blue-200 rounded px-2 py-1 text-sm focus:outline-none" />
                         <button onClick={() => removeCustomField(field.id)} className="text-gray-400 hover:text-red-500 p-1 rounded-full hover:bg-white"><Trash2 size={14} /></button>
                      </div>
                      <div className="ml-6">
                         <input type="text" value={field.description} onChange={(e) => updateCustomField(field.id, 'description', e.target.value)} placeholder="输入字段填写说明 (选填)" className="w-full bg-transparent border-b border-blue-100 py-1 text-xs text-gray-600 focus:outline-none mb-1.5" />
                         {/* New Required Checkbox */}
                         <label className="flex items-center gap-1.5 cursor-pointer w-fit hover:bg-blue-100/50 px-1.5 py-0.5 rounded -ml-1.5 transition-colors">
                            <input 
                              type="checkbox" 
                              checked={field.required} 
                              onChange={(e) => updateCustomField(field.id, 'required', e.target.checked)}
                              className="w-3 h-3 accent-blue-600"
                            />
                            <span className="text-[10px] text-gray-500 font-medium">设为必填</span>
                         </label>
                      </div>
                    </div>
                  </div>
                )
              }
              return (
                <div key={field.id} className={`${colSpanClass} flex flex-col`}>
                  {/* System Fields Wrapper */}
                  <div className={`p-3 rounded-lg border transition-all h-full flex flex-col ${isLocked ? 'bg-gray-50 border-gray-200' : 'bg-white border-gray-200 hover:border-blue-400 hover:shadow-sm'}`}>
                    <label className={`flex items-start flex-1 ${isLocked ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
                      <input 
                        type="checkbox" 
                        checked={selectedFieldIds.has(field.id)} 
                        onChange={() => !isLocked && toggleField(field.id)} 
                        disabled={isLocked} 
                        className={`w-4 h-4 mr-3 mt-0.5 ${isLocked ? 'accent-gray-400' : 'accent-blue-600'}`} 
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className={`text-sm ${isLocked ? 'text-gray-500 font-medium' : 'text-gray-700'}`}>
                            {field.label} 
                            {/* Only show red star if actually required on C-side (field.required is true) */}
                            {(field.required || (supportMinors && field.dynamicRequired)) && <span className="text-red-500 ml-1">*</span>}
                          </span>
                        </div>
                        {supportMinors && field.id === 'id_card' && (<p className="text-[10px] text-gray-400 mt-1">成年人必填，未成年人免填</p>)}
                      </div>
                    </label>
                    
                    {/* Move Textarea OUTSIDE the label to prevent click conflict */}
                    {field.isTagField && (
                        <div className="mt-3 w-full pl-7">
                          <div className="flex items-center gap-2 mb-1.5"><Edit3 size={12} className="text-blue-500" /><span className="text-xs font-medium text-gray-600">标签选项配置 (多个用"、"分隔)</span></div>
                          <textarea 
                            value={identityTags} 
                            onChange={(e) => setIdentityTags(e.target.value)} 
                            disabled={false} 
                            rows={3} 
                            className="w-full text-xs p-2 rounded border border-gray-300 bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-200 outline-none text-gray-600 leading-relaxed resize-none" 
                            placeholder="请输入标签，用顿号分隔" 
                          />
                        </div>
                    )}
                  </div>
                </div>
              );
            })}
            <button onClick={addCustomField} className="flex flex-col items-center justify-center p-3 rounded-lg border border-dashed border-gray-300 text-gray-400 hover:text-blue-600 hover:border-blue-400 hover:bg-blue-50 transition-all h-full min-h-[80px]"><Plus size={24} className="mb-1 opacity-50" /><span className="text-xs font-medium">添加自定义字段</span></button>
          </div>
        </div>

        <hr className="border-gray-100" />

        {/* 5. 规则配置 (垂直排列) */}
        <div className="space-y-6">
            {/* 人数限制 */}
            <div>
              <SectionHeader title="单村庄报名人数限制" />
              <div className="flex items-center gap-2">
                <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden w-28">
                  <button onClick={() => setMinLimit(Math.max(0, minLimit - 1))} className="px-2 py-2 bg-gray-50 hover:bg-gray-100 text-gray-600 border-r border-gray-300 text-xs transition-colors">-</button>
                  <input type="number" value={minLimit} onChange={(e) => { const val = parseInt(e.target.value) || 0; if (val <= maxLimit) setMinLimit(val); }} className="flex-1 text-center text-sm outline-none py-2 w-full text-gray-700" />
                  <button onClick={() => { if (minLimit < maxLimit) setMinLimit(minLimit + 1); }} className="px-2 py-2 bg-gray-50 hover:bg-gray-100 text-gray-600 border-l border-gray-300 text-xs transition-colors">+</button>
                </div>
                <span className="text-gray-400 text-sm">至</span>
                <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden w-28">
                  <button onClick={() => setMaxLimit(Math.max(minLimit, maxLimit - 1))} className="px-2 py-2 bg-gray-50 hover:bg-gray-100 text-gray-600 border-r border-gray-300 text-xs transition-colors">-</button>
                  <input type="number" value={maxLimit} onChange={(e) => setMaxLimit(Math.max(minLimit, parseInt(e.target.value) || 0))} className="flex-1 text-center text-sm outline-none py-2 w-full text-gray-700" />
                  <button onClick={() => setMaxLimit(maxLimit + 1)} className="px-2 py-2 bg-gray-50 hover:bg-gray-100 text-gray-600 border-l border-gray-300 text-xs transition-colors">+</button>
                </div>
                <span className="text-sm text-gray-500 ml-1">人 / 村</span>
              </div>
              <div className="flex items-start gap-1.5 mt-2 text-xs text-gray-400 bg-gray-50 p-2 rounded border border-gray-100"><Info size={14} className="mt-0.5 text-blue-400 flex-shrink-0" /><span>备注：单村可以多次申请，但是累计人数要少于最高值。</span></div>
            </div>

            {/* 议事要求 */}
            <div>
              <SectionHeader title="村民议事要求" />
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">开启议事流程</span>
                   <div className="relative inline-block w-10 align-middle select-none">
                    <input type="checkbox" defaultChecked id="toggle-meeting-pc" className="peer sr-only"/>
                    <label htmlFor="toggle-meeting-pc" className="block overflow-hidden h-6 rounded-full bg-gray-300 cursor-pointer peer-checked:bg-blue-600 transition-colors duration-200"></label>
                    <div className="absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform duration-200 peer-checked:translate-x-4"></div>
                  </div>
                </div>
                <div>
                  <span className="text-xs text-gray-500 mb-2 block">议事通过门槛人数</span>
                  <div className="flex gap-2">
                    {[10, 30, 50, 100].map(num => (
                      <button key={num} className={`px-4 py-1.5 text-xs rounded border transition-colors ${num === 30 ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-200 hover:border-blue-400 hover:text-blue-600'}`}>{num}人</button>
                    ))}
                  </div>
                </div>
                {/* Notice text */}
                <div className="mt-2 p-3 bg-blue-50/50 rounded-lg border border-blue-100/50 flex items-start gap-2">
                  <Info size={14} className="text-blue-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-blue-700 leading-relaxed">
                    村支书提交后默认在村庄内完成公示，如果开启议事投票要求，需要对应人数的村民投赞成票且整体投票同意率超过50%。如果名单审核通过但未议事通过，将会自动判定失败。
                  </p>
                </div>
              </div>
            </div>

            {/* 6. 材料配置 (垂直排列) */}
            {/* 所需证明材料 */}
            <div>
              <SectionHeader title="所需证明材料" />
              <div className="space-y-3">
                {[{ name: '村支书盖章文件', type: 'doc' }, { name: '村支书身份证明文件', type: 'id' }, { name: '线下张贴照片', type: 'img' }].map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg hover:bg-gray-50 hover:border-gray-200 transition-colors">
                    <label className="flex items-center gap-3 cursor-pointer"><input type="checkbox" defaultChecked className="w-4 h-4 accent-blue-600" /><span className="text-sm text-gray-700">{item.name}</span></label>
                    <button className="text-blue-600 hover:text-blue-800 text-xs flex items-center gap-1"><Eye size={14} /> 查看示例</button>
                  </div>
                ))}
              </div>
            </div>

            {/* 自定义材料 */}
            <div>
              <SectionHeader title="其他自定义材料" />
              <div className="flex gap-3">
                <input type="text" placeholder="输入材料名称" className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
                <button className="flex items-center gap-2 bg-white text-gray-700 px-4 py-2 rounded-lg text-sm border border-gray-300 hover:bg-gray-50"><Upload size={16} /> 上传示例</button>
              </div>
            </div>
        </div>

        <hr className="border-gray-100" />

        {/* Footer */}
        <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 flex items-center justify-between">
          <div className="flex gap-12">
             <div className="flex items-start gap-3">
               <div><h4 className="text-sm font-bold text-gray-900">开启直达乡村推送</h4><p className="text-xs text-gray-500 mt-0.5">提交审核通过后，将推送至善治美乡村平台，供村支书申请。</p></div>
             </div>
          </div>
          <button onClick={handleSubmit} disabled={isSubmitting} className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-8 rounded-lg shadow-sm flex items-center gap-2">{isSubmitting ? '处理中...' : '保存配置并发布'} {!isSubmitting && <Send size={16} />}</button>
        </div>
      </div>
    </div>
  );
}

// ... DataManagementPanelPC and helpers remain exactly the same ...
function DataManagementPanelPC() {
  const [dataList, setDataList] = useState(mockDataList);
  const [pendingPage, setPendingPage] = useState(1);
  const [selectedItem, setSelectedItem] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);

  // Calculate statistics for overview
  const stats = dataList.reduce((acc, item) => {
    if (item.status === 'approved') {
      acc.approvedVillages += 1;
      acc.approvedPeople += (item.count || 0);
    } else if (item.status === 'pending') {
      acc.pendingVillages += 1;
      acc.pendingPeople += (item.count || 0);
    } else if (item.status === 'voting') {
      acc.votingVillages += 1;
      acc.votingPeople += (item.count || 0);
    }
    return acc;
  }, {
    approvedVillages: 0, approvedPeople: 0,
    pendingVillages: 0, pendingPeople: 0,
    votingVillages: 0, votingPeople: 0
  });

  const totalQuota = 1000;
  const usedQuota = stats.approvedPeople; 
  const occupiedQuota = stats.approvedPeople + stats.pendingPeople + stats.votingPeople;

  const pendingList = dataList.filter(i => i.status === 'pending');
  const approvedList = dataList.filter(i => i.status === 'approved');
  const votingList = dataList.filter(i => i.status === 'voting');
  const rejectedList = dataList.filter(i => i.status === 'rejected');

  const ITEMS_PER_PAGE = 5;
  const pendingStartIndex = (pendingPage - 1) * ITEMS_PER_PAGE;
  const currentPendingItems = pendingList.slice(pendingStartIndex, pendingStartIndex + ITEMS_PER_PAGE);
  const totalPendingPages = Math.ceil(pendingList.length / ITEMS_PER_PAGE);

  const handleApprove = (id) => {
    setDataList(prev => prev.map(item => item.id === id ? { ...item, status: 'approved' } : item));
    setSelectedItem(null);
  };

  const handleReject = () => {
    if (!rejectReason.trim()) return;
    setDataList(prev => prev.map(item => item.id === selectedItem.id ? { ...item, status: 'rejected', reason: rejectReason } : item));
    setSelectedItem(null);
    setRejectReason('');
    setShowRejectInput(false);
  };

  const renderTable = (items, type) => (
    <div className="overflow-hidden border border-gray-200 rounded-lg">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">村庄名称</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">申请人</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">历史通过</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">提交时间</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">当前状态</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
               {type === 'voting' ? '当前票数' : (type === 'rejected' ? '驳回原因' : '预估受益人数')}
            </th>
            <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {items.length === 0 ? (
            <tr>
              <td colSpan="8" className="px-6 py-8 text-center text-sm text-gray-400">
                暂无数据
              </td>
            </tr>
          ) : (
            items.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">#{item.id}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.village}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-600">
                      {item.applicant.charAt(0)}
                    </div>
                    {item.applicant}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.historyApprovedCount || 0} 人</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.date}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <StatusBadge status={item.status} />
                </td>
                <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                  {type === 'voting' && <span className="text-blue-600 font-medium">{item.votes} 票</span>}
                  {type === 'rejected' && <span className="text-red-500" title={item.reason}>{item.reason}</span>}
                  {type !== 'voting' && type !== 'rejected' && <span>{item.count} 人</span>}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button 
                    onClick={() => setSelectedItem(item)}
                    className="text-blue-600 hover:text-blue-900 bg-blue-50 px-3 py-1.5 rounded hover:bg-blue-100 transition-colors"
                  >
                    {item.status === 'pending' ? '审核' : '查看详情'}
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="flex flex-col h-full animate-in fade-in duration-300 pb-20">
      <div className="bg-white border-b border-gray-200 px-8 py-6 mb-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2"><Activity size={20} className="text-blue-600" /> 数据概览</h2>
        <div className="grid grid-cols-3 gap-6 mb-6">
          <div className="bg-green-50 rounded-xl p-4 border border-green-100 flex flex-col justify-between">
            <div className="flex items-center gap-2 mb-2 text-green-700 font-medium text-sm"><CheckCircle2 size={16} /> 已通过</div>
            <div className="flex justify-between items-end"><div><span className="text-2xl font-bold text-gray-900">{stats.approvedVillages}</span><span className="text-xs text-gray-500 ml-1">个村庄</span></div><div className="text-right"><span className="text-xl font-bold text-green-700">{stats.approvedPeople}</span><span className="text-xs text-green-600 ml-1">人受益</span></div></div>
          </div>
          <div className="bg-orange-50 rounded-xl p-4 border border-orange-100 flex flex-col justify-between">
            <div className="flex items-center gap-2 mb-2 text-orange-700 font-medium text-sm"><Clock size={16} /> 待审批</div>
            <div className="flex justify-between items-end"><div><span className="text-2xl font-bold text-gray-900">{stats.pendingVillages}</span><span className="text-xs text-gray-500 ml-1">个村庄</span></div><div className="text-right"><span className="text-xl font-bold text-orange-700">{stats.pendingPeople}</span><span className="text-xs text-orange-600 ml-1">人申报</span></div></div>
          </div>
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-100 flex flex-col justify-between">
            <div className="flex items-center gap-2 mb-2 text-blue-700 font-medium text-sm"><Users size={16} /> 公示中</div>
            <div className="flex justify-between items-end"><div><span className="text-2xl font-bold text-gray-900">{stats.votingVillages}</span><span className="text-xs text-gray-500 ml-1">个村庄</span></div><div className="text-right"><span className="text-xl font-bold text-blue-700">{stats.votingPeople}</span><span className="text-xs text-blue-600 ml-1">人公示</span></div></div>
          </div>
        </div>
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <div className="flex items-center justify-between text-sm mb-2">
            <div className="flex items-center gap-6"><span className="font-bold text-gray-700 flex items-center gap-2"><PieChart size={16} className="text-gray-500" /> 预算/配额消耗</span><span className="text-gray-500">使用预算(已通过): <span className="text-green-600 font-medium">{usedQuota}</span> / {totalQuota} 份</span><span className="text-gray-500">被占用预算(含待审/公示): <span className="text-orange-500 font-medium">{occupiedQuota}</span> / {totalQuota} 份</span></div>
            <span className="text-xs text-gray-400">总配额: {totalQuota}份</span>
          </div>
          <div className="h-2.5 w-full bg-gray-200 rounded-full overflow-hidden flex">
            <div className="h-full bg-green-500" style={{ width: `${(usedQuota / totalQuota) * 100}%` }} title={`已使用: ${usedQuota}`}></div>
            <div className="h-full bg-orange-400" style={{ width: `${((occupiedQuota - usedQuota) / totalQuota) * 100}%` }} title={`被占用: ${occupiedQuota - usedQuota}`}></div>
          </div>
        </div>
      </div>
      <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-gray-200 p-4 mb-6 shadow-sm mx-4 rounded-lg">
        <div className="relative max-w-md"><Search className="absolute left-3 top-2.5 text-gray-400" size={16} /><input type="text" placeholder="搜索村庄名称、申请人..." className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none" /></div>
      </div>
      <div className="space-y-10 px-8">
        <section>
          <div className="flex items-center justify-between mb-4"><h3 className="text-lg font-bold text-gray-900 flex items-center gap-2"><div className="w-1.5 h-6 bg-orange-500 rounded-full"></div> 待审批任务 <span className="bg-orange-100 text-orange-700 text-xs px-2 py-0.5 rounded-full">{pendingList.length}</span></h3>{totalPendingPages > 1 && (<div className="flex gap-2 items-center"><button disabled={pendingPage === 1} onClick={() => setPendingPage(p => p - 1)} className="p-1 rounded hover:bg-gray-100 disabled:opacity-30 transition-colors border border-gray-200"><ChevronLeft size={16} /></button><span className="text-xs text-gray-500 font-medium">第 {pendingPage} 页 / 共 {totalPendingPages} 页</span><button disabled={pendingPage === totalPendingPages} onClick={() => setPendingPage(p => p + 1)} className="p-1 rounded hover:bg-gray-100 disabled:opacity-30 transition-colors border border-gray-200"><ChevronRight size={16} /></button></div>)}</div>
          {renderTable(currentPendingItems, 'pending')}
        </section>
        <section><h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-4"><div className="w-1.5 h-6 bg-green-500 rounded-full"></div> 审批通过 (已生效) <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full">{approvedList.length}</span></h3>{renderTable(approvedList, 'approved')}</section>
        <section><h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-4"><div className="w-1.5 h-6 bg-blue-500 rounded-full"></div> 公示投票中 <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full">{votingList.length}</span></h3>{renderTable(votingList, 'voting')}</section>
        <section><h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-4"><div className="w-1.5 h-6 bg-red-500 rounded-full"></div> 历史驳回 <span className="bg-red-100 text-red-700 text-xs px-2 py-0.5 rounded-full">{rejectedList.length}</span></h3>{renderTable(rejectedList, 'rejected')}</section>
      </div>
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in zoom-in duration-200">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-6 border-b border-gray-100 flex justify-between items-start bg-gray-50"><div><h3 className="text-xl font-bold text-gray-900">{selectedItem.village}</h3><div className="flex items-center gap-2 mt-1 text-sm text-gray-500"><Users size={14} /> 申请人: {selectedItem.applicant}<span className="mx-1">|</span><Clock size={14} /> 提交时间: {selectedItem.date}</div></div><button onClick={() => { setSelectedItem(null); setShowRejectInput(false); }} className="text-gray-400 hover:text-gray-600 transition-colors"><XCircle size={24} /></button></div>
            <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
              <div className="mb-6"><h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2"><FileText size={16} className="text-blue-500" /> 申报明细</h4><div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg text-sm border border-gray-100"><div className="flex flex-col"><span className="text-gray-400 text-xs mb-1">报名人数</span><span className="font-medium text-gray-800">{selectedItem.count}人</span></div><div className="flex flex-col"><span className="text-gray-400 text-xs mb-1">历史通过</span><span className="font-medium text-gray-800">{selectedItem.historyApprovedCount || 0}人</span></div><div className="flex flex-col"><span className="text-gray-400 text-xs mb-1">当前状态</span><div><StatusBadge status={selectedItem.status} /></div></div>{selectedItem.reason && (<div className="col-span-2 mt-2 pt-2 border-t border-gray-200"><span className="text-red-500 font-medium flex items-center gap-1.5"><AlertCircle size={14}/> 驳回原因：{selectedItem.reason}</span></div>)}</div></div>
              <div><h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2"><Upload size={16} className="text-blue-500" /> 证明材料</h4><div className="grid grid-cols-3 gap-3">{(selectedItem.materials || ['示例文件1.jpg', '示例文件2.pdf']).map((file, idx) => (<div key={idx} className="border border-gray-200 rounded-lg p-4 flex flex-col items-center justify-center text-center hover:bg-gray-50 cursor-pointer transition-colors group"><FileText size={28} className="text-gray-300 group-hover:text-blue-400 mb-2 transition-colors" /><span className="text-xs text-gray-600 truncate w-full group-hover:text-blue-600">{file}</span></div>))}</div></div>
            </div>
            {selectedItem.status === 'pending' && (<div className="p-4 border-t border-gray-200 bg-white">{!showRejectInput ? (<div className="flex gap-3"><button onClick={() => setShowRejectInput(true)} className="flex-1 border border-red-200 text-red-600 py-2.5 rounded-lg font-medium hover:bg-red-50 transition-colors">驳回申请</button><button onClick={() => handleApprove(selectedItem.id)} className="flex-[2] bg-green-600 text-white py-2.5 rounded-lg font-medium hover:bg-green-700 shadow-sm transition-colors">通过审核</button></div>) : (<div className="animate-in slide-in-from-bottom-2"><div className="mb-3"><label className="text-xs font-medium text-gray-700 mb-1.5 block">请填写驳回原因：</label><textarea placeholder="例如：证明材料模糊、信息填写不完整..." className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-red-100 focus:border-red-400 outline-none resize-none" rows={3} value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} autoFocus /></div><div className="flex gap-3 justify-end"><button onClick={() => setShowRejectInput(false)} className="text-gray-500 text-sm px-4 py-2 rounded-lg hover:bg-gray-100 hover:text-gray-700 transition-colors">取消</button><button onClick={handleReject} disabled={!rejectReason.trim()} className="bg-red-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">确认驳回</button></div></div>)}</div>)}
          </div>
        </div>
      )}
    </div>
  );
}

// === 辅助组件：状态标签 ===
function StatusBadge({ status, small }) {
  const styles = {
    pending: 'bg-orange-100 text-orange-700 border-orange-200',
    approved: 'bg-green-100 text-green-700 border-green-200',
    voting: 'bg-blue-100 text-blue-700 border-blue-200',
    rejected: 'bg-red-100 text-red-700 border-red-200',
  };
  const labels = {
    pending: '待审批',
    approved: '已通过',
    voting: '公示中',
    rejected: '已驳回',
  };

  return (
    <span className={`border rounded-full font-medium ${styles[status]} ${small ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2.5 py-1'}`}>
      {labels[status]}
    </span>
  );
}

// 辅助组件：Section Header
function SectionHeader({ title, sub, required, className = 'mb-4' }) {
  return (
    <div className={className}>
      <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
        <div className="w-1 h-5 bg-blue-600 rounded-full"></div>
        {title}
        {required && <span className="text-red-500 text-sm">*</span>}
      </h3>
      {sub && <p className="text-xs text-gray-400 pl-3 mt-1">{sub}</p>}
    </div>
  );
}

// 辅助组件：详情区块
function DetailSection({ title, children }) {
  return (
    <div>
      <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-4">
        <div className="w-1 h-4 bg-blue-600 rounded-full"></div>
        {title}
      </h3>
      {children}
    </div>
  );
}

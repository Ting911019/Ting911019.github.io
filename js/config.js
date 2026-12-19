/**
 * 網站設定檔
 * 正式環境預設使用 openrouter/free，匿名訪客禁止切換至付費模型。
 * Phase 0–4 本機開發階段維持 Mock 模式，與課堂 GAS 端點完全解耦。
 */
window.SITE_CONFIG = {
  // Google Apps Script Web App 部署網址 (正式環境部署後填入)
  gasEndpoint: "",

  // 是否強制使用 Mock 模式（無須後端即可於本地或展示環境測試）
  useMockMode: false,

  // 是否啟用純公開離線 FAQ 模式（首版公開底板不連接外部 AI / 課堂 GAS）
  faqOnlyMode: true,

  // 本機預覽測試參數開關（正式公開打包時強制停用）
  allowSeasonalDebugParams: false,

  // 預設 AI 模型（正式環境預設使用免費路由）
  defaultModel: "openrouter/free",

  // 匿名訪客是否允許切換付費模型（預設嚴格禁止）
  allowPaidModels: false,

  // 供前端模型切換選單使用的模型清單（僅列免費安全模型）
  availableModels: [
    {
      id: "openrouter/free",
      label: "OpenRouter Free Router (預設)",
      tag: "免費 / 自動路由"
    },
    {
      id: "google/gemma-4-31b-it:free",
      label: "Gemma 4 31B IT (Free)",
      tag: "免費"
    }
  ],

  // 對話紀錄上限 (避免單次請求過大)
  maxHistoryMessages: 12,
  requestTimeoutMs: 12000
};

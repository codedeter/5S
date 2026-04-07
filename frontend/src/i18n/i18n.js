import locales from './locales'

// 默认语言
const DEFAULT_LANG = 'zh'

// 获取当前语言
const getLang = () => {
  return localStorage.getItem('lang') || DEFAULT_LANG
}

// 设置语言
const setLang = (lang) => {
  localStorage.setItem('lang', lang)
}

// 翻译函数
const t = (key, lang = getLang()) => {
  const keys = key.split('.')
  let result = locales[lang]
  
  for (const k of keys) {
    if (result && result[k] !== undefined) {
      result = result[k]
    } else {
      return key // 如果找不到翻译，返回原始键
    }
  }
  
  return result
}

export { getLang, setLang, t }
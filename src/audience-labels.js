/** @typedef {{ active: string, disabled: string, browser: string, storage: string, inactive: string, disable: string, enable: string }} AudienceLabels */

/** @type {Record<string, AudienceLabels>} */
const LABELS = {
  en: {
    active: 'Basic page statistics are on.',
    disabled: 'Statistics are off in this browser.',
    browser: 'Statistics are off because of your browser privacy preference.',
    storage: 'Statistics are off because your preference cannot be saved.',
    inactive: 'Statistics are not active on this page.',
    disable: 'Turn off statistics',
    enable: 'Turn on statistics',
  },
  it: {
    active: 'Le statistiche essenziali delle pagine sono attive.',
    disabled: 'Le statistiche sono disattivate in questo browser.',
    browser: 'Le statistiche sono disattivate in base alla preferenza di privacy del browser.',
    storage: 'Le statistiche sono disattivate perché non è possibile salvare la tua preferenza.',
    inactive: 'Le statistiche non sono attive su questa pagina.',
    disable: 'Disattiva le statistiche',
    enable: 'Attiva le statistiche',
  },
  de: {
    active: 'Grundlegende Seitenstatistiken sind aktiviert.',
    disabled: 'Statistiken sind in diesem Browser deaktiviert.',
    browser: 'Statistiken sind aufgrund Ihrer Datenschutzeinstellung im Browser deaktiviert.',
    storage: 'Statistiken sind deaktiviert, weil Ihre Einstellung nicht gespeichert werden kann.',
    inactive: 'Statistiken sind auf dieser Seite nicht aktiv.',
    disable: 'Statistiken deaktivieren',
    enable: 'Statistiken aktivieren',
  },
  fr: {
    active: 'Les statistiques élémentaires des pages sont activées.',
    disabled: 'Les statistiques sont désactivées dans ce navigateur.',
    browser:
      'Les statistiques sont désactivées conformément au choix de confidentialité de votre navigateur.',
    storage: 'Les statistiques sont désactivées car votre préférence ne peut pas être enregistrée.',
    inactive: 'Les statistiques ne sont pas actives sur cette page.',
    disable: 'Désactiver les statistiques',
    enable: 'Activer les statistiques',
  },
  es: {
    active: 'Las estadísticas básicas de páginas están activadas.',
    disabled: 'Las estadísticas están desactivadas en este navegador.',
    browser: 'Las estadísticas están desactivadas según la preferencia de privacidad de tu navegador.',
    storage: 'Las estadísticas están desactivadas porque no se puede guardar tu preferencia.',
    inactive: 'Las estadísticas no están activas en esta página.',
    disable: 'Desactivar las estadísticas',
    enable: 'Activar las estadísticas',
  },
  pt: {
    active: 'As estatísticas básicas das páginas estão ativas.',
    disabled: 'As estatísticas estão desativadas neste navegador.',
    browser: 'As estatísticas estão desativadas de acordo com a preferência de privacidade do seu navegador.',
    storage: 'As estatísticas estão desativadas porque não é possível guardar a sua preferência.',
    inactive: 'As estatísticas não estão ativas nesta página.',
    disable: 'Desativar as estatísticas',
    enable: 'Ativar as estatísticas',
  },
  'pt-br': {
    active: 'As estatísticas básicas das páginas estão ativadas.',
    disabled: 'As estatísticas estão desativadas neste navegador.',
    browser: 'As estatísticas estão desativadas conforme a preferência de privacidade do seu navegador.',
    storage: 'As estatísticas estão desativadas porque não é possível salvar sua preferência.',
    inactive: 'As estatísticas não estão ativas nesta página.',
    disable: 'Desativar as estatísticas',
    enable: 'Ativar as estatísticas',
  },
  ar: {
    active: 'إحصاءات الصفحات الأساسية مفعّلة.',
    disabled: 'الإحصاءات معطّلة في هذا المتصفح.',
    browser: 'الإحصاءات معطّلة وفقًا لتفضيل الخصوصية في متصفحك.',
    storage: 'الإحصاءات معطّلة لتعذّر حفظ تفضيلك.',
    inactive: 'الإحصاءات غير مفعّلة في هذه الصفحة.',
    disable: 'تعطيل الإحصاءات',
    enable: 'تفعيل الإحصاءات',
  },
  ja: {
    active: '基本的なページ統計は有効です。',
    disabled: 'このブラウザーでは統計を無効にしています。',
    browser: 'ブラウザーのプライバシー設定に従い、統計を無効にしています。',
    storage: '設定を保存できないため、統計を無効にしています。',
    inactive: 'このページでは統計を行っていません。',
    disable: '統計を無効にする',
    enable: '統計を有効にする',
  },
  ko: {
    active: '기본 페이지 통계가 켜져 있습니다.',
    disabled: '이 브라우저에서는 통계가 꺼져 있습니다.',
    browser: '브라우저의 개인정보 보호 설정에 따라 통계가 꺼져 있습니다.',
    storage: '설정을 저장할 수 없어 통계가 꺼져 있습니다.',
    inactive: '이 페이지에서는 통계를 수집하지 않습니다.',
    disable: '통계 끄기',
    enable: '통계 켜기',
  },
  hi: {
    active: 'पेज के बुनियादी आँकड़े चालू हैं।',
    disabled: 'इस ब्राउज़र में आँकड़े बंद हैं।',
    browser: 'आपके ब्राउज़र की गोपनीयता प्राथमिकता के अनुसार आँकड़े बंद हैं।',
    storage: 'आपकी प्राथमिकता सहेजी नहीं जा सकती, इसलिए आँकड़े बंद हैं।',
    inactive: 'इस पेज पर आँकड़े सक्रिय नहीं हैं।',
    disable: 'आँकड़े बंद करें',
    enable: 'आँकड़े चालू करें',
  },
  'zh-hans': {
    active: '基本页面统计已开启。',
    disabled: '此浏览器中的统计已关闭。',
    browser: '已根据浏览器的隐私偏好关闭统计。',
    storage: '无法保存您的偏好，因此统计已关闭。',
    inactive: '此页面未启用统计。',
    disable: '关闭统计',
    enable: '开启统计',
  },
};

/** @param {string} locale */
export function audienceLabels(locale) {
  return LABELS[locale] ?? LABELS.en;
}

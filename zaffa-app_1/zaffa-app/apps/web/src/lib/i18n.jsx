import { createContext, useContext, useEffect, useState } from 'react';

const DICT = {
  fr: {
    discover: 'Découvrir', myWedding: 'Mon mariage', proSpace: 'Espace pro', admin: 'Admin',
    login: 'Se connecter', signup: 'Créer un compte', logout: 'Déconnexion',
    heroEyebrow: 'Le mariage tunisien, réuni en un seul lieu',
    heroTitle1: 'Tout pour dire', heroTitle2: 'sereinement.',
    heroText: 'Trouvez les meilleurs prestataires près de chez vous, comparez les avis, demandez vos devis et organisez tout — au même endroit.',
    explore: 'Explorer les prestataires →', browseCat: 'Parcourir par catégorie',
    favorites: 'Coups de cœur', near: 'Près de moi', allCats: 'Toutes catégories',
    allTunisia: 'Toute la Tunisie', relevance: 'Pertinence', topRated: 'Mieux notés',
    nearest: 'Les plus proches', priceUp: 'Prix croissant', priceDown: 'Prix décroissant',
    list: 'Liste', map: 'Carte', results: 'résultats',
  },
  ar: {
    discover: 'اكتشف', myWedding: 'زفافي', proSpace: 'فضاء المزوّد', admin: 'الإدارة',
    login: 'تسجيل الدخول', signup: 'إنشاء حساب', logout: 'تسجيل الخروج',
    heroEyebrow: 'كل ما يخص الزفاف التونسي في مكان واحد',
    heroTitle1: 'كل ما تحتاجه لتقول', heroTitle2: 'بكل راحة.',
    heroText: 'اعثر على أفضل المزوّدين بالقرب منك، قارن التقييمات، اطلب عروض الأسعار ونظّم كل شيء في مكان واحد.',
    explore: 'استكشف المزوّدين →', browseCat: 'تصفّح حسب الفئة',
    favorites: 'الأكثر تميّزًا', near: 'بالقرب مني', allCats: 'كل الفئات',
    allTunisia: 'كل تونس', relevance: 'الأكثر صلة', topRated: 'الأعلى تقييمًا',
    nearest: 'الأقرب', priceUp: 'السعر تصاعديًا', priceDown: 'السعر تنازليًا',
    list: 'قائمة', map: 'خريطة', results: 'نتيجة',
  },
  en: {
    discover: 'Discover', myWedding: 'My wedding', proSpace: 'Pro space', admin: 'Admin',
    login: 'Log in', signup: 'Sign up', logout: 'Log out',
    heroEyebrow: 'The Tunisian wedding, all in one place',
    heroTitle1: 'Everything to say', heroTitle2: 'with peace of mind.',
    heroText: 'Find the best vendors near you, compare reviews, request quotes and organize everything — all in one place.',
    explore: 'Explore vendors →', browseCat: 'Browse by category',
    favorites: 'Featured', near: 'Near me', allCats: 'All categories',
    allTunisia: 'All Tunisia', relevance: 'Relevance', topRated: 'Top rated',
    nearest: 'Nearest', priceUp: 'Price ascending', priceDown: 'Price descending',
    list: 'List', map: 'Map', results: 'results',
  },
};

const Ctx = createContext(null);
export const useI18n = () => useContext(Ctx);

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(localStorage.getItem('zaffa_lang') || 'fr');
  useEffect(() => {
    localStorage.setItem('zaffa_lang', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);
  const t = (key) => (DICT[lang] && DICT[lang][key]) || DICT.fr[key] || key;
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export function LanguageSwitcher() {
  const { lang, setLang } = useI18n();
  return (
    <div style={{ display: 'flex', gap: 2, background: 'var(--cream-2)', borderRadius: 999, padding: 3 }}>
      {['fr', 'ar', 'en'].map((l) => (
        <button key={l} onClick={() => setLang(l)}
          style={{ padding: '5px 9px', borderRadius: 999, fontWeight: 700, fontSize: 12, textTransform: 'uppercase',
            background: lang === l ? 'var(--wine)' : 'transparent', color: lang === l ? '#fff' : 'var(--muted)' }}>{l}</button>
      ))}
    </div>
  );
}

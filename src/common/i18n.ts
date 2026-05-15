import type { Locale } from './types.js';

const messages: Record<string, Record<Locale, string>> = {
  TENANT_REQUIRED: {
    ps: 'د پیرودونکي پیژندنه اړینه ده',
    fa: 'شناسه مستأجر الزامی است',
    en: 'Tenant identifier is required',
    fr: "L'identifiant du locataire est requis",
    nl: 'Huurder-ID is vereist',
  },
  TENANT_NOT_FOUND: {
    ps: 'پیرودونکی ونه موندل شو',
    fa: 'مستأجر یافت نشد',
    en: 'Tenant not found',
    fr: 'Locataire introuvable',
    nl: 'Huurder niet gevonden',
  },
  TENANT_CREATED: {
    ps: 'پیرودونکی په بریالیتوب سره جوړ شو',
    fa: 'مستأجر با موفقیت ایجاد شد',
    en: 'Tenant created successfully',
    fr: 'Locataire créé avec succès',
    nl: 'Huurder succesvol aangemaakt',
  },
  VALIDATION_ERROR: {
    ps: 'د معلوماتو تایید کې تېروتنه',
    fa: 'خطا در اعتبارسنجی داده‌ها',
    en: 'Data validation error',
    fr: 'Erreur de validation des données',
    nl: 'Gegevensvalidatiefout',
  },
  PRODUCT_NOT_FOUND: {
    ps: 'محصول ونه موندل شو',
    fa: 'محصول یافت نشد',
    en: 'Product not found',
    fr: 'Produit introuvable',
    nl: 'Product niet gevonden',
  },
  PRODUCT_CREATED: {
    ps: 'محصول په بریالیتوب سره جوړ شو',
    fa: 'محصول با موفقیت ایجاد شد',
    en: 'Product created successfully',
    fr: 'Produit créé avec succès',
    nl: 'Product succesvol aangemaakt',
  },
  ORDER_NOT_FOUND: {
    ps: 'سفارش ونه موندل شو',
    fa: 'سفارش یافت نشد',
    en: 'Order not found',
    fr: 'Commande introuvable',
    nl: 'Bestelling niet gevonden',
  },
  ORDER_CREATED: {
    ps: 'سفارش په بریالیتوب سره جوړ شو',
    fa: 'سفارش با موفقیت ایجاد شد',
    en: 'Order created successfully',
    fr: 'Commande créée avec succès',
    nl: 'Bestelling succesvol aangemaakt',
  },
  ORDER_CANCELLED: {
    ps: 'سفارش لغوه شو',
    fa: 'سفارش لغو شد',
    en: 'Order cancelled',
    fr: 'Commande annulée',
    nl: 'Bestelling geannuleerd',
  },
  INTERNAL_ERROR: {
    ps: 'داخلي سرور تېروتنه',
    fa: 'خطای داخلی سرور',
    en: 'Internal server error',
    fr: 'Erreur interne du serveur',
    nl: 'Interne serverfout',
  },
  UNAUTHORIZED: {
    ps: 'د لاسرسي اجازه نشته',
    fa: 'دسترسی غیرمجاز',
    en: 'Unauthorized',
    fr: 'Non autorisé',
    nl: 'Ongeautoriseerd',
  },
  INVALID_TOKEN: {
    ps: 'ناسم توکن',
    fa: 'توکن نامعتبر',
    en: 'Invalid or expired token',
    fr: 'Jeton invalide ou expiré',
    nl: 'Ongeldig of verlopen token',
  },
  FORBIDDEN: {
    ps: 'لاسرسی منع دی',
    fa: 'دسترسی ممنوع',
    en: 'Forbidden',
    fr: 'Interdit',
    nl: 'Verboden',
  },
  INVALID_CREDENTIALS: {
    ps: 'ناسم بریښنالیک یا پټنوم',
    fa: 'ایمیل یا رمز عبور نادرست',
    en: 'Invalid email or password',
    fr: 'Email ou mot de passe invalide',
    nl: 'Ongeldig e-mailadres of wachtwoord',
  },
  ADMIN_NOT_FOUND: {
    ps: 'مدیر ونه موندل شو',
    fa: 'مدیر یافت نشد',
    en: 'Admin not found',
    fr: 'Administrateur introuvable',
    nl: 'Beheerder niet gevonden',
  },
  ADMIN_CREATED: {
    ps: 'مدیر په بریالیتوب سره جوړ شو',
    fa: 'مدیر با موفقیت ایجاد شد',
    en: 'Admin created successfully',
    fr: 'Administrateur créé avec succès',
    nl: 'Beheerder succesvol aangemaakt',
  },
  TENANT_VERIFIED: {
    ps: 'پیرودونکی تایید شو',
    fa: 'مستأجر تأیید شد',
    en: 'Tenant verification status updated',
    fr: 'Statut de vérification du locataire mis à jour',
    nl: 'Verificatiestatus van huurder bijgewerkt',
  },
};

const defaultLocale: Locale = (process.env.DEFAULT_LOCALE as Locale) || 'ps';

export function t(key: string, locale?: Locale): string {
  const lang = locale || defaultLocale;
  return messages[key]?.[lang] || messages[key]?.['en'] || key;
}

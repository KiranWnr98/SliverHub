import { useEffect, useState } from 'react';

/* =========================================
   PAYMENT SETTINGS TYPE
========================================= */

export type PaymentSettings = {
  upiEnabled: boolean;
  cardEnabled: boolean;
  netBankingEnabled: boolean;
  walletEnabled: boolean;

  gateway: 'razorpay' | 'none';
  paymentMode: 'test' | 'live';
  razorpayKeyId: string;

  minimumOrderAmount: number;

  paymentInstructions: string;
};

const STORAGE_KEY = 'silverhub-payment-settings';

const PAYMENT_EVENT = 'silverhub-payments-changed';

/* =========================================
   DEFAULT PAYMENT SETTINGS
========================================= */

export const defaultPaymentSettings: PaymentSettings = {
  upiEnabled: true,
  cardEnabled: true,
  netBankingEnabled: false,
  walletEnabled: false,

  gateway: 'none',
  paymentMode: 'test',
  razorpayKeyId: '',

  minimumOrderAmount: 0,

  paymentInstructions: '',
};

/* =========================================
   GET PAYMENT SETTINGS
========================================= */

export function getPaymentSettings(): PaymentSettings {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return { ...defaultPaymentSettings };
    }

    const parsed: unknown = JSON.parse(saved);

    if (
      !parsed ||
      typeof parsed !== 'object' ||
      Array.isArray(parsed)
    ) {
      return { ...defaultPaymentSettings };
    }

    const storedSettings = parsed as Record<string, unknown>;
    const normalized = {
      ...defaultPaymentSettings,
      ...storedSettings,
    } as PaymentSettings & Record<string, unknown>;
    const legacySettings = [
      'codEnabled',
      'codCharges',
      'maximumCodAmount',
    ];
    const hasLegacySettings = legacySettings.some((key) =>
      Object.prototype.hasOwnProperty.call(storedSettings, key),
    );

    if (hasLegacySettings) {
      for (const key of legacySettings) {
        Reflect.deleteProperty(normalized, key);
      }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      } catch (error) {
        console.error('Unable to migrate saved payment settings.', error);
      }
    }

    return normalized;
  } catch (error) {
    console.error('Unable to read saved payment settings.', error);
    return { ...defaultPaymentSettings };
  }
}

/* =========================================
   SAVE PAYMENT SETTINGS
========================================= */

export function savePaymentSettings(
  settings: PaymentSettings
): void {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(settings)
  );

  window.dispatchEvent(
    new Event(PAYMENT_EVENT)
  );
}

/* =========================================
   LIVE PAYMENT SETTINGS HOOK
========================================= */

export function usePaymentSettings(): PaymentSettings {

  const [settings, setSettings] =
    useState<PaymentSettings>(getPaymentSettings);

  useEffect(() => {

    const refreshSettings = () => {
      setSettings(getPaymentSettings());
    };

    const handleStorage = (event: StorageEvent) => {
      if (
        event.key === STORAGE_KEY ||
        event.key === null
      ) {
        refreshSettings();
      }
    };

    window.addEventListener(
      PAYMENT_EVENT,
      refreshSettings
    );

    window.addEventListener(
      'storage',
      handleStorage
    );

    window.addEventListener(
      'focus',
      refreshSettings
    );

    refreshSettings();

    return () => {
      window.removeEventListener(
        PAYMENT_EVENT,
        refreshSettings
      );

      window.removeEventListener(
        'storage',
        handleStorage
      );

      window.removeEventListener(
        'focus',
        refreshSettings
      );
    };

  }, []);

  return settings;
}
import React from 'react';

interface RecaptchaNoticeProps {
  visible: boolean;
}

export const RecaptchaNotice: React.FC<RecaptchaNoticeProps> = ({ visible }) => {
  if (!visible) return null;

  return (
    <p className="mt-3 text-xs leading-relaxed text-slate-600">
      Dilindungi oleh Google reCAPTCHA v3.{' '}
      <a
        href="https://policies.google.com/privacy"
        target="_blank"
        rel="noreferrer"
        className="underline hover:text-navy-900"
      >
        Kebijakan Privasi
      </a>{' '}
      dan{' '}
      <a
        href="https://policies.google.com/terms"
        target="_blank"
        rel="noreferrer"
        className="underline hover:text-navy-900"
      >
        Persyaratan Layanan
      </a>{' '}
      Google berlaku.
    </p>
  );
};

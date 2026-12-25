import React, { useState } from 'react';
import { Button, Image, Input, Space, Upload, message } from 'antd';
import { FilePdfOutlined, UploadOutlined } from '@ant-design/icons';
import type { UploadProps } from 'antd';
import { uploadMediaFile } from '../../services/api';

interface ImageUploadInputProps {
  value?: string;
  onChange?: (val: string) => void;
  folder?: string;
  accept?: string;
  placeholder?: string;
}

export const ImageUploadInput: React.FC<ImageUploadInputProps> = ({
  value,
  onChange,
  folder = 'general',
  accept = 'image/*',
  placeholder = 'https://... atau klik tombol Upload',
}) => {
  const [uploading, setUploading] = useState(false);

  const customRequest: UploadProps['customRequest'] = async ({ file, onSuccess, onError }) => {
    setUploading(true);
    try {
      const url = await uploadMediaFile(file as File, folder);
      onChange?.(url);
      message.success('File berhasil diunggah');
      onSuccess?.({ url });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'Gagal mengunggah file';
      message.error(msg);
      onError?.(err as Error);
    } finally {
      setUploading(false);
    }
  };

  const isPdf = value?.toLowerCase().endsWith('.pdf');

  return (
    <div className="space-y-2">
      <Space.Compact className="w-full">
        <Input
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          allowClear
        />
        <Upload
          accept={accept}
          showUploadList={false}
          customRequest={customRequest}
          disabled={uploading}
        >
          <Button icon={<UploadOutlined />} loading={uploading}>
            Upload
          </Button>
        </Upload>
      </Space.Compact>

      {value && (
        <div className="mt-2">
          {isPdf ? (
            <a
              href={value}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-navy-700 underline"
            >
              <FilePdfOutlined /> Lihat Dokumen PDF Terunggah
            </a>
          ) : (
            <Image
              src={value}
              alt="Preview"
              height={96}
              className="rounded-lg border border-slate-200 object-cover"
              fallback="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='90'%3E%3Crect width='100%25' height='100%25' fill='%23eef3f9'/%3E%3C/svg%3E"
            />
          )}
        </div>
      )}
    </div>
  );
};

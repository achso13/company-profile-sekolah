import React, { useEffect, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import LinkExtension from '@tiptap/extension-link';
import ImageExtension from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import { Button, Divider, Space, Tooltip, Upload, message } from 'antd';
import {
  BoldOutlined,
  ItalicOutlined,
  OrderedListOutlined,
  PictureOutlined,
  RedoOutlined,
  UndoOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons';
import { uploadMediaFile } from '../../services/api';

interface RichTextEditorProps {
  value?: string;
  onChange?: (html: string) => void;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({ value = '', onChange }) => {
  const [uploadingImg, setUploadingImg] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit,
      LinkExtension.configure({ openOnClick: false }),
      ImageExtension,
      Placeholder.configure({ placeholder: 'Tulis isi berita sekolah secara lengkap di sini...' }),
    ],
    content: value,
    onUpdate: ({ editor: ed }) => {
      onChange?.(ed.getHTML());
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value || '', false);
    }
  }, [value, editor]);

  if (!editor) return null;

  const handleImageUpload = async (file: File) => {
    setUploadingImg(true);
    try {
      const url = await uploadMediaFile(file, 'news-content');
      editor.chain().focus().setImage({ src: url }).run();
      message.success('Gambar disisipkan ke artikel');
    } catch {
      message.error('Gagal mengunggah gambar');
    } finally {
      setUploadingImg(false);
    }
    return false;
  };

  return (
    <div className="tiptap-editor overflow-hidden rounded-lg border border-slate-300 bg-white">
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 px-2 py-1.5">
        <Space size={4} wrap>
          <Tooltip title="Tebal">
            <Button
              size="small"
              type={editor.isActive('bold') ? 'primary' : 'text'}
              icon={<BoldOutlined />}
              onClick={() => editor.chain().focus().toggleBold().run()}
            />
          </Tooltip>
          <Tooltip title="Miring">
            <Button
              size="small"
              type={editor.isActive('italic') ? 'primary' : 'text'}
              icon={<ItalicOutlined />}
              onClick={() => editor.chain().focus().toggleItalic().run()}
            />
          </Tooltip>
          <Divider type="vertical" />
          <Button
            size="small"
            type={editor.isActive('heading', { level: 2 }) ? 'primary' : 'text'}
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          >
            H2
          </Button>
          <Button
            size="small"
            type={editor.isActive('heading', { level: 3 }) ? 'primary' : 'text'}
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          >
            H3
          </Button>
          <Divider type="vertical" />
          <Tooltip title="Bullet List">
            <Button
              size="small"
              type={editor.isActive('bulletList') ? 'primary' : 'text'}
              icon={<UnorderedListOutlined />}
              onClick={() => editor.chain().focus().toggleBulletList().run()}
            />
          </Tooltip>
          <Tooltip title="Numbered List">
            <Button
              size="small"
              type={editor.isActive('orderedList') ? 'primary' : 'text'}
              icon={<OrderedListOutlined />}
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
            />
          </Tooltip>
          <Button
            size="small"
            type={editor.isActive('blockquote') ? 'primary' : 'text'}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
          >
            “Kutipan”
          </Button>
          <Divider type="vertical" />
          <Upload accept="image/*" showUploadList={false} beforeUpload={handleImageUpload}>
            <Tooltip title="Sisipkan Gambar">
              <Button size="small" type="text" icon={<PictureOutlined />} loading={uploadingImg}>
                Gambar
              </Button>
            </Tooltip>
          </Upload>
          <Divider type="vertical" />
          <Button
            size="small"
            type="text"
            icon={<UndoOutlined />}
            onClick={() => editor.chain().focus().undo().run()}
          />
          <Button
            size="small"
            type="text"
            icon={<RedoOutlined />}
            onClick={() => editor.chain().focus().redo().run()}
          />
        </Space>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
};

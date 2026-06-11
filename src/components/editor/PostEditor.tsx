"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Quote,
  Heading2,
  Link as LinkIcon,
  Image as ImageIcon,
  Undo,
  Redo,
  Eye,
  Edit3,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@/store";
import { Button } from "@/components/ui/Button";

interface PostEditorProps {
  content: string;
  onChange: (html: string) => void;
  onImageUpload?: (files: FileList | File[]) => Promise<string[]>;
}

function ToolbarButton({
  onClick,
  active,
  children,
  title,
}: {
  onClick: () => void;
  active?: boolean;
  children: React.ReactNode;
  title: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={cn(
        "p-2 rounded-lg transition-colors",
        active ? "bg-snoopy-yellow shadow-comic-sm" : "hover:bg-snoopy-pastel-blue"
      )}
    >
      {children}
    </button>
  );
}

export function PostEditor({ content, onChange, onImageUpload }: PostEditorProps) {
  const { previewMode, togglePreviewMode } = useEditorStore();

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Image.configure({ HTMLAttributes: { class: "rounded-xl max-w-full" } }),
      Link.configure({ openOnClick: false }),
      Placeholder.configure({ placeholder: "Comece a escrever sua história..." }),
    ],
    content,
    onUpdate: ({ editor: e }) => onChange(e.getHTML()),
    editorProps: {
      attributes: {
        class: "prose-snoopy min-h-[300px] p-4 focus:outline-none",
      },
    },
  });

  if (!editor) return null;

  function addLink() {
    if (!editor) return;
    const url = window.prompt("URL do link:");
    if (url) {
      editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    }
  }

  async function addImage() {
    if (!editor) return;
    if (onImageUpload) {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.multiple = true;
      input.onchange = async () => {
        if (!input.files?.length) return;
        const urls = await onImageUpload(input.files);
        urls.forEach((url) => editor.chain().focus().setImage({ src: url }).run());
      };
      input.click();
    } else {
      const url = window.prompt("URL da imagem:");
      if (url) editor.chain().focus().setImage({ src: url }).run();
    }
  }

  return (
    <div className="comic-card overflow-hidden">
      <div className="flex flex-wrap items-center gap-1 p-2 border-b-2 border-snoopy-black bg-snoopy-yellow-soft">
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          active={editor.isActive("bold")}
          title="Negrito"
        >
          <Bold className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          active={editor.isActive("italic")}
          title="Itálico"
        >
          <Italic className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          active={editor.isActive("heading", { level: 2 })}
          title="Título"
        >
          <Heading2 className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          active={editor.isActive("bulletList")}
          title="Lista"
        >
          <List className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          active={editor.isActive("orderedList")}
          title="Lista numerada"
        >
          <ListOrdered className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          active={editor.isActive("blockquote")}
          title="Citação"
        >
          <Quote className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton onClick={addLink} active={editor.isActive("link")} title="Link">
          <LinkIcon className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton onClick={addImage} title="Imagem">
          <ImageIcon className="w-4 h-4" />
        </ToolbarButton>
        <div className="w-px h-6 bg-snoopy-black mx-1" />
        <ToolbarButton onClick={() => editor.chain().focus().undo().run()} title="Desfazer">
          <Undo className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().redo().run()} title="Refazer">
          <Redo className="w-4 h-4" />
        </ToolbarButton>
        <div className="flex-1" />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={togglePreviewMode}
        >
          {previewMode ? (
            <>
              <Edit3 className="w-4 h-4" /> Editar
            </>
          ) : (
            <>
              <Eye className="w-4 h-4" /> Preview
            </>
          )}
        </Button>
      </div>

      {previewMode ? (
        <div
          className="prose-snoopy p-6 min-h-[300px] bg-white"
          dangerouslySetInnerHTML={{ __html: editor.getHTML() }}
        />
      ) : (
        <EditorContent editor={editor} className="bg-white" />
      )}
    </div>
  );
}

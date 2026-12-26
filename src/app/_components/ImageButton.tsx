"use client";
import { useState } from "react";
import { cn } from "cn";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faImage } from "@fortawesome/free-solid-svg-icons";
import { subButton } from "@/app/_components/styles";
import { toMessage } from "@/app/_utils/apiClient";
import { uploadImage } from "@/app/_utils/uploadImage";

type Props = {
  label: string;
  multiple?: boolean;
  onUploaded: (urls: string[]) => void;
  onError: (message: string | null) => void;
};

// パソコンやスマホの画像を選んで、アップロードするボタン
const ImageButton: React.FC<Props> = (props) => {
  const { label, multiple, onUploaded, onError } = props;
  const [isUploading, setIsUploading] = useState(false);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])];
    e.target.value = ""; // 同じ画像をもう一度選べるようにする
    if (files.length === 0) return;
    setIsUploading(true);
    onError(null);
    const urls: string[] = [];
    try {
      for (const file of files) urls.push(await uploadImage(file));
    } catch (err) {
      onError(toMessage(err));
    }
    // 途中で失敗しても、保存できた分は使う
    if (urls.length > 0) onUploaded(urls);
    setIsUploading(false);
  };

  return (
    <label
      className={cn(
        subButton,
        "focus-within:outline-2 focus-within:outline-accent",
        isUploading && "cursor-wait opacity-60",
      )}
    >
      <FontAwesomeIcon icon={faImage} className="mr-1.5" />
      {isUploading ? "読み込み中..." : label}
      <input
        type="file"
        accept="image/*"
        multiple={multiple}
        disabled={isUploading}
        onChange={handleChange}
        className="sr-only"
      />
    </label>
  );
};

export default ImageButton;

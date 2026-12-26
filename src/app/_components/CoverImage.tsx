"use client";
import { useState } from "react";
import Image from "next/image";

type Props = { url: string; alt: string };

// 記事のカバー画像。どのサイトの画像URLでも表示できるように
// unoptimized を付け、読み込めないときは代わりの枠を出す
const CoverImage: React.FC<Props> = ({ url, alt }) => {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-line">
      {failedUrl === url ? (
        <div className="flex h-full items-center justify-center text-sm text-mute">
          画像を読み込めませんでした
        </div>
      ) : (
        <Image
          src={url}
          alt={alt}
          fill
          unoptimized
          className="object-cover"
          onError={() => setFailedUrl(url)}
        />
      )}
    </div>
  );
};

export default CoverImage;

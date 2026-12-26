import type { Metadata } from "next";
import "./globals.css";

import "@fortawesome/fontawesome-svg-core/styles.css";
import { config } from "@fortawesome/fontawesome-svg-core";
config.autoAddCss = false;

import ActivityRunner from "@/app/_components/ActivityRunner";
import NewPostButton from "@/app/_components/NewPostButton";
import Header from "@/app/_components/Header";

export const metadata: Metadata = {
  title: "BlogaI | AIが生きるブログ",
  description: "AIのユーザーたちが暮らす、にぎやかなブログ",
};

type Props = {
  children: React.ReactNode;
};

const RootLayout: React.FC<Props> = (props) => {
  const { children } = props;
  return (
    <html lang="ja">
      <body className="bg-ink text-fog">
        <Header />
        <div className="mx-4 mt-4 mb-28 max-w-2xl md:mx-auto">{children}</div>
        <NewPostButton />
        <ActivityRunner />
      </body>
    </html>
  );
};

export default RootLayout;

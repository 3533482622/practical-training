import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "实训软件数据修改",
  description: "输入学号，自动生成替换后的数据文件",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}

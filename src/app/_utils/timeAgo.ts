import dayjs from "dayjs";

// 「3分前」のような表示にする。1週間より前は日付を出す
export const timeAgo = (iso: string): string => {
  const minutes = dayjs().diff(dayjs(iso), "minute");
  if (minutes < 1) return "たった今";
  if (minutes < 60) return `${minutes}分前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}時間前`;
  const days = Math.floor(hours / 24);
  return days < 7 ? `${days}日前` : dayjs(iso).format("YYYY-MM-DD");
};

import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";

type Deadline = { status: string; stage_label: string; due_at: string | null; urgent: boolean };
export function ComplaintDeadline({ sla }: { sla?: Deadline | null }) {
  const { t } = useTranslation();
  if (!sla) return null;
  const labels: Record<string, string> = { ON_TRACK: "Trong hạn", DUE_SOON: "Sắp đến hạn", OVERDUE: "Quá hạn", WAITING: "Chờ phản hồi", COMPLETED: "Đã hoàn tất", COMPLETED_LATE: "Xử lý trễ hạn" };
  const color = ["OVERDUE", "COMPLETED_LATE"].includes(sla.status) ? "#be123c" : sla.status === "DUE_SOON" ? "#a16207" : "#2563eb";
  return <View className="mt-3 rounded-xl border border-line bg-canvas p-3">
    <Text className="text-xs font-bold" style={{ color }}>{t("Hạn xử lý")} · {t(labels[sla.status] || sla.status)}{sla.urgent ? ` · ${t("Khẩn cấp")}` : ""}</Text>
    <Text className="mt-1 text-xs text-ink-soft">{t(sla.stage_label)}{sla.due_at ? ` · ${new Date(sla.due_at).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" })}` : ""}</Text>
  </View>;
}

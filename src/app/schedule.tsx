import { useTranslation } from "react-i18next";

import { useAppTheme } from "@/features/theme/ThemeProvider";
import { ActiveProfileGate } from "@/components/common/ActiveProfileGate";
import { EmptyState } from "@/components/ui/EmptyState";
import { FadeInView } from "@/components/ui/FadeInView";

import { DaySummary } from "@/features/schedule/components/DaySummary";
import { ScheduleHero } from "@/features/schedule/components/ScheduleHero";
import { ScheduleTimelineItem } from "@/features/schedule/components/ScheduleTimelineItem";
import { useSchedule } from "@/features/schedule/hooks/useSchedule";
import {
    ActivityIndicator,
    RefreshControl,
    ScrollView,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

function ScheduleContent() {
  const { t: tr } = useTranslation();

  const { COLORS } = useAppTheme();

  const s = useSchedule();
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-canvas">
      <ScheduleHero
        monthLabel={s.monthLabel}
        yearLabel={s.yearLabel}
        days={s.days}
        onBack={s.goBack}
        onToday={s.goToday}
        onPrev={s.goPrevWeek}
        onNext={s.goNextWeek}
        onSelect={s.selectDay}
      />

      {s.isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={COLORS.primary} size="large" />
        </View>
      ) : s.isError ? (
        <View className="px-5 pt-3">
          <EmptyState
            icon="alert-circle"
            title={tr("Không tải được dữ liệu")}
            message={tr("Kiểm tra kết nối và thử lại.")}
            actionLabel={tr("Thử lại")}
            onAction={s.refresh}
          />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={s.isRefreshing}
              onRefresh={s.refresh}
              tintColor={COLORS.primary}
            />
          }
          contentContainerStyle={{
            paddingTop: 12,
            paddingHorizontal: 20,
            paddingBottom: 32 + insets.bottom,
          }}
        >
          {/* key theo ngày: đổi ngày thì phần này chạy lại animation */}
          <FadeInView key={s.dateLabel}>
            <DaySummary
              title={s.dayTitle}
              dateLabel={s.dateLabel}
              count={s.summary.count}
              hoursLabel={s.summary.hoursLabel}
              incomeLabel={s.summary.incomeLabel}
            />
          </FadeInView>

          {s.rows.length === 0 ? (
            <FadeInView key={`empty-${s.dateLabel}`} delay={80}>
              <EmptyState
                icon="calendar"
                title={tr("Chưa có lịch làm")}
                message={tr("Ngày này chưa có ca làm việc. Sang tab \"Khả dụng\" để nhận thêm việc nhé.")}
                actionLabel={tr("Xem việc khả dụng")}
                onAction={s.goAvailableJobs}
              />
            </FadeInView>
          ) : (
            s.rows.map((row, index) => (
              <ScheduleTimelineItem
                key={`${s.dateLabel}-${row.id}`}
                row={row}
                index={index}
                onPress={s.openSchedule}
              />
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}

export default function ScheduleScreen() {
  return (
    <ActiveProfileGate>
      <ScheduleContent />
    </ActiveProfileGate>
  );
}

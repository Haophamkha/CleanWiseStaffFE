import { translate as defaultTranslate, getLocale } from "@/features/language/i18n";
import { useTranslation } from "react-i18next";
import { ENV } from "@/config/env";
import { useGetWorkerProfileQuery } from "@/features/auth/api/authApi";
import { useGetMySchedulesQuery } from "@/features/job/api/jobsApi";
import type { WorkerMySchedule } from "@/features/schedule/types/Schedule";
import { useSingleNavigate } from "@/hooks/useSingleNavigate";
import { toYMD } from "@/utils/format";
import { router } from "expo-router";
import { useMemo } from "react";

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatCurrency(value: string | number | null | undefined, translateText = defaultTranslate) {
  if (value === null || value === undefined) return null;
  const num = Number(value);
  if (Number.isNaN(num)) return null;
  return new Intl.NumberFormat(getLocale(translateText), {
    style: "currency",
    currency: "VND",
  }).format(num);
}

function formatHours(totalHours: number) {
  return Number.isInteger(totalHours)
    ? String(totalHours)
    : totalHours.toFixed(1);
}

export function useHomeData() {
  const { t: tr } = useTranslation();

  const { data: profile, isLoading } = useGetWorkerProfileQuery();
  const isActive = profile?.status === "ACTIVE";

  const today = toYMD(new Date());
  const { currentData: mySchedules, isLoading: isLoadingSchedules } =
    useGetMySchedulesQuery({ date_from: today, date_to: today }, { skip: !isActive, refetchOnMountOrArgChange: true });

  const todaySchedules = useMemo(() => {
    const today = new Date();
    return ((mySchedules ?? []) as WorkerMySchedule[])
      .filter((s) => isSameDay(new Date(s.scheduled_start), today))
      .sort(
        (a, b) =>
          new Date(a.scheduled_start).getTime() -
          new Date(b.scheduled_start).getTime(),
      );
  }, [mySchedules, tr]);

  const totalHoursToday = useMemo(
    () =>
      todaySchedules.reduce((sum, s) => {
        const ms =
          new Date(s.scheduled_end).getTime() -
          new Date(s.scheduled_start).getTime();
        return sum + ms / 3600000;
      }, 0),
    [todaySchedules, tr],
  );

  const totalIncomeToday = useMemo(
    () =>
      todaySchedules.reduce((sum, s) => {
        const val = Number(s.price);
        return sum + (Number.isNaN(val) ? 0 : val);
      }, 0),
    [todaySchedules, tr],
  );

  const navigateOnce = useSingleNavigate();

  const openSchedule = () => navigateOnce(() => router.push("/schedule"));

  const openJob = (id: number, bookingId: number) =>
    navigateOnce(() =>
      router.push({
        pathname: "/jobs/[id]",
        params: { id: String(id), source: "mine", bookingId: String(bookingId) },
      }),
    );

  const goAvailableJobs = () => router.push("/(tabs)/jobs");

  const workerName = profile
    ? `${profile.first_name ?? ""} ${profile.last_name ?? ""}`.trim() ||
      profile.username ||
      tr("bạn")
    : tr("bạn");

  const workerAvatar = profile?.portrait
    ? profile.portrait.startsWith("http")
      ? profile.portrait
      : `${ENV.API_URL}${profile.portrait}`
    : null;

  return {
    profile,
    isLoading,
    isActive,
    isLoadingSchedules,
    todaySchedules,
    stats: {
      count: todaySchedules.length,
      hours: formatHours(totalHoursToday),
      income: formatCurrency(totalIncomeToday, tr) ?? "—",
    },
    workerName,
    workerAvatar,
    openSchedule,
    openJob,
    goAvailableJobs,
  };
}

import { useTranslation } from "react-i18next";

import {
    useDeletePaymentMethodMutation,
    useGetPaymentMethodsQuery,
    useSetDefaultPaymentMethodMutation,
} from "@/features/payment/api/paymentMethodApi";
import type { PaymentMethod } from "@/features/payment/types/PaymentMethod";
import { showErrorToast, showSuccessToast } from "@/utils/toast";
import { router } from "expo-router";
import { AppState } from "react-native";
import { useEffect, useState } from "react";

export function usePaymentMethods() {
  const { t: tr } = useTranslation();

  const {
    data: methods = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetPaymentMethodsQuery();
  const [setDefault, { isLoading: isSettingDefault }] =
    useSetDefaultPaymentMethodMutation();
  const [deleteMethod, { isLoading: isDeleting }] =
    useDeletePaymentMethodMutation();
  const isMutating = isSettingDefault || isDeleting;

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void refetch();
    });
    return () => subscription.remove();
  }, [refetch]);

  const [deleteTarget, setDeleteTarget] = useState<PaymentMethod | null>(null);
  const [deleteVisible, setDeleteVisible] = useState(false);

  const handleSetDefault = async (method: PaymentMethod) => {
    try {
      await setDefault(method.id).unwrap();
      showSuccessToast(tr("Đã đặt làm tài khoản mặc định"));
    } catch {
      showErrorToast(tr("Không thể cập nhật"), tr("Vui lòng thử lại sau."));
    }
  };

  // Bấm "Xóa" trên thẻ -> hỏi xác nhận (trước đây là Alert.alert)
  const requestDelete = (method: PaymentMethod) => {
    setDeleteTarget(method);
    setDeleteVisible(true);
  };

  const cancelDelete = () => setDeleteVisible(false);

  const confirmDelete = async () => {
    const method = deleteTarget;
    setDeleteVisible(false);
    if (!method) return;
    try {
      await deleteMethod(method.id).unwrap();
      showSuccessToast(tr("Đã gỡ tài khoản ngân hàng"));
    } catch {
      showErrorToast(tr("Không thể gỡ"), tr("Vui lòng thử lại sau."));
    }
  };

  const deleteMessage = deleteTarget
    ? tr("Bạn có chắc muốn gỡ {{value0}} {{value1}}?", { value0: deleteTarget.bank_name, value1: deleteTarget.account_number_masked })
    : "";

  const goAdd = () => router.push("/payment-methods/add");

  return {
    methods,
    isLoading,
    isError,
    isRefreshing: isFetching && !isLoading,
    refetch,
    isMutating,
    handleSetDefault,
    requestDelete,
    deleteVisible,
    deleteMessage,
    cancelDelete,
    confirmDelete,
    goAdd,
  };
}

import { useTranslation } from "react-i18next";

import { useAppTheme } from "@/features/theme/ThemeProvider";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { TYPE } from "@/constants/theme";
import PaymentMethodCard from "@/features/payment/components/PaymentMethodCard";
import { usePaymentMethods } from "@/features/payment/hooks/usePaymentMethods";
import { SimpleHeader } from "@/features/profile-setup/components/SimpleHeader";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function WorkerPaymentMethodsScreen() {
  const { t: tr } = useTranslation();

  const { COLORS } = useAppTheme();

  const insets = useSafeAreaInsets();
  const p = usePaymentMethods();
  const isEmpty = p.methods.length === 0;

  return (
    <View className="flex-1 bg-canvas">
      <SimpleHeader
        title={tr("Tài khoản ngân hàng")}
        subtitle={tr("Quản lý tài khoản nhận thu nhập")}
      />

      {p.isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={COLORS.primary} size="large" />
          <Text className="text-ink-soft mt-3">{tr("Đang tải tài khoản...")}</Text>
        </View>
      ) : p.isError ? (
        <View className="flex-1 justify-center px-5">
          <EmptyState
            icon="alert-circle"
            title={tr("Không tải được dữ liệu")}
            message={tr("Kiểm tra kết nối và thử lại.")}
            actionLabel={tr("Thử lại")}
            onAction={() => p.refetch()}
          />
        </View>
      ) : (
        <FlatList
          style={{ flex: 1 }}
          data={p.methods}
          keyExtractor={(item) => String(item.id)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 8,
            paddingBottom: 24,
            flexGrow: isEmpty ? 1 : undefined,
            justifyContent: isEmpty ? "center" : undefined,
          }}
          refreshControl={
            <RefreshControl
              refreshing={p.isRefreshing}
              onRefresh={() => { void p.refetch(); }}
              tintColor={COLORS.primary}
            />
          }
          ListHeaderComponent={
            isEmpty ? undefined : (
              <Text
                className="text-ink-muted text-xs mb-2.5 ml-1"
                style={[TYPE.label, { letterSpacing: 1 }]}
              >
                {tr("TÀI KHOẢN ĐÃ LƯU")}</Text>
            )
          }
          renderItem={({ item }) => (
            <PaymentMethodCard
              method={item}
              disabled={p.isMutating}
              onSetDefault={p.handleSetDefault}
              onDelete={p.requestDelete}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon="credit-card"
              title={tr("Chưa có tài khoản nào")}
              message={tr("Thêm tài khoản ngân hàng để chuẩn bị nhận thu nhập từ CleanWise.")}
            />
          }
        />
      )}

      {!p.isError && (
        <View
          className="px-5 pt-3"
          style={{ paddingBottom: Math.max(insets.bottom, 16) }}
        >
          <PrimaryButton
            label={tr("Thêm phương thức")}
            variant="primary"
            icon="plus"
            onPress={p.goAdd}
          />
        </View>
      )}

      <ConfirmModal
        visible={p.deleteVisible}
        title={tr("Xóa tài khoản?")}
        message={p.deleteMessage}
        confirmLabel={tr("Xóa")}
        cancelLabel={tr("Hủy")}
        onConfirm={p.confirmDelete}
        onCancel={p.cancelDelete}
      />
    </View>
  );
}

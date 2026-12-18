import { translate as defaultTranslate } from "@/features/language/i18n";
import { useTranslation } from "react-i18next";
import {
    useCreateBankPaymentMethodMutation,
    useGetBankCatalogQuery,
    useGetPaymentMethodOptionsQuery,
} from "@/features/payment/api/paymentMethodApi";
import type {
    BankCatalogItem,
    PaymentMethodOption,
} from "@/features/payment/types/PaymentMethod";
import { showSuccessToast } from "@/utils/toast";
import type { Feather } from "@expo/vector-icons";
import { goBackOrReplace } from "@/utils/navigation";
import { useMemo, useState, type ComponentProps } from "react";
import { Alert } from "react-native";

type FeatherName = ComponentProps<typeof Feather>["name"];

type Step = "options" | "bank-form";

export type OptionView = {
  option: PaymentMethodOption;
  icon: FeatherName;
  available: boolean;
  statusLabel: string;
};

const optionIcon = (code: PaymentMethodOption["code"]): FeatherName => {
  if (code === "MOMO") return "smartphone";
  if (code === "VNPAY") return "shopping-bag";
  return "credit-card";
};

const getFirstError = (error: any, translateText = defaultTranslate) => {
  const errors = error?.data?.errors;
  if (errors && typeof errors === "object") {
    const first = Object.values(errors).flat().find(Boolean);
    if (typeof first === "string") return first;
  }
  return error?.data?.message || translateText("Không thể lưu tài khoản. Vui lòng thử lại.");
};

export function useAddPaymentMethod() {
  const { t: tr } = useTranslation();

  const [step, setStep] = useState<Step>("options");
  const [selectedBank, setSelectedBank] = useState<BankCatalogItem | null>(
    null,
  );
  const [accountNumber, setAccountNumber] = useState("");
  const [accountHolderName, setAccountHolderName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [isDefault, setIsDefault] = useState(false);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [error, setError] = useState("");

  const { data: options = [], isLoading: isLoadingOptions } =
    useGetPaymentMethodOptionsQuery();
  const {
    data: banks = [],
    isLoading: isLoadingBanks,
    isError: isBankError,
    refetch: refetchBanks,
  } = useGetBankCatalogQuery(undefined, { skip: step !== "bank-form" });
  const [createBankMethod, { isLoading: isSaving }] =
    useCreateBankPaymentMethodMutation();
  const visibleOptions = useMemo<PaymentMethodOption[]>(
    () =>
      options.length
        ? options
        : [
            { code: "MOMO", name: tr("Ví MoMo"), status: "COMING_SOON" },
            { code: "VNPAY", name: "VNPAY", status: "COMING_SOON" },
            {
              code: "BANK_ACCOUNT",
              name: tr("Tài khoản ngân hàng"),
              status: "AVAILABLE",
            },
          ],
    [options, tr],
  );

  const optionViews = useMemo<OptionView[]>(
    () =>
      visibleOptions.map((option) => {
        const available = option.status === "AVAILABLE";
        return {
          option,
          icon: optionIcon(option.code),
          available,
          statusLabel: available ? tr("Có thể thêm ngay") : tr("Sắp hỗ trợ"),
        };
      }),
    [visibleOptions, tr],
  );

  const handleBack = () => {
    if (isSaving) return;
    if (step === "bank-form") {
      setStep("options");
      setError("");
    } else {
      goBackOrReplace("/payment-methods");
    }
  };

  const handleOption = (option: PaymentMethodOption) => {
    if (option.code === "BANK_ACCOUNT" && option.status === "AVAILABLE") {
      setStep("bank-form");
      return;
    }
    Alert.alert(
      tr("Sắp hỗ trợ"),
      tr("CleanWise đang hoàn thiện tính năng liên kết {{value0}}.", { value0: option.name }),
    );
  };

  const changeAccountNumber = (value: string) => {
    setAccountNumber(value.replace(/\D/g, ""));
    setError("");
  };

  const changeAccountHolderName = (value: string) => {
    setAccountHolderName(value);
    setError("");
  };

  const openPicker = () => setPickerVisible(true);
  const closePicker = () => setPickerVisible(false);
  const selectBank = (bank: BankCatalogItem) => {
    setSelectedBank(bank);
    setPickerVisible(false);
    setError("");
  };

  const handleSubmit = async () => {
    const normalizedAccount = accountNumber.replace(/\s/g, "");
    if (!selectedBank) return setError(tr("Vui lòng chọn ngân hàng."));
    if (!/^\d{6,19}$/.test(normalizedAccount)) {
      return setError(tr("Số tài khoản phải gồm từ 6 đến 19 chữ số."));
    }
    if (accountHolderName.trim().length < 2) {
      return setError(tr("Vui lòng nhập tên chủ tài khoản."));
    }
    setError("");
    try {
      await createBankMethod({
        bank_bin: selectedBank.bin,
        bank_code: selectedBank.code,
        bank_name: selectedBank.short_name || selectedBank.name,
        account_number: normalizedAccount,
        account_holder_name: accountHolderName.trim().toLocaleUpperCase("vi"),
        display_name: displayName.trim() || undefined,
        is_default: isDefault,
      }).unwrap();
      showSuccessToast(tr("Đã thêm tài khoản ngân hàng"));
      goBackOrReplace("/payment-methods");
    } catch (requestError) {
      setError(getFirstError(requestError, tr));
    }
  };

  return {
    step,
    headerTitle:
      step === "options" ? tr("Thêm phương thức") : tr("Thêm tài khoản ngân hàng"),
    isSaving,
    error,
    handleBack,
    handleSubmit,

    // Bước 1: chọn phương thức
    isLoadingOptions,
    optionViews,
    handleOption,

    // Bước 2: form ngân hàng
    banks,
    bankLabel: isLoadingBanks
      ? tr("Đang tải ngân hàng...")
      : selectedBank?.short_name || tr("Chọn ngân hàng"),
    hasBank: !!selectedBank,
    bankDisabled: isLoadingBanks || isBankError,
    isBankError,
    refetchBanks,
    pickerVisible,
    openPicker,
    closePicker,
    selectBank,
    accountNumber,
    changeAccountNumber,
    accountHolderName,
    changeAccountHolderName,
    displayName,
    setDisplayName,
    isDefault,
    setIsDefault,
  };
}

export type AddPaymentMethodState = ReturnType<typeof useAddPaymentMethod>;

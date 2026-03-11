import { useLanguage } from '@/contexts/LanguageContext';

export const useMenuTranslations = () => {
  const { t } = useLanguage();

  const getMenuSections = () => {
    return [
      {
        title: "",
        items: [
          {
            title: t("common.home"),
            url: "/dashboard",
            description: t("common.home"),
          },
        ],
      },
      {
        title: t("system.title"),
        items: [
          {
            title: t("system.title"),
            description: t("system.title"),
            submenu: [
              { title: t("system.company"), description: t("system.company") },
              { title: t("system.branches"), description: t("system.branches") },
              { title: t("system.users"), description: t("system.users") },
              { title: t("system.roles"), description: t("system.roles") },
            ],
          },
        ],
      },
      {
        title: t("gym.title"),
        items: [
          {
            title: t("gym.dashboard"),
            description: t("gym.dashboard"),
          },
          {
            title: t("gym.membership.title"),
            description: t("gym.membership.title"),
            submenu: [
              { title: t("gym.membership.management"), description: t("gym.membership.management") },
              { title: t("gym.membership.barcode"), description: t("gym.membership.barcode") },
              { title: t("gym.membership.barcodeManagement"), description: t("gym.membership.barcodeManagement") },
              { title: t("gym.membership.settings"), description: t("gym.membership.settings") },
            ],
          },
          {
            title: t("gym.subscriptions.title"),
            description: t("gym.subscriptions.title"),
            submenu: [
              { title: t("gym.subscriptions.addNew"), description: t("gym.subscriptions.addNew") },
              { title: t("gym.subscriptions.special"), description: t("gym.subscriptions.special") },
              { title: t("gym.subscriptions.timeBased"), description: t("gym.subscriptions.timeBased") },
              { title: t("gym.subscriptions.transfers"), description: t("gym.subscriptions.transfers") },
              { title: t("gym.subscriptions.transfer"), description: t("gym.subscriptions.transfer") },
              { title: t("gym.subscriptions.refunds"), description: t("gym.subscriptions.refunds") },
              { title: t("gym.subscriptions.receipts"), description: t("gym.subscriptions.receipts") },
              { title: t("gym.subscriptions.financialReports"), description: t("gym.subscriptions.financialReports") },
              { title: t("gym.subscriptions.discounts"), description: t("gym.subscriptions.discounts") },
              { title: t("gym.subscriptions.settings"), description: t("gym.subscriptions.settings") },
              { title: t("gym.subscriptions.memberForm"), description: t("gym.subscriptions.memberForm") },
            ],
          },
          {
            title: t("gym.lockers.title"),
            description: t("gym.lockers.title"),
            submenu: [
              { title: t("gym.lockers.list"), description: t("gym.lockers.list") },
              { title: t("gym.lockers.add"), description: t("gym.lockers.add") },
              { title: t("gym.lockers.settings"), description: t("gym.lockers.settings") },
            ],
          },
        ],
      },
    ];
  };

  return { getMenuSections };
};


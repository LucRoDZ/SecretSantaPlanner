export const A = ({ t }: { t: (k: string) => string }) => (
  <div>
    <button aria-label={t("a.label")}>{t("a.cta")}</button>
    <img alt="" src="/x.png" />
    {/* slop-allow: brand name is not translated */}
    <p title="Brand">ok</p>
  </div>
);

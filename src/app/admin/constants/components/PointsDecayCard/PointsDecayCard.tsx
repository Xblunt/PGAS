"use client";

import React, { useEffect, useMemo, useState } from "react";
import { observer } from "mobx-react-lite";
import { NumberInput } from "@/components/inputs";
import { DefaultButton } from "@/components/buttons";
import { ButtonVariant } from "@/models/types";
import { BlockLoader } from "@/components/loader";
import { ConstantService } from "@/services";
import { useToast } from "@/app/ToastProvider";
import { AchievementDecayConfig } from "@/models/Constant";
import {
  SettingCard,
  CardHeader,
  CardTitle,
  CardHint,
  FieldsRow,
  PreviewBox,
  CardActions,
} from "../../page.styles";

const clampPeriod = (value: number) => Math.max(0, Math.floor(Number(value) || 0));
const clampCoef = (value: number) => Math.min(100, Math.max(0, Number(value) || 0));

const PointsDecayCard: React.FC = () => {
  const constantService = ConstantService.getInstance();
  const { showToast } = useToast();

  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [initial, setInitial] = useState<AchievementDecayConfig>({ period: 0, coefficient: 0 });
  const [period, setPeriod] = useState<number>(0);
  const [coefficient, setCoefficient] = useState<number>(0);

  useEffect(() => {
    constantService
      .getAchievementDecay()
      .then((config) => {
        setInitial(config);
        setPeriod(config.period);
        setCoefficient(config.coefficient);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const dirty = period !== initial.period || coefficient !== initial.coefficient;

  const preview = useMemo(() => {
    const p = clampPeriod(period);
    const k = clampCoef(coefficient);

    if (p <= 0) {
      return "Затухание выключено — баллы за достижения не уменьшаются со временем.";
    }
    if (k <= 0) {
      return `Период задан (${p} дн.), но коэффициент равен 0 — баллы фактически не уменьшаются.`;
    }

    const steps = [0, 1, 2, 3].map((n) => {
      const remain = Math.max(0, 100 - n * k);
      const from = n * p;
      return { from, remain };
    });

    return (
      <>
        Через сколько дней с даты достижения останется:
        <br />
        {steps.map((s, i) => (
          <span key={i}>
            {s.from === 0 ? "0" : s.from}
            {i === steps.length - 1 ? "+" : `–${steps[i + 1].from}`} дн. — <b>{s.remain}%</b>
            {i < steps.length - 1 ? "  ·  " : ""}
          </span>
        ))}
      </>
    );
  }, [period, coefficient]);

  const handleSave = () => {
    setSaving(true);
    constantService
      .updateAchievementDecay({ period: clampPeriod(period), coefficient: clampCoef(coefficient) })
      .then((saved) => {
        setInitial(saved);
        setPeriod(saved.period);
        setCoefficient(saved.coefficient);
        showToast("Настройка затухания баллов сохранена", "success");
      })
      .catch(() => {})
      .finally(() => setSaving(false));
  };

  return (
    <SettingCard>
      <CardHeader>
        <CardTitle>Затухание баллов за давность достижения</CardTitle>
        <CardHint>
          Баллы старых достижений уменьшаются ступенчато: пока не прошёл первый полный период,
          баллы не меняются; далее за каждый истёкший период они снижаются на заданный процент.
          Период <b>0</b> полностью отключает затухание.
        </CardHint>
      </CardHeader>

      {loading ? (
        <BlockLoader minHeight={120} />
      ) : (
        <>
          <FieldsRow>
            <NumberInput
              label="Период, дней"
              value={period}
              min={0}
              onChange={(value) => setPeriod(clampPeriod(value))}
              fullWidth
            />
            <NumberInput
              label="Коэффициент, % за период"
              value={coefficient}
              min={0}
              max={100}
              onChange={(value) => setCoefficient(clampCoef(value))}
              fullWidth
            />
          </FieldsRow>

          <PreviewBox>{preview}</PreviewBox>

          <CardActions>
            <DefaultButton
              variant={ButtonVariant.PRIMARY}
              onClick={handleSave}
              disabled={saving || !dirty}
            >
              Сохранить
            </DefaultButton>
          </CardActions>
        </>
      )}
    </SettingCard>
  );
};

export default observer(PointsDecayCard);

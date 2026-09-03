"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { DefaultInput, DropdownInput, TextareaInput } from "@/components/inputs";
import Checkbox from "@/components/checkbox";
import { ButtonVariant } from "@/models/types";
import Modal from "@/components/modal";
import {
  AchievementStatus,
  CreateAchievement,
  UpdateAndViewAchievement,
} from "@/models/Achievement";
import { AchievementService, CategoryService, UserService } from "@/services";
import { Category, SubCategory } from "@/models/Category";
import { AchievementPointsInfo, DeclineReason } from "@/components/achievementPoints";
import { DraftNote } from "../../page.styles";

export interface CreateAchievementFormProps {
  onClose: () => void;
  /** Задан -> режим просмотра/редактирования существующего достижения. */
  achievementUuid?: string;
}

/**
 * Подача и редактирование достижения.
 *
 * Категория выбирается здесь же, а не задаётся снаружи: экран студента — это
 * один список всех его достижений, а не набор разделов, поэтому «добавить
 * достижение» — единое действие, и раздел выбирается уже внутри формы.
 *
 * Достижение в статусах «Подтвержденный» и «Использован» бек править не даёт
 * (service/achievement.go), поэтому форма для них открывается только на чтение.
 *
 * Создание всегда заводит достижение как черновик; «Подать на рассмотрение
 * сразу» лишь дополнительно дёргает /achievement/submit сразу после /achievement
 * — саму подачу и её отзыв обычно делают отдельной кнопкой в списке
 * (AchievementCard), эта форма только для удобства «одним действием».
 */
const CreateAchievementForm: React.FC<CreateAchievementFormProps> = (props) => {
  const achievementService = AchievementService.getInstance();
  const categoryService = CategoryService.getInstance();
  const userService = UserService.getInstance();

  const isCreating = !props.achievementUuid;

  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [subcategoriesLoading, setSubcategoriesLoading] = useState<boolean>(false);

  const [achievementData, setAchievementData] = useState<UpdateAndViewAchievement | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategoriesData, setSubcategoriesData] = useState<SubCategory[]>([]);

  const [categoryUuid, setCategoryUuid] = useState<string>("");
  const [categoryPoints, setCategoryPoints] = useState<number>(0);
  const [attachmentLink, setAttachmentLink] = useState<string>("");
  const [attachmentLinkValid, setAttachmentLinkValid] = useState<boolean>(false);
  const [comment, setComment] = useState<string>("");
  const [commentValid, setCommentValid] = useState<boolean>(false);
  const [achievementDate, setAchievementDate] = useState<string>("");
  const [achievementDateValid, setAchievementDateValid] = useState<boolean>(false);
  const [status, setStatus] = useState<string>("");
  const [selectedValues, setSelectedValues] = useState<Record<string, string>>({});
  const [selectedPoints, setSelectedPoints] = useState<Record<string, number>>({});
  // Подать сразу после создания — включено по умолчанию, чтобы для тех, кому
  // разделение «загрузить» / «подать» не нужно, поведение осталось прежним:
  // одно действие вместо двух. Кто хочет сперва собрать несколько достижений
  // и подать их разом под конкретный отбор — снимает галочку.
  const [submitNow, setSubmitNow] = useState<boolean>(true);

  // Редактировать можно только то, что ещё не зачтено: бек вернёт 409 на
  // попытку изменить подтверждённое или использованное достижение.
  const readOnly =
    !isCreating &&
    (status === AchievementStatus.APPROVED || status === AchievementStatus.USED);

  /**
   * Итог до понижений: баллы самой категории плюс баллы выбранных значений
   * подкатегорий — ровно так же, как считает бек. Раньше здесь суммировались
   * только подкатегории, и предварительная оценка была занижена на стоимость
   * самой категории.
   */
  const totalPoints = useMemo(
    () => Object.values(selectedPoints).reduce((sum, points) => sum + points, categoryPoints),
    [selectedPoints, categoryPoints]
  );

  const applySubcategoryDefaults = useCallback((subcategories: SubCategory[]) => {
    const values: Record<string, string> = {};
    const points: Record<string, number> = {};

    subcategories.forEach((subcategory) => {
      const first = subcategory.values?.[0];
      if (!first) return;
      values[subcategory.uuid || ""] = first.name;
      points[subcategory.uuid || ""] = first.points;
    });

    setSelectedValues(values);
    setSelectedPoints(points);
  }, []);

  // --- загрузка ---

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      try {
        if (props.achievementUuid) {
          const data = await achievementService.getAchievementById(props.achievementUuid);
          if (cancelled) return;

          setAchievementData(data);
          setCategoryUuid(data.category.uuid || "");
          setCategoryPoints(Number(data.category.points) || 0);
          setAttachmentLink(data.attachment_link);
          setAttachmentLinkValid(true);
          setComment(data.comment || "");
          setCommentValid(true);
          setAchievementDate(data.achievement_date);
          setAchievementDateValid(true);
          setStatus(data.status || "");

          const values: Record<string, string> = {};
          const points: Record<string, number> = {};
          data.subcategories.forEach((sub) => {
            values[sub.uuid] = sub.selected_value;
            points[sub.uuid] = sub.points;
          });
          setSelectedValues(values);
          setSelectedPoints(points);

          setSubcategoriesData(
            data.subcategories.map((sub) => ({
              uuid: sub.uuid,
              name: sub.name,
              points: sub.points,
              parent_uuid: data.category.uuid,
              values: sub.available_values.map((value) => ({ name: value, points: sub.points || 0 })),
            }))
          );
        } else {
          const list = await categoryService.getCategories();
          if (cancelled) return;
          setCategories(list || []);
        }
      } catch (error) {
        console.error("Ошибка загрузки данных:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [props.achievementUuid]);

  /**
   * Смена категории при создании: подтягиваем её подкатегории и сбрасываем
   * прежний выбор — значения принадлежат конкретной категории, переносить их
   * в другую нельзя.
   */
  const handleCategoryChange = async (uuid: string) => {
    const category = categories.find((c) => c.uuid === uuid);
    setCategoryUuid(uuid);
    setCategoryPoints(Number(category?.points) || 0);
    setSelectedValues({});
    setSelectedPoints({});
    setSubcategoriesData([]);

    if (!uuid) return;

    setSubcategoriesLoading(true);
    try {
      const subcategories = await userService.getSubcategoriesByParent(uuid);
      setSubcategoriesData(subcategories || []);
      applySubcategoryDefaults(subcategories || []);
    } catch (error) {
      console.error("Ошибка загрузки подкатегорий:", error);
    } finally {
      setSubcategoriesLoading(false);
    }
  };

  const handleSubcategoryChange = (subcategoryUuid: string, value: string) => {
    const subcategory = subcategoriesData.find((sub) => sub.uuid === subcategoryUuid);
    const selected = subcategory?.values.find((item) => item.name === value);
    if (!selected) return;

    setSelectedValues((prev) => ({ ...prev, [subcategoryUuid]: value }));
    setSelectedPoints((prev) => ({ ...prev, [subcategoryUuid]: selected.points }));
  };

  // --- валидация ---

  const isFormValid = useMemo(() => {
    if (readOnly) return false;

    const linkFilled = attachmentLinkValid && attachmentLink.trim().length > 0;
    const dateFilled = achievementDateValid && achievementDate.trim().length === 10;
    const commentFilled = commentValid && comment.trim().length > 0;
    const categoryChosen = categoryUuid.trim().length > 0;

    // Подкатегорий может не быть вовсе — это нормально; но если они есть,
    // значение должно быть выбрано у каждой.
    const subcategoriesFilled = subcategoriesData.every((sub) => {
      const value = selectedValues[sub.uuid || ""];
      return value && value.trim().length > 0;
    });

    return linkFilled && dateFilled && commentFilled && categoryChosen && subcategoriesFilled;
  }, [
    readOnly,
    attachmentLink,
    attachmentLinkValid,
    achievementDate,
    achievementDateValid,
    comment,
    commentValid,
    categoryUuid,
    selectedValues,
    subcategoriesData,
  ]);

  const handleSave = async () => {
    if (!isFormValid) return;

    const subcategories = Object.entries(selectedValues)
      .filter(([, value]) => !!value)
      .map(([uuid, selected_value]) => ({ uuid, selected_value }));

    const categoryName =
      categories.find((c) => c.uuid === categoryUuid)?.name ||
      achievementData?.category.name ||
      "";

    const payload: CreateAchievement = {
      uuid: props.achievementUuid,
      name: categoryName,
      comment: comment || undefined,
      attachment_link: attachmentLink,
      category_uuid: categoryUuid,
      category_name: categoryName,
      achievement_date: achievementDate,
      subcategories,
    };

    setSaving(true);
    try {
      if (isCreating) {
        const newUuid = await userService.createAchievement(payload);
        if (submitNow && newUuid) {
          await userService.submitAchievement(newUuid);
        }
      } else {
        await userService.updateAchievement(props.achievementUuid as string, payload);
      }
      props.onClose();
    } catch (error) {
      console.error("Ошибка сохранения:", error);
    } finally {
      setSaving(false);
    }
  };

  const title = isCreating
    ? "Новое достижение"
    : readOnly
      ? "Просмотр достижения"
      : "Редактирование достижения";

  const buttons = readOnly
    ? [{ text: "Закрыть", variant: ButtonVariant.OUTLINE, onClick: props.onClose }]
    : [
        { text: "Закрыть", variant: ButtonVariant.OUTLINE, onClick: props.onClose },
        {
          text: "Сохранить",
          variant: ButtonVariant.PRIMARY,
          onClick: handleSave,
          disabled: !isFormValid || saving,
        },
      ];

  return (
    <Modal
      title={title}
      fullWidth
      loading={loading || saving}
      onClose={props.onClose}
      maxWidth={640}
      buttons={buttons}
    >
      <div className="form">
        {isCreating ? (
          <DropdownInput
            label="Категория"
            value={categoryUuid}
            options={categories.map((category) => ({
              value: category.uuid || "",
              label: `${category.name} — ${category.points} б.`,
            }))}
            placeholder="Выберите категорию..."
            fullWidth
            onChange={(value) => handleCategoryChange(String(value))}
          />
        ) : (
          <DefaultInput
            label="Категория"
            value={achievementData?.category.name || ""}
            onChange={() => {}}
            fullWidth
            disabled
          />
        )}

        {subcategoriesLoading ? (
          <DefaultInput label="Подкатегории" value="Загрузка…" onChange={() => {}} fullWidth disabled />
        ) : (
          subcategoriesData.map((subcategory) => (
            <DropdownInput
              key={subcategory.uuid}
              label={subcategory.name}
              value={selectedValues[subcategory.uuid || ""] || ""}
              options={subcategory.values.map((item) => ({ value: item.name, label: item.name }))}
              placeholder="Выберите значение..."
              fullWidth
              disabled={readOnly}
              onChange={(value) => handleSubcategoryChange(subcategory.uuid || "", String(value))}
            />
          ))
        )}

        <DefaultInput
          label="Сумма баллов до пересчёта"
          value={String(Math.round(totalPoints * 100) / 100)}
          onChange={() => {}}
          fullWidth
          disabled
        />

        {!isCreating && achievementData && (
          <AchievementPointsInfo
            basePointAmount={achievementData.base_point_amount}
            pointAmount={achievementData.point_amount}
            decayCoefficient={achievementData.decay_coefficient}
            decayPeriod={achievementData.decay_period}
            isUsed={achievementData.is_used}
            usedCoefficient={achievementData.used_coefficient}
          />
        )}

        {status === AchievementStatus.DECLINED && (
          <DeclineReason reason={achievementData?.review_comment} />
        )}

        <DefaultInput
          label="Ссылка на документы"
          value={attachmentLink}
          onChange={(value, isValid) => {
            setAttachmentLink(value);
            setAttachmentLinkValid(isValid);
          }}
          placeholder="https://..."
          fullWidth
          required
          validateUrl
          disabled={readOnly}
        />

        <DefaultInput
          label="Дата достижения"
          value={achievementDate}
          onChange={(value, isValid) => {
            setAchievementDate(value);
            setAchievementDateValid(isValid);
          }}
          placeholder="dd.mm.yyyy"
          fullWidth
          mask="date"
          disallowFuture
          required
          disabled={readOnly}
        />

        {!isCreating && (
          <DefaultInput label="Статус" value={status} onChange={() => {}} fullWidth disabled />
        )}

        {!isCreating && achievementData?.is_draft && (
          <DraftNote>
            Черновик — не подано на рассмотрение, не участвует в рейтинге и не
            видно администратору. Подать его можно кнопкой «Подать на
            рассмотрение» в списке достижений.
          </DraftNote>
        )}

        <TextareaInput
          label="Комментарий"
          value={comment}
          onChange={(value, isValid) => {
            setComment(value);
            setCommentValid(isValid);
          }}
          fullWidth
          rows={4}
          required
          placeholder="Кратко опишите достижение"
          disabled={readOnly}
        />

        {isCreating && (
          <Checkbox
            label="Подать на рассмотрение сразу после сохранения"
            checked={submitNow}
            onChange={setSubmitNow}
          />
        )}
      </div>
    </Modal>
  );
};

export default CreateAchievementForm;

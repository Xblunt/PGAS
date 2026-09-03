"use client";

import React, { useEffect, useMemo, useState } from "react";
import { observer } from "mobx-react-lite";
import { useStores } from "@/hooks/useStores";
import Loader, { BlockLoader } from "@/components/loader";
import EmptyState from "@/components/emptyState";
import { CategoryService } from "@/services";
import { Category, SubCategory } from "@/models/Category";
import { ButtonAction, ButtonSize, ButtonVariant } from "@/models/types";
import { DefaultInput } from "@/components/inputs";
import { DefaultButton, IconButton } from "@/components/buttons";
import { ConfirmModal } from "@/components/confirm";
import Toolbar from "@/components/toolbar";
import { CreateCategoryForm, CreateSubCategoryForm } from "./components";
import { useToast } from "@/app/ToastProvider";
import {
    CategoryLayout,
    ListPanel,
    ListCard,
    ListSearchWrap,
    ListSummary,
    ListScroll,
    CategoryRow,
    CategoryRowMain,
    CategoryRowTitle,
    CategoryRowMeta,
    CategoryRowBadge,
    InlineHint,
    DetailCard,
    DetailHeader,
    DetailTitle,
    DetailPoints,
    DetailActions,
    SectionHeader,
    SectionTitle,
    SubcategoryGrid,
    SubcategoryCard,
    SubcategoryTop,
    SubcategoryName,
    SubcategoryActions,
    ValueChipsRow,
    ValueChip,
} from "./page.styles";

type PendingDeletion =
    | { kind: "category"; uuid: string; name: string }
    | { kind: "subcategory"; uuid: string; parentUuid: string; name: string };

const editIcon = `
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M12 20H21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;

const trashIcon = `
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M3 6h18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M8 6V4h8v2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M19 6l-1 14H6L5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M10 11v6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M14 11v6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;

const fmt = (value: number) => {
    const rounded = Math.round((value || 0) * 100) / 100;
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
};

/**
 * Вкладка «Категории»: список слева, подкатегории выбранной — справа
 * (master-detail), а не плотная сетка узких раскрывающихся карточек.
 *
 * У раскрывающихся карточек было два конфликтующих требования: панель должна
 * быть узкой (чтобы влезало несколько в ряд) и при этом показывать название
 * целиком (не обрезая его) — одновременно оба требования не выполнялись.
 * Разделение на список-навигацию и отдельную деталь снимает конфликт: слева
 * имя не соревнуется за ширину ни с чем, справа для баллов и подкатегорий
 * места сколько угодно.
 *
 * Список «прилипает» при прокрутке длинной панели подкатегорий — обычный
 * приём в почтовых клиентах и настройках. Раньше удаление категории или
 * подкатегории срабатывало по одному клику на значок корзины — без
 * предупреждения. Оба действия по-прежнему идут через общее подтверждение.
 */
const AdminCategoryPage: React.FC = () => {
    const { categoryStore } = useStores();
    const categoryService = CategoryService.getInstance();
    const { showToast } = useToast();

    const [loadingUuid, setLoadingUuid] = useState<string | null>(null);
    const [search, setSearch] = useState<string>("");

    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [subCategories, setSubCategories] = useState<Map<string, SubCategory[]>>(new Map());

    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [addingCategory, setAddingCategory] = useState<boolean>(false);
    const [editingSubCategory, setEditingSubCategory] = useState<SubCategory | null>(null);
    const [editingSubCategoryParentUuid, setEditingSubCategoryParentUuid] = useState<string | null>(null);
    const [addingSubCategory, setAddingSubCategory] = useState<string | null>(null);

    const [pendingDeletion, setPendingDeletion] = useState<PendingDeletion | null>(null);
    const [deleting, setDeleting] = useState<boolean>(false);

    useEffect(() => {
        loadCategories();
    }, []);

    const loadCategories = async () => {
        categoryService.getCategories();
    };

    // Первая категория выбирается сама — типичное поведение master-detail
    // (почта, настройки): экран сразу что-то показывает, а не пустует.
    // Срабатывает только пока ничего ещё не выбрано или выбор устарел
    // (категория удалена) — не перебивает осознанный выбор пользователя.
    useEffect(() => {
        const categories = categoryStore.categories || [];
        if (categories.length === 0) return;
        const stillExists = categories.some((c) => c.uuid === selectedCategory);
        if (!selectedCategory || !stillExists) {
            handleSelectCategory(categories[0].uuid || "");
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [categoryStore.categories]);

    const handleCloseCategoryModal = () => {
        setEditingCategory(null);
        setAddingCategory(false);
        loadCategories();
    };

    const handleCloseSubCategoryModal = () => {
        setEditingSubCategory(null);
        setAddingSubCategory(null);
        setEditingSubCategoryParentUuid(null);
    };

    const handleSelectCategory = async (categoryUuid: string) => {
        setSelectedCategory(categoryUuid);
        if (subCategories.has(categoryUuid)) return;
        getSubCategories(categoryUuid);
    };

    const getSubCategories = async (categoryUuid: string) => {
        setLoadingUuid(categoryUuid);
        categoryService.getSubCategoriesByParentUuid(categoryUuid)
            .then((subs) => setSubCategories((prev) => new Map(prev).set(categoryUuid, subs)))
            .finally(() => setLoadingUuid(null));
    };

    const handleAddCategory = () => {
        setAddingCategory(true);
    };

    const handleEditCategory = (categoryUuid: string) => {
        const category = categoryStore.categories.find((c) => c.uuid === categoryUuid);
        if (category) {
            setEditingCategory(category);
        }
    };

    const handleEditSubCategory = (categoryUuid: string, subCategoryUuid: string) => {
        const categorySubs = subCategories.get(categoryUuid);
        const subCategory = categorySubs?.find((s) => s.uuid === subCategoryUuid);
        if (subCategory) {
            setEditingSubCategory(subCategory);
            setEditingSubCategoryParentUuid(categoryUuid);
        }
    };

    const handleAddSubCategory = (categoryUuid: string) => {
        setAddingSubCategory(categoryUuid);
    };

    const requestDeleteCategory = (categoryUuid: string, name: string) => {
        setPendingDeletion({ kind: "category", uuid: categoryUuid, name });
    };

    const requestDeleteSubCategory = (subCategoryUuid: string, parentUuid: string, name: string) => {
        setPendingDeletion({ kind: "subcategory", uuid: subCategoryUuid, parentUuid, name });
    };

    const handleConfirmDelete = async () => {
        if (!pendingDeletion) return;

        setDeleting(true);
        try {
            if (pendingDeletion.kind === "category") {
                await categoryService.deleteCategory(pendingDeletion.uuid);
                showToast(`Категория «${pendingDeletion.name}» удалена`, "success");
                if (selectedCategory === pendingDeletion.uuid) setSelectedCategory(null);
            } else {
                await categoryService.deleteSubCategory(pendingDeletion.uuid);
                showToast(`Подкатегория «${pendingDeletion.name}» удалена`, "success");
                getSubCategories(pendingDeletion.parentUuid);
            }
            setPendingDeletion(null);
        } catch {
            // ошибка показана тостом в интерцепторе (например, категория ещё
            // используется в поданных достижениях — бек отклонит удаление)
        } finally {
            setDeleting(false);
        }
    };

    const toolbarButtons: ButtonAction[] = [
        {
            text: "Добавить категорию",
            variant: ButtonVariant.PRIMARY,
            onClick: handleAddCategory,
        },
    ];

    const isLoading = categoryStore.isLoading;
    const categories = categoryStore.categories || [];

    // Фильтрация на клиенте: категорий в системе — единицы-десятки, все уже
    // загружены целиком, лишний запрос на каждое нажатие клавиши не нужен.
    const visibleCategories = useMemo(() => {
        const query = search.trim().toLowerCase();
        if (!query) return categories;
        return categories.filter((category) => category.name.toLowerCase().includes(query));
    }, [categories, search]);

    const hasAny = categories.length > 0;
    const nothingFound = hasAny && visibleCategories.length === 0;

    const selected = categories.find((c) => c.uuid === selectedCategory) || null;
    const selectedSubs = selected ? subCategories.get(selected.uuid || "") || [] : [];
    const selectedLoading = !!selected && loadingUuid === selected.uuid;

    const deleteWarning = pendingDeletion?.kind === "category"
        ? "Категория удалится вместе со всеми подкатегориями. Если по ней уже поданы достижения, удаление будет отклонено — сначала разберитесь с ними."
        : "Если по этой подкатегории уже поданы достижения, удаление будет отклонено.";

    return (
        <div className="page">
            <Toolbar title="Категории" buttons={toolbarButtons} />

            {isLoading && !hasAny ? (
                <BlockLoader />
            ) : !hasAny ? (
                <EmptyState
                    title="Категорий пока нет"
                    text="Нажмите «Добавить категорию» — она появится в списке достижений, доступных студентам для подачи."
                />
            ) : (
                <CategoryLayout>
                    <ListPanel>
                        <ListCard>
                            <ListSearchWrap>
                                <DefaultInput
                                    value={search}
                                    onChange={(value) => setSearch(value)}
                                    placeholder="Поиск категории..."
                                    fullWidth
                                />
                                <ListSummary>Всего категорий: {categories.length}</ListSummary>
                            </ListSearchWrap>

                            <ListScroll>
                                {nothingFound ? (
                                    <InlineHint>Ничего не найдено</InlineHint>
                                ) : (
                                    visibleCategories.map((category) => (
                                        <CategoryRow
                                            key={category.uuid}
                                            type="button"
                                            $active={category.uuid === selectedCategory}
                                            onClick={() => handleSelectCategory(category.uuid || "")}
                                        >
                                            <CategoryRowMain>
                                                <CategoryRowTitle $active={category.uuid === selectedCategory}>
                                                    {category.name}
                                                </CategoryRowTitle>
                                                <CategoryRowMeta>{fmt(category.points)} б.</CategoryRowMeta>
                                            </CategoryRowMain>
                                            <CategoryRowBadge>{category.subcategories_amount || 0}</CategoryRowBadge>
                                        </CategoryRow>
                                    ))
                                )}
                            </ListScroll>
                        </ListCard>
                    </ListPanel>

                    {!selected ? (
                        <EmptyState
                            title="Выберите категорию"
                            text="Нажмите на категорию слева, чтобы увидеть и отредактировать её подкатегории."
                        />
                    ) : (
                        <DetailCard>
                            <DetailHeader>
                                <div>
                                    <DetailTitle>{selected.name}</DetailTitle>
                                    <DetailPoints>{fmt(selected.points)} баллов</DetailPoints>
                                </div>
                                <DetailActions>
                                    <DefaultButton
                                        variant={ButtonVariant.OUTLINE}
                                        size={ButtonSize.MEDIUM}
                                        onClick={() => handleEditCategory(selected.uuid || "")}
                                    >
                                        Изменить
                                    </DefaultButton>
                                    <DefaultButton
                                        variant={ButtonVariant.DANGER}
                                        size={ButtonSize.MEDIUM}
                                        onClick={() => requestDeleteCategory(selected.uuid || "", selected.name)}
                                    >
                                        Удалить
                                    </DefaultButton>
                                </DetailActions>
                            </DetailHeader>

                            <div>
                                <SectionHeader>
                                    <SectionTitle>Подкатегории</SectionTitle>
                                    <DefaultButton
                                        variant={ButtonVariant.OUTLINE}
                                        size={ButtonSize.MEDIUM}
                                        onClick={() => handleAddSubCategory(selected.uuid || "")}
                                    >
                                        + Добавить подкатегорию
                                    </DefaultButton>
                                </SectionHeader>

                                {selectedLoading ? (
                                    <Loader inContetnt />
                                ) : selectedSubs.length === 0 ? (
                                    <InlineHint>В этой категории пока нет подкатегорий</InlineHint>
                                ) : (
                                    <SubcategoryGrid>
                                        {selectedSubs.map((sub) => (
                                            <SubcategoryCard key={sub.uuid}>
                                                <SubcategoryTop>
                                                    <SubcategoryName>{sub.name}</SubcategoryName>
                                                    <SubcategoryActions>
                                                        <IconButton
                                                            icon={editIcon}
                                                            size={22}
                                                            onClick={() =>
                                                                handleEditSubCategory(selected.uuid || "", sub.uuid || "")
                                                            }
                                                        />
                                                        <IconButton
                                                            icon={trashIcon}
                                                            size={22}
                                                            onClick={() =>
                                                                requestDeleteSubCategory(
                                                                    sub.uuid || "",
                                                                    selected.uuid || "",
                                                                    sub.name
                                                                )
                                                            }
                                                        />
                                                    </SubcategoryActions>
                                                </SubcategoryTop>

                                                <ValueChipsRow>
                                                    {(sub.values || []).map((v, i) => (
                                                        <ValueChip key={`${sub.uuid}-${i}`}>
                                                            {v.name} — {fmt(v.points)} б.
                                                        </ValueChip>
                                                    ))}
                                                </ValueChipsRow>
                                            </SubcategoryCard>
                                        ))}
                                    </SubcategoryGrid>
                                )}
                            </div>
                        </DetailCard>
                    )}
                </CategoryLayout>
            )}

            {(editingCategory) && <CreateCategoryForm category={editingCategory} onClose={handleCloseCategoryModal} />}
            {(addingCategory) && <CreateCategoryForm onClose={handleCloseCategoryModal} />}
            {(addingSubCategory) && (
                <CreateSubCategoryForm
                    parent_uuid={addingSubCategory}
                    onSuccess={(categoryUuid) => getSubCategories(categoryUuid)}
                    onClose={handleCloseSubCategoryModal}
                />
            )}
            {(editingSubCategory && editingSubCategoryParentUuid) && (
                <CreateSubCategoryForm
                    parent_uuid={editingSubCategoryParentUuid}
                    subCategory={editingSubCategory}
                    onSuccess={(categoryUuid) => getSubCategories(categoryUuid)}
                    onClose={handleCloseSubCategoryModal}
                />
            )}

            {pendingDeletion && (
                <ConfirmModal
                    title={pendingDeletion.kind === "category" ? "Удаление категории" : "Удаление подкатегории"}
                    message={`Удалить «${pendingDeletion.name}»?`}
                    warning={deleteWarning}
                    confirmText="Удалить"
                    confirmVariant={ButtonVariant.DANGER}
                    loading={deleting}
                    disabled={deleting}
                    onConfirm={handleConfirmDelete}
                    onClose={() => setPendingDeletion(null)}
                />
            )}
        </div>
    );
};

export default observer(AdminCategoryPage);

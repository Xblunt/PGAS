"use client";

import React, { useEffect, useMemo, useState } from "react";
import { observer } from "mobx-react-lite";
import { useStores } from "@/hooks/useStores";
import { BlockLoader } from "@/components/loader";
import EmptyState from "@/components/emptyState";
import { CategoryService } from "@/services";
import { Category, SubCategory } from "@/models/Category";
import { ButtonAction, ButtonVariant, DropdownBlockItem } from "@/models/types";
import { DropdownBlock } from "@/components/blocks";
import { DefaultInput } from "@/components/inputs";
import { ConfirmModal } from "@/components/confirm";
import { FadeSwitch } from "@/components/transition";
import Toolbar from "@/components/toolbar";
import { CreateCategoryForm, CreateSubCategoryForm } from "./components";
import { useToast } from "@/app/ToastProvider";
import { CategoryList, SearchRow, SummaryLine } from "./page.styles";

type PendingDeletion =
  | { kind: "category"; uuid: string; name: string }
  | { kind: "subcategory"; uuid: string; parentUuid: string; name: string };

/**
 * Вкладка «Категории»: дерево категория → подкатегории с баллами.
 *
 * Раньше удаление категории или подкатегории срабатывало по одному клику на
 * значок корзины — без предупреждения, хотя категория может быть уже
 * использована в поданных достижениях. Теперь оба действия идут через общее
 * подтверждение, как и остальные необратимые действия в приложении (роли,
 * пользователи, отбор кандидатов).
 */
const AdminCategoryPage: React.FC = () => {
    const { categoryStore } = useStores();
    const categoryService = CategoryService.getInstance();
    const { showToast } = useToast();

    const [loadingUuid, setLoadingUuid] = useState<string | null>(null);
    const [search, setSearch] = useState<string>("");

    const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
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

    const handleCloseCategoryModal = () => {
        setEditingCategory(null)
        setAddingCategory(false);
        setExpandedCategory(null);
        loadCategories();
    }

    const handleCloseSubCategoryModal = () => {
        setEditingSubCategory(null)
        setAddingSubCategory(null);
        setEditingSubCategoryParentUuid(null);
    }

    const handleToggleCategory = async (categoryUuid: string) => {
        if (expandedCategory === categoryUuid) {
            setExpandedCategory(null);
            return;
        }
        setExpandedCategory(categoryUuid);
        getSubCategories(categoryUuid);
    };

    const getSubCategories = async (categoryUuid: string) => {
        setLoadingUuid(categoryUuid);
        categoryService.getSubCategoriesByParentUuid(categoryUuid)
            .then((subs) =>  setSubCategories(prev => new Map(prev).set(categoryUuid, subs)))
            .finally(() => setLoadingUuid(null));
    }

    const handleAddCategory = () => {
        setAddingCategory(true);
    };

    const handleEditCategory = (categoryUuid: string) => {
        const category = categoryStore.categories.find(c => c.uuid === categoryUuid);
        if (category) {
            setEditingCategory(category);
        }
    };

    const handleEditSubCategory = (categoryUuid: string, subCategoryUuid: string) => {
        const categorySubs = subCategories.get(categoryUuid);
        if (categorySubs) {
            const subCategory = categorySubs.find(s => s.uuid === subCategoryUuid);
            if (subCategory) {
                setEditingSubCategory(subCategory);
                setEditingSubCategoryParentUuid(categoryUuid);
            }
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

    const convertToDropdownItems = (subs: SubCategory[]): DropdownBlockItem[] => {
        return subs.map(sub => ({
            uuid: sub.uuid || "",
            title: sub.name,
            subtitle: sub.values?.map(v => v.name).join(", ") || "",
            points: sub.values?.map(v => v.points).join("/"),
            tags: [],
        }));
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

    const deleteWarning = pendingDeletion?.kind === "category"
        ? "Категория удалится вместе со всеми подкатегориями. Если по ней уже поданы достижения, удаление будет отклонено — сначала разберитесь с ними."
        : "Если по этой подкатегории уже поданы достижения, удаление будет отклонено.";

    return (
        <div className="page">
            <Toolbar title="Категории" buttons={toolbarButtons} />

            {hasAny && (
                <SearchRow>
                    <DefaultInput
                        value={search}
                        onChange={(value) => setSearch(value)}
                        placeholder="Поиск категории по названию..."
                        fullWidth
                    />
                    <SummaryLine>Всего категорий: {categories.length}</SummaryLine>
                </SearchRow>
            )}

            <FadeSwitch exitMs={380} id={isLoading ? "loading" : !hasAny ? "empty" : nothingFound ? "notfound" : "list"}>
                {isLoading ? (
                    <BlockLoader />
                ) : !hasAny ? (
                    <EmptyState
                        title="Категорий пока нет"
                        text="Нажмите «Добавить категорию» — она появится в списке достижений, доступных студентам для подачи."
                    />
                ) : nothingFound ? (
                    <EmptyState
                        title="Ничего не найдено"
                        text="Попробуйте изменить запрос."
                    />
                ) : (
                    <CategoryList>
                        {visibleCategories.map(category => {
                            const categorySubs = subCategories.get(category.uuid || "") || [];
                            return (
                                <DropdownBlock
                                    key={category.uuid}
                                    title={category.name}
                                    subtitle={`Баллы: ${category.points}`}
                                    uuid={category.uuid || ""}
                                    count={category.subcategories_amount}
                                    isOpen={expandedCategory === category.uuid}
                                    items={convertToDropdownItems(categorySubs)}
                                    onToggle={() => handleToggleCategory(category.uuid || "")}
                                    onAdd={() => handleAddSubCategory(category.uuid || "")}
                                    onEdit={(uuid) => handleEditSubCategory(category.uuid || '', uuid)}
                                    onParentEdit={(uuid) => handleEditCategory(uuid)}
                                    onDelete={(uuid) => {
                                        const sub = categorySubs.find(s => s.uuid === uuid);
                                        requestDeleteSubCategory(uuid, category.uuid || "", sub?.name || "");
                                    }}
                                    onParentDelete={(uuid) => requestDeleteCategory(uuid, category.name)}
                                    loadingUuid={loadingUuid}
                                    emptyText="В этой категории пока нет подкатегорий"
                                />
                            );
                        })}
                    </CategoryList>
                )}
            </FadeSwitch>

            {(editingCategory ) && <CreateCategoryForm category={editingCategory} onClose={handleCloseCategoryModal}/> }
            {(addingCategory) && <CreateCategoryForm onClose={handleCloseCategoryModal}/> }
            {(addingSubCategory) && <CreateSubCategoryForm parent_uuid={addingSubCategory}  onSuccess={(categoryUuid) => getSubCategories(categoryUuid)} onClose={handleCloseSubCategoryModal}/> }
            {(editingSubCategory && editingSubCategoryParentUuid) && <CreateSubCategoryForm parent_uuid={editingSubCategoryParentUuid}  subCategory={editingSubCategory} onSuccess={(categoryUuid) => getSubCategories(categoryUuid)} onClose={handleCloseSubCategoryModal}/> }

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

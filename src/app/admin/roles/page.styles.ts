import styled from "styled-components";

export const SectionTitle = styled.h2`
  margin: 8px 0 0;
  font-family: var(--fontfamily);
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--text);
`;

export const SectionHint = styled.p`
  margin: 0 0 4px;
  font-size: 13px;
  line-height: 1.45;
  color: var(--text-secondary);
`;

export const ListArea = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export const SectionSpace = styled.div`
  height: 20px;
`;

/** Заголовок группы прав внутри редактора роли ("Достижения", "Пользователи", ...). */
export const GroupTitle = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-top: 4px;
  font-family: var(--fontfamily);
  font-size: 13px;
  font-weight: 700;
  color: var(--rank-strong);
`;

export const GroupToggle = styled.button`
  border: none;
  background: none;
  padding: 0;
  font-family: var(--fontfamily);
  font-size: 12px;
  font-weight: 600;
  color: var(--accent);
  cursor: pointer;
  white-space: nowrap;

  &:hover {
    text-decoration: underline;
  }
`;

/** Прокручиваемый список выбора: прав в роли или участников в группе. */
export const SelectionList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: 320px;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 8px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface-2);
`;

export const SelectionRow = styled.label<{ $checked?: boolean }>`
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 8px 10px;
  border-radius: var(--radius-xs);
  background: ${(p) => (p.$checked ? "var(--surface)" : "transparent")};
  cursor: pointer;

  &:hover {
    background: var(--surface-hover);
  }
`;

export const RowText = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
`;

export const RowTitle = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: var(--text);
  overflow-wrap: anywhere;
`;

/**
 * Машинный ключ права ("PUT - /achievement/approve/:var"). Показываем под
 * описанием мелким моноширинным шрифтом: администратору обычно достаточно
 * описания, но при отладке прав нужен именно ключ.
 */
export const RowMeta = styled.span`
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
  color: var(--text-tertiary);
  overflow-wrap: anywhere;
`;

export const EmptyRow = styled.div`
  padding: 14px 10px;
  text-align: center;
  font-size: 13px;
  color: var(--text-tertiary);
`;

export const CounterLine = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 12.5px;
  color: var(--text-secondary);
`;

/**
 * Врезка о том, что роль администратора особенная: её имя задаётся переменной
 * окружения, а обладатель обходит проверку прав целиком.
 */
export const AdminNote = styled.p`
  margin: 0;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-left: 3px solid var(--warning);
  border-radius: var(--radius-sm);
  background: var(--warning-soft);
  font-size: 13px;
  line-height: 1.45;
  color: var(--text);
`;

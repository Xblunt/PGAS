import styled from "styled-components";

export const IdentityCard = styled.div`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  padding: 22px 24px;
  display: flex;
  align-items: center;
  gap: 18px;

  @media (max-width: 768px) {
    padding: 18px;
    gap: 14px;
  }
`;

export const IdentityAvatar = styled.div`
  width: 64px;
  height: 64px;
  border-radius: 50%;
  flex-shrink: 0;
  background: var(--accent);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;

  @media (max-width: 768px) {
    width: 52px;
    height: 52px;
    font-size: 19px;
  }
`;

export const IdentityName = styled.div`
  font-family: var(--fontfamily);
  font-size: 19px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--text);

  @media (max-width: 768px) {
    font-size: 17px;
  }
`;

export const IdentityMeta = styled.div`
  font-family: var(--fontfamily);
  font-size: 14px;
  color: var(--text-secondary);
  margin-top: 2px;
`;

export const InfoSection = styled.section`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
`;

export const SectionHeader = styled.h2`
  margin: 0;
  padding: 14px 24px;
  font-family: var(--fontfamily);
  font-size: 14px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-secondary);
  border-bottom: 1px solid var(--divider);
  background: var(--surface-2);

  @media (max-width: 768px) {
    padding: 12px 18px;
  }
`;

export const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

export const InfoField = styled.div`
  padding: 14px 24px;
  border-bottom: 1px solid var(--divider);
  border-right: 1px solid var(--divider);
  min-width: 0;

  &:nth-child(2n) {
    border-right: none;
  }

  &:last-child {
    border-right: none;
  }

  &:last-child,
  &:nth-last-child(2):nth-child(odd) {
    border-bottom: none;
  }

  @media (max-width: 640px) {
    border-right: none;
    padding: 12px 18px;

    &:last-child {
      border-bottom: none;
    }
    &:nth-last-child(2):nth-child(odd) {
      border-bottom: 1px solid var(--divider);
    }
  }
`;

export const FieldLabel = styled.div`
  font-family: var(--fontfamily);
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-tertiary);
  margin-bottom: 4px;
`;

export const FieldValue = styled.div`
  font-family: var(--fontfamily);
  font-size: 15px;
  color: var(--text);
  word-break: break-word;

  &[data-empty="true"] {
    color: var(--text-tertiary);
  }
`;

export const SecurityRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 24px;

  & + & {
    border-top: 1px solid var(--divider);
  }

  @media (max-width: 768px) {
    padding: 14px 18px;
  }
`;

/** Обёртка для «Выйти из аккаунта» + «Выйти со всех устройств» — две кнопки
 * рядом в одной строке «Сеанс», переносятся на мобильном, а не сжимаются. */
export const SessionActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
`;

/* используется в модалке редактирования */
export const EditGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;

  @media (max-width: 560px) {
    grid-template-columns: 1fr;
  }
`;

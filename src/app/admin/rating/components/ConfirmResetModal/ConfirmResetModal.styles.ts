import styled from "styled-components";

export const ModalContent = styled.div`
  padding: 4px 0 8px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export const MessageText = styled.p`
  margin: 0;
  font-family: var(--fontfamily);
  font-size: 15px;
  line-height: 1.55;
  color: var(--text);
`;

export const WarningText = styled.p`
  margin: 0;
  font-family: var(--fontfamily);
  font-size: 14px;
  line-height: 1.5;
  color: var(--danger);
  font-weight: 600;
  background: var(--danger-soft);
  border-radius: var(--radius-sm);
  padding: 10px 12px;
`;

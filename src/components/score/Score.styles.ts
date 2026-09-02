import styled from "styled-components";

export const ScoreContainer = styled.div`
    display: flex;
    flex-direction: column;
    width: 100%;
    margin: 0 auto;
`;

export const ToolbarContainer = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 4px 0 12px;

    @media (max-width: 768px) {
        padding: 4px 0 10px;
        gap: 12px;
    }
`;

export const ToolbarTitle = styled.h1`
    margin: 0;
    font-family: var(--fontfamily);
    font-size: 16px;
    font-weight: 700;
    color: var(--text);
`;

export const ToolbarActions = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    flex-shrink: 0;
`;

export const InputContainer = styled.div`
    display: flex;
    align-items: center;
    width: 100%;
    max-width: 600px;
    background: var(--surface);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-sm);
    overflow: hidden;
    height: 42px;
`;

export const NameInput = styled.input`
    flex: 7;
    border: none;
    outline: none;
    padding: 0 14px;
    font-family: var(--fontfamily);
    font-size: 15px;
    background: transparent;
    color: var(--text);
    width: 70%;

    &::placeholder {
        color: var(--text-tertiary);
    }
`;

export const PointsInput = styled.input`
    flex: 2;
    border: none;
    outline: none;
    padding: 0 12px;
    font-family: var(--fontfamily);
    font-size: 15px;
    font-weight: 600;
    background: transparent;
    color: var(--text);
    width: 20%;
    text-align: center;

    &::-webkit-outer-spin-button,
    &::-webkit-inner-spin-button {
        -webkit-appearance: none;
        margin: 0;
    }

    &[type=number] {
        -moz-appearance: textfield;
    }
`;

export const Divider = styled.span`
    color: var(--border-strong);
    padding: 0 4px;
    font-weight: 300;
    user-select: none;
`;

export const PlusIcon = styled.span`
    font-size: 20px;
    font-weight: 500;
    line-height: 1;
`;

export const MinusIcon = styled.span`
    font-size: 20px;
    font-weight: 500;
    line-height: 1;
`;

export const ItemsList = styled.div`
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    overflow: hidden;
    background: var(--surface);
`;

export const ItemRow = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 12px;
    border-bottom: 1px solid var(--divider);
    background: var(--surface);

    &:last-child {
        border-bottom: none;
    }

    &:hover {
        background: var(--surface-hover);
    }
`;

export const ItemName = styled.div`
    flex: 7;
    font-family: var(--fontfamily);
    font-size: 15px;
    color: var(--text);
    padding-right: 12px;
    width: 70%;
`;

export const ItemPoints = styled.div`
    flex: 2;
    font-family: var(--fontfamily);
    font-size: 15px;
    font-weight: 600;
    color: var(--text);
    text-align: center;
    width: 20%;
`;

export const RemoveButton = styled.button`
    flex-shrink: 0;
    width: 38px;
    height: 38px;
    border: none;
    background: var(--danger-soft);
    color: var(--danger);
    border-radius: var(--radius-xs);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background-color 0.15s ease, color 0.15s ease;

    &:hover {
        background: var(--danger);
        color: #fff;
    }

    &:active {
        transform: scale(0.95);
    }
`;

export const DebugInfo = styled.div`
    margin-top: 20px;
    padding: 12px;
    background: var(--surface-2);
    border-radius: var(--radius-sm);
    font-family: monospace;
    font-size: 12px;
    color: var(--text-secondary);
`;

export const Placeholder = styled.span`
    color: var(--text-tertiary);
    font-style: italic;
`;
